# Banco de dados

PostgreSQL 16 com Prisma 7, no pacote [`packages/database`](../packages/database) (`prisma/schema.prisma`).
Decisões estruturais: multi-tenancy por coluna `tenantId` com isolamento imposto
em código ([ADR-002](adr/002-multi-tenant-por-coluna.md)) e dinheiro sempre em
centavos inteiros ([ADR-003](adr/003-dinheiro-em-centavos.md)).

- Atualizar o diagrama abaixo: `pnpm db:erd`. O CI recusa um diagrama antigo.
- Explorar os dados localmente: `pnpm db:studio` (Prisma Studio em http://localhost:5555).
- Migrations: `pnpm db:migrate` (dev) · seed: `pnpm db:seed`.

## Diagrama

<!-- erd -->
```mermaid
erDiagram
  Tenant ||--o{ Branch : tenant
  Tenant ||--o{ User : tenant
  Branch |o--o{ User : branch
  Tenant ||--o{ Customer : tenant
  Tenant ||--o{ Equipment : tenant
  Customer ||--o{ Equipment : customer
  Tenant ||--o{ ServiceOrder : tenant
  Branch ||--o{ ServiceOrder : branch
  Customer ||--o{ ServiceOrder : customer
  Equipment ||--o{ ServiceOrder : equipment
  User |o--o{ ServiceOrder : assignedTechnician
  User ||--o{ ServiceOrder : createdBy
  ServiceOrder |o--o{ ServiceOrder : warrantyParent
  Tenant ||--o{ Quote : tenant
  ServiceOrder ||--o{ Quote : serviceOrder
  Quote ||--o{ QuoteItem : quote
  Tenant ||--o{ OrderEvent : tenant
  ServiceOrder ||--o{ OrderEvent : serviceOrder
  User ||--o{ RefreshToken : user
  Tenant {
    String id PK
    String name
    String slug UK
    String document "opcional"
    String publicMapToken UK
    Boolean isActive
    DateTime createdAt
  }
  Branch {
    String id PK
    String tenantId
    String name
    String phone "opcional"
    String address
    String city
    String state
    String zipCode "opcional"
    Decimal latitude "opcional"
    Decimal longitude "opcional"
    Boolean isActive
    DateTime createdAt
  }
  User {
    String id PK
    String tenantId
    String branchId "opcional"
    String name
    String email
    String passwordHash
    Role role
    Boolean isActive
    String_list completedTours
    DateTime createdAt
  }
  Customer {
    String id PK
    String tenantId
    String name
    String phone
    String email "opcional"
    String document "opcional"
    String address "opcional"
    String notes "opcional"
    DateTime createdAt
  }
  Equipment {
    String id PK
    String tenantId
    String customerId
    String type
    String brand
    String model
    String serialNumber "opcional"
    String notes "opcional"
  }
  ServiceOrder {
    String id PK
    String tenantId
    String branchId
    String code
    String customerId
    String equipmentId
    OrderStatus status
    Priority priority
    String reportedIssue
    String technicalDiagnosis "opcional"
    String assignedTechnicianId "opcional"
    String warrantyParentId "opcional"
    DateTime promisedAt "opcional"
    DateTime deliveredAt "opcional"
    DateTime warrantyUntil "opcional"
    String canceledReason "opcional"
    String createdById
    DateTime createdAt
    DateTime updatedAt
  }
  OrderCodeSequence {
    String tenantId
    Int year
    Int lastValue
  }
  Quote {
    String id PK
    String tenantId
    String serviceOrderId
    Int version
    QuoteStatus status
    String publicToken UK
    DateTime tokenExpiresAt "opcional"
    DateTime approvedAt "opcional"
    DateTime rejectedAt "opcional"
    String rejectionReason "opcional"
    Int totalCents
    DateTime createdAt
  }
  QuoteItem {
    String id PK
    String quoteId
    ItemKind kind
    String description
    Int quantity
    Int unitPriceCents
    Int subtotalCents
  }
  OrderEvent {
    String id PK
    String tenantId
    String serviceOrderId
    ActorType actorType
    String actorId "opcional"
    String type
    OrderStatus fromStatus "opcional"
    OrderStatus toStatus "opcional"
    Json metadata "opcional"
    DateTime createdAt
  }
  RefreshToken {
    String id PK
    String userId
    String tokenHash UK
    DateTime expiresAt
    DateTime revokedAt "opcional"
  }
```
<!-- /erd -->

## Relacionamentos em linguagem natural

- **Tenant → Branch (1:N).** Cada empresa tem uma ou mais filiais. A filial é o
  nível operacional: é nela que equipamentos entram e saem.
- **Tenant → User / Customer / Equipment / ServiceOrder / Quote / OrderEvent (1:N).**
  Tudo que é dado de domínio pertence a exatamente um tenant — é a coluna
  `tenantId` que a extension de isolamento injeta em toda query (ADR-002).
- **Branch → User (1:N, opcional).** Um usuário pode ser restrito a uma filial
  (`branchId` preenchido) ou enxergar o tenant inteiro (`branchId` null) — caso
  típico do ADMIN e de gerentes multi-filial.
- **Branch → ServiceOrder (1:N, obrigatório).** Uma OS sempre pertence a uma
  filial, porque o equipamento está fisicamente em algum lugar: recepção,
  bancada e entrega acontecem numa filial concreta. É isso que permite dashboard
  e métricas por filial.
- **Customer → Equipment (1:N).** O histórico de um equipamento (várias OS ao
  longo do tempo) só faz sentido se o equipamento é uma entidade própria, não um
  campo de texto na OS.
- **Customer/Equipment → ServiceOrder (1:N).** A OS liga o dono e o objeto do
  reparo. `equipmentId` é obrigatório: não existe OS sem equipamento.
- **User → ServiceOrder (duas relações).** `createdById` (quem registrou a
  entrada — obrigatório, parte da auditoria) e `assignedTechnicianId` (quem está
  com o reparo — opcional até a triagem).
- **ServiceOrder → ServiceOrder (self-relation de garantia).** Uma OS de
  garantia aponta para a OS original via `warrantyParentId`; a original lista
  suas reaberturas. Mantém o vínculo sem duplicar dados do equipamento.
- **ServiceOrder → Quote (1:N versionado).** Orçamento recusado não é editado:
  cria-se nova versão (`version` 1, 2, 3...) e o histórico fica íntegro. O
  cliente aprova/recusa pela página pública `/q/{publicToken}`, sem login.
- **Quote → QuoteItem (1:N, cascade).** Itens (peça ou mão de obra) vivem e
  morrem com o orçamento (`onDelete: Cascade`). `QuoteItem` não tem `tenantId`:
  só é alcançável através do seu `Quote`, que é tenant-scoped.
- **ServiceOrder → OrderEvent (1:N, append-only).** Toda mudança relevante vira
  evento imutável (quem, quando, de onde para onde). É a fonte da linha do tempo
  da OS e nunca sofre update/delete.
- **User → RefreshToken (1:N, cascade).** Sessões com refresh rotativo (spec
  003). Sem `tenantId` próprio: o token é procurado pelo hash durante o refresh,
  antes de existir um escopo de tenant na request.
- **OrderCodeSequence (sem relações).** Tabela utilitária com chave composta
  `(tenantId, year)` que gera o sequencial do código da OS (RN-13) com
  incremento atômico — sem corrida quando duas OS são criadas no mesmo instante.

## Dicionário de dados

Campos padrão omitidos das tabelas: `id` (uuid, PK), `createdAt`
(timestamp, default `now()`).

### Tenant — a empresa cliente da plataforma

| Campo | Tipo | Regra | Exemplo |
|---|---|---|---|
| name | String | obrigatório | TecNorte Assistência |
| slug | String | único global; minúsculas/números/hífens; usado em URLs | tecnorte |
| document | String? | CNPJ, livre | 12.345.678/0001-90 |
| publicMapToken | String | único, uuid; dá acesso ao mapa público `/m/{token}`; rotacionável via script | 45664917-b19a-... |
| isActive | Boolean | default true; desativação lógica | true |

### Branch — filial

| Campo | Tipo | Regra | Exemplo |
|---|---|---|---|
| tenantId | String | FK Tenant; única com `name` | — |
| name | String | único por tenant | Filial Aldeota |
| phone | String? | livre | (85) 3222-2000 |
| address | String | endereço legível completo | Av. Santos Dumont, 1500 |
| city / state | String | UF com 2 letras | Fortaleza / CE |
| zipCode | String? | CEP | 60150-160 |
| latitude / longitude | Decimal(9,6)? | sem elas a filial não aparece no mapa | -3.732700 / -38.496700 |
| isActive | Boolean | default true | true |

### User — usuário interno (funcionário do tenant)

| Campo | Tipo | Regra | Exemplo |
|---|---|---|---|
| tenantId | String | FK Tenant; único com `email` | — |
| branchId | String? | FK Branch; null = acesso a todas as filiais | — |
| name | String | obrigatório | Carlos Lima |
| email | String | único por tenant, minúsculas | tecnico@tecnorte.dev |
| passwordHash | String | Argon2id; nunca a senha em claro | $argon2id$... |
| role | Role | ADMIN \| TECHNICIAN \| ATTENDANT | TECHNICIAN |
| isActive | Boolean | default true | true |
| completedTours | String[] | ids dos tours guiados concluídos (spec 009) | ["orders-list"] |

### Customer — cliente final da assistência

| Campo | Tipo | Regra | Exemplo |
|---|---|---|---|
| tenantId | String | FK Tenant | — |
| name | String | obrigatório | Maria Silva |
| phone | String | obrigatório (principal canal de contato) | (85) 99999-0000 |
| email | String? | opcional | maria@gmail.com |
| document | String? | CPF/CNPJ | 123.456.789-00 |
| address / notes | String? | livres | — |

### Equipment — equipamento de um cliente

| Campo | Tipo | Regra | Exemplo |
|---|---|---|---|
| tenantId | String | FK Tenant | — |
| customerId | String | FK Customer | — |
| type | String | categoria livre | Notebook |
| brand / model | String | obrigatórios | Dell / Inspiron 15 |
| serialNumber | String? | opcional | BR123456 |
| notes | String? | estado de entrada, riscos, acessórios | "tampa trincada" |

### ServiceOrder — ordem de serviço

| Campo | Tipo | Regra | Exemplo |
|---|---|---|---|
| tenantId | String | FK Tenant; único com `code` | — |
| branchId | String | FK Branch; obrigatório | — |
| code | String | "OS-{ano}-{seq}" — sequencial por tenant+ano (RN-13) | OS-2026-0001 |
| customerId / equipmentId | String | FKs obrigatórias | — |
| status | OrderStatus | máquina de estados (spec 004); default RECEIVED | IN_REPAIR |
| priority | Priority | LOW \| NORMAL \| HIGH \| URGENT; default NORMAL | HIGH |
| reportedIssue | String | defeito relatado pelo cliente | "não liga" |
| technicalDiagnosis | String? | preenchido na diagnose | "fonte queimada" |
| assignedTechnicianId | String? | FK User (técnico) | — |
| warrantyParentId | String? | FK ServiceOrder (OS original da garantia) | — |
| promisedAt | DateTime? | prazo prometido; base do indicador de atraso | 2026-06-20 |
| deliveredAt | DateTime? | preenchido na entrega | — |
| warrantyUntil | DateTime? | entrega + 90 dias | 2026-09-18 |
| canceledReason | String? | obrigatório quando status = CANCELED | "cliente desistiu" |
| createdById | String | FK User (quem registrou) | — |
| updatedAt | DateTime | automático | — |

### OrderCodeSequence — sequencial de código por tenant+ano

| Campo | Tipo | Regra | Exemplo |
|---|---|---|---|
| tenantId + year | String + Int | PK composta | (uuid, 2026) |
| lastValue | Int | último valor emitido; incremento atômico na transação | 17 |

### Quote — orçamento (versionado por OS)

| Campo | Tipo | Regra | Exemplo |
|---|---|---|---|
| tenantId | String | FK Tenant | — |
| serviceOrderId | String | FK ServiceOrder; único com `version` | — |
| version | Int | 1, 2, 3... por OS; recusou → nova versão | 2 |
| status | QuoteStatus | DRAFT \| SENT \| APPROVED \| REJECTED \| EXPIRED | SENT |
| publicToken | String | único, uuid; página pública `/q/{token}` sem login | — |
| tokenExpiresAt | DateTime? | validade do link público | 2026-06-25 |
| approvedAt / rejectedAt | DateTime? | carimbo da decisão do cliente | — |
| rejectionReason | String? | motivo informado na recusa | "muito caro" |
| totalCents | Int | **centavos** (ADR-003); recalculado a cada mudança de item, na mesma transação | 123450 |

### QuoteItem — item de orçamento

| Campo | Tipo | Regra | Exemplo |
|---|---|---|---|
| quoteId | String | FK Quote (cascade) | — |
| kind | ItemKind | LABOR (mão de obra) \| PART (peça) | PART |
| description | String | obrigatório | "Tela 15.6 FHD" |
| quantity | Int | > 0 | 1 |
| unitPriceCents | Int | **centavos** | 45000 |
| subtotalCents | Int | quantity × unitPriceCents, calculado no servidor | 45000 |

### OrderEvent — auditoria append-only (NUNCA update/delete)

| Campo | Tipo | Regra | Exemplo |
|---|---|---|---|
| tenantId | String | FK Tenant | — |
| serviceOrderId | String | FK ServiceOrder | — |
| actorType | ActorType | USER \| CUSTOMER (via link público) \| SYSTEM | CUSTOMER |
| actorId | String? | id do usuário quando actorType = USER | — |
| type | String | ORDER_CREATED, STATUS_CHANGED, QUOTE_SENT, QUOTE_APPROVED... | STATUS_CHANGED |
| fromStatus / toStatus | OrderStatus? | preenchidos em transições de status | RECEIVED → IN_DIAGNOSIS |
| metadata | Json? | contexto extra do evento | {"quoteVersion": 2} |

### RefreshToken — sessão com refresh rotativo (spec 003)

| Campo | Tipo | Regra | Exemplo |
|---|---|---|---|
| userId | String | FK User (cascade) | — |
| tokenHash | String | hash do token; o valor em claro nunca é persistido | — |
| expiresAt | DateTime | validade | — |
| revokedAt | DateTime? | preenchido na rotação/logout; reuso de token revogado = sessão comprometida | — |

## Índices e justificativas

| Índice | Tipo | Por quê |
|---|---|---|
| Tenant.slug · Tenant.publicMapToken | únicos | resolução de URLs públicas (slug e mapa) em O(log n) |
| Branch (tenantId, name) | único | impede filial duplicada no mesmo tenant; lookup dos scripts |
| User (tenantId, email) | único | login é por tenant; mesmo e-mail pode existir em tenants diferentes |
| Customer (tenantId, name) | comum | busca de cliente por nome dentro do tenant (autocomplete da recepção) |
| Equipment (customerId) | comum | equipamentos de um cliente |
| (tenantId, id) em Branch, User, Customer, Equipment e ServiceOrder | únicos | alvo das chaves estrangeiras com a empresa (ADR-017) |
| ServiceOrder (tenantId, code) | único | código da OS é único por tenant; busca direta "OS-2026-0001" |
| ServiceOrder (tenantId, status, promisedAt) | comum | abas da lista e atrasos, a leitura mais frequente do sistema |
| ServiceOrder (tenantId, branchId, createdAt) · (tenantId, createdAt) | comuns | listas por filial e gerais, já ordenadas pelas mais novas |
| ServiceOrder (tenantId, deliveredAt) | comum | faturamento e entregas por período |
| ServiceOrder (customerId) · (assignedTechnicianId) | comuns | histórico do cliente e fila do técnico |
| OrderCodeSequence (tenantId, year) | PK composta | incremento atômico do sequencial (RN-13) |
| Quote (serviceOrderId, version) | único | garante o versionamento 1..N por OS |
| Quote (publicToken) | único | acesso público `/q/{token}` sem varredura |
| Quote (serviceOrderId) onde status é DRAFT ou SENT | único parcial | um orçamento em aberto por OS, mesmo com dois cliques juntos |
| Quote (status, tokenExpiresAt) | comum | varredura diária dos vencidos |
| QuoteItem (quoteId) | comum | itens de um orçamento |
| OrderEvent (serviceOrderId, createdAt) | comum | linha do tempo da OS já ordenada |
| RefreshToken (tokenHash) | único | renovação da sessão |
| RefreshToken (userId) | comum | revogação de todas as sessões de um usuário |

Todos os índices de domínio começam por `tenantId` (quando a tabela é
tenant-scoped) porque **toda** query de domínio filtra por tenant — o índice só
é útil se o prefixo casa com o filtro.

## O que o próprio banco garante (ADR-017)

O código continua sendo a primeira barreira. O banco é a segunda, para scripts, SQL manual e pedidos simultâneos.

| Regra | Como | Teste |
|---|---|---|
| Uma linha nunca aponta para outra empresa | chaves estrangeiras compostas com `tenantId` | `apps/api/test/integrity.spec.ts` |
| Um orçamento em aberto por OS | índice único parcial | idem |
| Centavos sem negativo, quantidade a partir de 1 e subtotal certo | `CHECK` | idem |
| Histórico só cresce | gatilho que recusa `UPDATE` e `DELETE` em `OrderEvent` | idem |

### Antes de migrar uma base que já existe

A migração `20261224120000_integrity` não apaga nem altera linhas. Se algum dado contrariar as regras, ela para com erro e desfaz tudo. Confira antes, em modo de leitura. **Todas as contagens precisam ser zero:**

```sql
SELECT 'orçamentos abertos repetidos' AS regra, count(*) FROM (
  SELECT 1 FROM "Quote" WHERE status IN ('DRAFT', 'SENT') GROUP BY "serviceOrderId" HAVING count(*) > 1) q
UNION ALL SELECT 'total negativo', count(*) FROM "Quote" WHERE "totalCents" < 0
UNION ALL SELECT 'item com valor errado', count(*) FROM "QuoteItem"
  WHERE quantity < 1 OR "unitPriceCents" < 0 OR "subtotalCents" <> quantity * "unitPriceCents"
UNION ALL SELECT 'token de sessão repetido', count(*) FROM (
  SELECT 1 FROM "RefreshToken" GROUP BY "tokenHash" HAVING count(*) > 1) r
UNION ALL SELECT 'usuário em filial de outra empresa', count(*) FROM "User" u
  JOIN "Branch" b ON b.id = u."branchId" WHERE b."tenantId" <> u."tenantId"
UNION ALL SELECT 'equipamento de outra empresa', count(*) FROM "Equipment" e
  JOIN "Customer" c ON c.id = e."customerId" WHERE c."tenantId" <> e."tenantId"
UNION ALL SELECT 'OS que cruza empresas', count(*) FROM "ServiceOrder" o
  JOIN "Branch" b ON b.id = o."branchId" JOIN "Customer" c ON c.id = o."customerId"
  JOIN "Equipment" e ON e.id = o."equipmentId" JOIN "User" a ON a.id = o."createdById"
  LEFT JOIN "User" t ON t.id = o."assignedTechnicianId"
  LEFT JOIN "ServiceOrder" p ON p.id = o."warrantyParentId"
  WHERE b."tenantId" <> o."tenantId" OR c."tenantId" <> o."tenantId" OR e."tenantId" <> o."tenantId"
     OR a."tenantId" <> o."tenantId" OR t."tenantId" <> o."tenantId" OR p."tenantId" <> o."tenantId"
UNION ALL SELECT 'orçamento ou evento de outra empresa', count(*) FROM "ServiceOrder" o
  LEFT JOIN "Quote" q ON q."serviceOrderId" = o.id LEFT JOIN "OrderEvent" v ON v."serviceOrderId" = o.id
  WHERE q."tenantId" <> o."tenantId" OR v."tenantId" <> o."tenantId";
```

Faça também uma cópia da base. No Neon, criar um branch leva segundos.

## Limites conhecidos do isolamento (e por que são aceitáveis)

A extension cobre as operações de modelo do Prisma. Ficam fora, por construção:
`$queryRaw`/`$executeRaw` e writes aninhados em relações. Ambos são proibidos em
código de domínio por convenção e revisão (ADR-002); os testes de isolamento de
cada endpoint (spec 008) são a rede de segurança.
