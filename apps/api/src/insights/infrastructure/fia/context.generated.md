<!--
  GERADO por `pnpm assistant:context` — NÃO edite à mão.
  Fontes: docs/user-guide.md · docs/business-rules.md · docs/flows.md
  Após editar qualquer fonte, rode o comando e commite este arquivo.
-->

<!-- fonte: docs/user-guide.md -->

# Guia de uso do OFIX

Para quem trabalha na assistência: atendimento, bancada e administração. Não precisa saber nada técnico.

## 1. A ideia em um minuto

Todo aparelho passa pelo mesmo caminho: **chegada, diagnóstico, orçamento, reparo e entrega**. O OFIX mostra em que ponto cada um está e diz qual é o próximo passo. Quando a vez é sua, aparece um botão laranja. Quando depende de outra pessoa, a tela diz de quem.

![Painel com os aparelhos atrasados em destaque](assets/guide/painel.png)

## 2. Primeiro acesso

1. Abra o endereço da sua empresa e entre com o e-mail e a senha que o administrador entregou.
2. Se o seu e-mail existir em mais de uma empresa, o OFIX pergunta em qual você quer entrar.
3. Em cada tela, na primeira visita, um **passo a passo** mostra o que tem ali. Use "Continuar", ou "Pular" se preferir descobrir sozinho.

![O passo a passo destaca uma parte da tela por vez](assets/guide/passo-a-passo.png)

Quer ver de novo? Toque no **"?"** no alto da tela. No computador, as setas do teclado também passam os passos e Esc fecha.

### Idioma, cor e aparência

O botão ao lado do "?" abre a sua conta. Ali você escolhe português, inglês ou espanhol, uma das seis cores e a aparência clara, escura ou a do aparelho. É ali também que você sai da conta. As escolhas valem para o aparelho que você está usando.

![Conta e preferências, com a aparência escura](assets/guide/preferencias.png)

## 3. Do balcão à entrega

### 3.1 O aparelho chegou

Em **Ordens**, toque em **Nova OS**. São quatro perguntas, uma de cada vez:

1. **Quem trouxe o aparelho?** Digite o nome ou o telefone. Se a pessoa nunca veio, toque em "Cadastrar cliente novo". O que você digitou já vai junto.
2. **Qual é o aparelho?** Os que ela já trouxe aparecem prontos para escolher.
3. **O que está acontecendo?** Escreva com as palavras do cliente.
4. **Para quando?** Data e prioridade. Se tiver pressa, só confirme.

O que já foi respondido fica no alto, com "Alterar" ao lado.

![A primeira pergunta da nova OS](assets/guide/nova-os.png)

### 3.2 Escolher o técnico

A ordem abre pedindo quem vai cuidar do aparelho. Toque em "Escolher técnico" e no nome. Aparecem os técnicos com acesso que atendem aquela filial. Para trocar depois, use o lápis ao lado do nome. Se tocar no nome errado na troca, use "Desfazer".

### 3.3 Diagnóstico

O técnico toca em **Começar diagnóstico** e escreve o que encontrou, com pelo menos 20 letras. O cliente lê esse texto junto com o orçamento. Prefira "a fonte queimou no pico de energia" a "curto no primário".

![A tela da ordem diz qual é o próximo passo](assets/guide/os-diagnostico.png)

### 3.4 Orçamento

Toque em **Começar orçamento** e some peças e mão de obra. O total aparece enquanto você digita. "Enviar ao cliente" salva e envia. "Salvar rascunho" guarda para depois. Tirou um item sem querer? Use "Desfazer".

![Itens do orçamento com o total](assets/guide/orcamento.png)

### 3.5 Mandar o link

Depois de enviar, toque em **Mandar pelo WhatsApp**. A conversa com o cliente abre com a mensagem pronta, e você só aperta enviar. "Copiar link" serve para qualquer outro meio. **O OFIX não manda a mensagem sozinho.**

![A ordem esperando a resposta do cliente](assets/guide/os-link.png)

### 3.6 O cliente responde

No celular dele, sem senha e sem instalar nada, aparecem o que foi encontrado, os itens e o total. Ele toca em Aprovar ou Recusar. Ao recusar, conta o motivo.

| O que o cliente vê | Depois de aprovar |
|---|---|
| ![Orçamento no celular do cliente](assets/guide/cel-orcamento.png) | ![Confirmação da aprovação](assets/guide/cel-aprovado.png) |

A ordem anda sozinha quando ele responde. Se a página da ordem estiver aberta, recarregue para ver.

**A resposta veio por telefone ou no balcão?** O administrador usa "Registrar aprovação" ou "Registrar recusa", em "Mais opções". Fica registrado com o nome dele.

### 3.7 Reparo

O técnico toca em **Começar reparo** e, quando terminar e testar, em **Marcar como pronto**. Depois disso, avise o cliente: o OFIX não avisa sozinho.

### 3.8 Entrega e garantia

O atendente ou o administrador toca em **Entregar aparelho**. Nesse momento começa a garantia de **90 dias**, e a data fica nos dados da ordem.

![Ordem entregue, com o caminho completo](assets/guide/os-entregue.png)

Se o aparelho voltar com defeito dentro do prazo, abra a ordem entregue e toque em **Voltou com defeito**. O OFIX abre uma ordem nova, ligada à primeira, com prioridade alta e com a mão de obra original sem custo. Peças novas podem ser cobradas. Depois dos 90 dias, o botão some, e o caminho é abrir uma ordem comum.

## 4. Orçamento recusado ou vencido

- **Recusado:** o motivo aparece na ordem. Toque em "Fazer nova versão". Ela começa com os mesmos itens, então basta ajustar e enviar.
- **Vencido:** o link vale 7 dias. Depois disso, o cliente vê que o orçamento venceu. Faça uma nova versão e mande o link novo.
- As versões anteriores continuam guardadas em "Ver a versão anterior".
- Depois de enviado, o orçamento não muda. É isso que garante que o preço aprovado é o preço cobrado.

## 5. Encontrar uma ordem

![Lista de ordens na bancada](assets/guide/ordens.png)

| Aba | O que está nela |
|---|---|
| Na bancada | O que depende da equipe: recebidas, em diagnóstico, aprovadas e em reparo |
| Com o cliente | Orçamentos esperando resposta ou recusados |
| Prontas | Falta só o cliente buscar |
| Encerradas | Entregues ou canceladas |
| Todas | Qualquer situação, as mais novas primeiro |

- **Busca:** código, nome do cliente ou aparelho. Aperte Enter.
- **Filtros:** etapa, prioridade, técnico e atraso, juntos ou separados. O número no botão diz quantos estão ligados.
- **Só as minhas:** para o técnico ver as ordens dele.
- **Os cinco traços** mostram o caminho. O laranja é onde o aparelho está.
- A data em vermelho, com o sinal de atenção, passou do combinado.

A busca e os filtros ficam no endereço da página. Copie e mande para um colega: ele abre a mesma lista.

## 6. Clientes

Procure por nome, telefone ou e-mail. Na página do cliente estão os aparelhos, todas as ordens e o botão "Nova OS", que já começa com ele escolhido.

![Página de um cliente](assets/guide/cliente.png)

## 7. Os números do painel

O painel compara os últimos 30 dias com os 30 anteriores.

| Número | O que é |
|---|---|
| Faturamento | Soma dos orçamentos aprovados dos aparelhos **já entregues** |
| Aparelhos entregues | Quantos saíram no período |
| Orçamentos aprovados | De cada 100 respostas, quantas foram "sim" |
| Da chegada à entrega | Média de dias que o aparelho fica com vocês |

O sinal de atenção diz onde piorou. No tempo de reparo, cair é melhorar. "Sem dados" quer dizer que nada aconteceu, e não que o resultado foi zero.

Toque em uma etapa para ver as ordens dela. O administrador também compara as filiais pelo faturamento do mês. O técnico vê só os números do trabalho dele.

## 8. Filiais e mapa

Em **Filiais** estão os endereços e o mapa. **Copiar link do mapa** gera um link que qualquer cliente abre, com rota e telefone, e mais nada da empresa.

O administrador cadastra e edita filiais. Para aparecer no mapa, a filial precisa de latitude e longitude: no Google Maps, toque e segure no endereço e copie os dois números.

Quem trabalha em uma filial só vê as ordens dela. Quem está em "Todas as filiais" escolhe no alto da tela qual quer ver.

## 9. Equipe e permissões

Só o administrador abre **Equipe**. Ele cria o acesso, define a senha inicial e entrega em particular.

![Criar o acesso de uma pessoa](assets/guide/equipe.png)

| Pode | Administrador | Técnico | Atendente |
|---|---|---|---|
| Abrir ordem, cadastrar cliente e aparelho | sim | não | sim |
| Escolher o técnico, a data e a prioridade | sim | não | sim |
| Diagnóstico, orçamento e reparo | sim | só nas ordens dele | não |
| Registrar a resposta do cliente | sim | não | não |
| Entregar e abrir retorno em garantia | sim | não | sim |
| Cancelar uma ordem | sim | não | não |
| Cadastrar filiais e equipe | sim | não | não |

**Tirar acesso** bloqueia a pessoa e guarda tudo o que ela fez. Dá para devolver depois.

## 10. Fia, a assistente

Toque em **Fia** e pergunte com as suas palavras: "quais ordens estão atrasadas?", "como funciona o retorno em garantia?". Ela procura nos dados que **você** pode ver e neste guia. Ela não muda nada no sistema. Confira antes de decidir.

![Fia respondendo quais ordens estão atrasadas](assets/guide/fia.png)

No painel, "Pedir uma leitura" resume os números do mês em poucas frases.

## 11. No celular

Tudo funciona no celular. O menu fica embaixo, perto do dedo, e as listas viram cartões.

| Painel | Ordens |
|---|---|
| ![Painel no celular](assets/guide/cel-painel.png) | ![Lista de ordens no celular](assets/guide/cel-ordens.png) |

## 12. Dúvidas comuns

### O cliente perdeu o link. E agora?

Abra a ordem e toque em "Copiar link" ou "Mandar pelo WhatsApp". O link é o mesmo até vencer.

### Errei o valor depois de enviar o orçamento. Dá para corrigir?

Não dá para mudar um orçamento enviado. Combine com o cliente que ele recuse, ou o administrador registra a recusa. Depois faça a nova versão, que já vem com os itens.

### Quem pode cancelar uma ordem?

Só o administrador, em "Mais opções", contando o motivo.

### Posso cancelar uma ordem entregue?

Não. A entrega encerra a ordem. Se o aparelho voltar, use o retorno em garantia.

### Por que não vejo o botão que o colega vê?

Cada perfil vê o que pode fazer, e cada etapa tem as suas ações. Veja a tabela da seção 9.

### Esqueci minha senha.

O OFIX ainda não troca a senha pela tela. Peça ao administrador. Por enquanto, a saída é ele criar um acesso novo, com outro e-mail.

### O cliente recebe aviso quando o aparelho fica pronto?

Ainda não. A equipe avisa pelo telefone ou WhatsApp.

### Dá para apagar uma ordem?

Não. Ela pode ser cancelada, com o motivo, e o histórico continua guardado.

### Duas pessoas mexeram na mesma ordem ao mesmo tempo.

Vale a primeira. A segunda recebe um aviso e vê a etapa atual.

### Como cadastro uma filial?

O administrador abre **Filiais** e toca em "Nova filial". Com latitude e longitude ela aparece no mapa. Sem elas, só na lista.

### O link do mapa caiu em mãos erradas.

Ele só mostra os endereços e telefones das filiais. Se quiser trocar mesmo assim, quem cuida da instalação gera outro, e o antigo para de funcionar.

## 13. Palavras do sistema

| Palavra | Quer dizer |
|---|---|
| OS ou ordem | O registro de um aparelho, da chegada à entrega |
| Diagnóstico | O que o técnico encontrou |
| Orçamento | Peças e mão de obra com o valor, para o cliente responder |
| Versão | Cada orçamento feito para a mesma ordem |
| Retorno em garantia | Ordem nova, ligada à antiga, com a mão de obra sem custo |
| Filial | Uma das lojas da empresa |

---

<!-- fonte: docs/business-rules.md -->

# Regras de negócio (RN-01..RN-15)

Fonte: spec 004. Cada regra tem teste com o código no nome (`pnpm test` em
`apps/api` e `packages/shared`). A máquina de estados é uma função pura em
[`packages/shared/src/order-state-machine.ts`](../packages/shared/src/order-state-machine.ts),
consumida pela API (validar) e pelo web (decidir botões) — divergência é
impossível por construção.

## Máquina de estados da OS

```mermaid
stateDiagram-v2
    [*] --> RECEIVED: criação da OS
    RECEIVED --> IN_DIAGNOSIS: START_DIAGNOSIS (RN-02)
    IN_DIAGNOSIS --> QUOTE_SENT: SEND_QUOTE (RN-03)
    QUOTE_SENT --> QUOTE_SENT: SEND_QUOTE (nova versão, RN-05)
    QUOTE_SENT --> APPROVED: APPROVE_QUOTE (RN-04)
    QUOTE_SENT --> REJECTED: REJECT_QUOTE (RN-04)
    REJECTED --> QUOTE_SENT: SEND_QUOTE (nova versão)
    APPROVED --> IN_REPAIR: START_REPAIR
    IN_REPAIR --> READY: MARK_READY
    READY --> DELIVERED: DELIVER (RN-06)
    RECEIVED --> CANCELED: CANCEL (RN-08)
    IN_DIAGNOSIS --> CANCELED: CANCEL
    QUOTE_SENT --> CANCELED: CANCEL
    APPROVED --> CANCELED: CANCEL
    REJECTED --> CANCELED: CANCEL
    IN_REPAIR --> CANCELED: CANCEL
    READY --> CANCELED: CANCEL
    DELIVERED --> [*]: terminal (garantia cria NOVA OS, RN-07)
    CANCELED --> [*]: terminal
```

A API muda status **somente** por `POST /orders/:id/transitions { action }`
([ADR-006](adr/006-endpoint-unico-de-transicoes.md)). `REOPEN_WARRANTY` não é
uma transição: cria uma OS filha vinculada e a original permanece DELIVERED.

## Regras de transição e domínio

- **RN-01 — Transição fora do mapa → 422.** Ex.: `DELIVER` numa OS
  `IN_DIAGNOSIS` responde `422 { "error": { "code": "TRANSITION_NOT_ALLOWED", "rule": "RN-01" } }`. O teste cobre o
  produto cartesiano completo status × ação (72 combinações).
- **RN-02 — Diagnóstico exige técnico.** `START_DIAGNOSIS` sem
  `assignedTechnicianId` → 422 RN-02. Atribua antes com `POST /orders/:id/assign`.
- **RN-03 — Envio de orçamento.** `SEND_QUOTE` exige `technicalDiagnosis` com
  ≥ 20 caracteres E um orçamento DRAFT com ≥ 1 item e total > 0. Ao executar, o
  orçamento vira SENT com `publicToken` novo e validade de 7 dias.
- **RN-04 — Decisão do orçamento.** Aprovação/recusa acontece (a) pelo cliente
  via link público (`/public/quotes/:token`, evento com `actorType = CUSTOMER`
  e `method = "public_token"`, ADR-005) ou (b) presencialmente por um ADMIN
  (`method = "in_person"`). Recusa exige motivo ≥ 5 caracteres.
- **RN-05 — Expiração do orçamento.** Quote SENT com token vencido é tratada
  como EXPIRED: avaliação lazy ao acessar (link público, criação de nova versão,
  transições) + varredura no boot e diária às 03h, com evento `QUOTE_EXPIRED`
  (actor SYSTEM). A OS permanece QUOTE_SENT e uma versão N+1 pode ser criada e
  enviada. A versão N+1 começa com os itens da anterior, para ajustar em vez de refazer. Link expirado na rota pública → 410 Gone com mensagem amigável.
- **RN-06 — Entrega.** `DELIVER` grava `deliveredAt = now` e
  `warrantyUntil = deliveredAt + 90 dias`. Ex.: entregue em 10/06 → garantia
  até 08/09.
- **RN-07 — Reabertura em garantia.** Só com `now <= warrantyUntil` (senão 422
  citando a data). Cria NOVA OS: `warrantyParentId` aponta para a original,
  mesma filial/cliente/equipamento, prioridade mínima HIGH (URGENT é
  preservada), status RECEIVED. Mão de obra dos mesmos serviços não é
  recobrável — a quote da OS de garantia nasce com os itens LABOR da quote
  aprovada original zerados e prefixados com "Garantia: " (referência).
- **RN-08 — Cancelamento.** Exige motivo ≥ 10 caracteres, é terminal e proibido
  a partir de DELIVERED (que só sai via garantia).
- **RN-09 — Auditoria transacional.** Toda transição grava `OrderEvent` na
  MESMA `$transaction` ([ADR-004](adr/004-auditoria-append-only.md)). Falhou o
  evento, falhou a transição. `GET /orders/:id/events` é a linha do tempo.
- **RN-10 — Código da OS.** `OS-{ANO}-{NNNN}` sequencial por tenant+ano via
  `OrderCodeSequence` com `INSERT ... ON CONFLICT` + incremento atômico na
  transação de criação. Teste: 20 criações paralelas → 20 códigos únicos.

## Multi-tenant e filial

- **RN-11 — Isolamento de tenant.** Imposto pela Prisma Extension (ADR-002);
  todo endpoint tem teste `expectTenantIsolation` (tenant B → 404/403 em
  recurso do tenant A).
- **RN-12 — Escopo de filial.** Usuário com `branchId` fixo só enxerga/opera OS
  da sua filial (lista é forçada; pedir outra filial → 403; criar em outra
  filial → 403). `branchId = null` → tenant inteiro.
- **RN-13** (= RN-10 por escopo): a sequência é por tenant — dois tenants podem
  ter cada um a sua `OS-2026-0001` (testado).
- **RN-14 — Dashboard** (Fase 7): agregação padrão = tenant; `?branchId=`
  filtra; usuário de filial fixa não consulta agregado de outra filial (403).
- **RN-15 — Mapa público** (Fase 7): `publicMapToken` expõe SOMENTE filiais
  ativas com lat/lng (nome, endereço, telefone, cidade). Nunca OS, clientes ou
  usuários. Token rotacionável via `scripts/rotate-map-token.ts`.

## Matriz de permissões

Aplicada em dois níveis: `@Allow()` na rota e regras por ação no caso de uso (técnico só opera OS atribuídas a si). Testada linha a linha em [`permissions-matrix.spec.ts`](../apps/api/test/permissions-matrix.spec.ts).

| Ação | ADMIN | TECHNICIAN | ATTENDANT |
|---|---|---|---|
| Criar OS / cliente / equipamento | ✓ | — | ✓ |
| Atribuir técnico | ✓ | — | ✓ |
| START_DIAGNOSIS / SEND_QUOTE / START_REPAIR / MARK_READY | ✓ | ✓ (só OS atribuídas a si) | — |
| APPROVE/REJECT presencial | ✓ | — | — |
| DELIVER | ✓ | — | ✓ |
| CANCEL | ✓ | — | — |
| REOPEN_WARRANTY | ✓ | — | ✓ |
| Gerenciar usuários do tenant | ✓ | — | — |
| Dashboard agregado (Fase 7) | ✓ | ✗ (apenas suas OS) | ✓ (sua filial; todas se branchId null) |

Campos editáveis da OS por papel (PATCH): ADMIN edita tudo; ATTENDANT edita
`reportedIssue`/`priority`/`promisedAt` (nunca o diagnóstico); TECHNICIAN edita
somente `technicalDiagnosis` de OS atribuídas a si. Por estado: defeito
relatado e diagnóstico congelam após `QUOTE_SENT` (são a base do que o cliente
aprovou); prioridade e prazo seguem editáveis até estado terminal.

## Definições do painel

- **Receita** = soma das quotes APPROVED de OS DELIVERED no período (pela
  `deliveredAt`).
- **Tempo médio de reparo** = média de `deliveredAt - createdAt`.
- **OS atrasada** = `promisedAt < now` e status não-terminal.
- **Taxa de aprovação** = aprovados dividido por respondidos no período. Sem respostas, não há taxa.
- O painel do site compara os **últimos 30 dias** com os 30 anteriores. O mês da comparação entre filiais e do gráfico segue o fuso `SHOP_TIMEZONE`.

## Mudanças ao mesmo tempo

A mudança de status só grava se a OS ainda estiver na etapa que foi lida. Em dois cliques juntos, um vale e o outro recebe `ORDER_CHANGED` (409), com a tela já atualizada.

---

<!-- fonte: docs/flows.md -->

# Fluxos do OFIX

Diagramas de referência dos três fluxos centrais. A máquina de estados é uma
função pura compartilhada entre API e web
([`order-state-machine.ts`](../packages/shared/src/order-state-machine.ts));
as regras citadas (RN-xx) estão detalhadas em
[business-rules.md](business-rules.md).

## Máquina de estados da OS

```mermaid
stateDiagram-v2
    [*] --> RECEIVED: criação da OS
    RECEIVED --> IN_DIAGNOSIS: START_DIAGNOSIS (RN-02)
    IN_DIAGNOSIS --> QUOTE_SENT: SEND_QUOTE (RN-03)
    QUOTE_SENT --> QUOTE_SENT: SEND_QUOTE (nova versão, RN-05)
    QUOTE_SENT --> APPROVED: APPROVE_QUOTE (RN-04)
    QUOTE_SENT --> REJECTED: REJECT_QUOTE (RN-04)
    REJECTED --> QUOTE_SENT: SEND_QUOTE (nova versão)
    APPROVED --> IN_REPAIR: START_REPAIR
    IN_REPAIR --> READY: MARK_READY
    READY --> DELIVERED: DELIVER (RN-06)
    RECEIVED --> CANCELED: CANCEL (RN-08)
    IN_DIAGNOSIS --> CANCELED: CANCEL
    QUOTE_SENT --> CANCELED: CANCEL
    APPROVED --> CANCELED: CANCEL
    REJECTED --> CANCELED: CANCEL
    IN_REPAIR --> CANCELED: CANCEL
    READY --> CANCELED: CANCEL
    DELIVERED --> [*]: terminal (garantia cria NOVA OS)
    CANCELED --> [*]: terminal
```

## Sequência da aprovação pública (ADR-005)

```mermaid
sequenceDiagram
    actor T as Técnico/Admin
    participant API as API OFIX
    actor C as Cliente (celular)
    participant W as Página pública /q/{token}

    T->>API: POST /quotes/{id}/send (SEND_QUOTE)
    API->>API: quote -> SENT, token novo, validade 7 dias (RN-03)
    T->>C: abre o WhatsApp com a mensagem pronta e envia
    C->>W: abre /q/{token} (sem login)
    W->>API: GET /public/quotes/{token} (pelo servidor do site)
    API-->>W: empresa, OS resumida, itens, total, validade
    C->>W: toca em "Aprovar orçamento"
    W->>API: POST /public/quotes/{token}/approve
    API->>API: máquina valida (RN-01) + evento actorType=CUSTOMER (RN-09)
    API-->>W: OS -> APPROVED
    Note over API: token expirado responde 410 (RN-05)
```

## Fluxo de garantia (RN-06/RN-07)

```mermaid
flowchart TD
    A[OS entregue\nDELIVER] -->|grava deliveredAt e\nwarrantyUntil = +90 dias| B[Garantia ativa]
    B -->|cliente volta com defeito\naté warrantyUntil| C{Reabrir em garantia}
    C -->|dentro do prazo| D[NOVA OS filha\nstatus RECEIVED\nprioridade mínima HIGH\nwarrantyParentId aponta para a original]
    C -->|prazo vencido| E[422 com a data limite\nabre-se OS normal, cobrável]
    D --> F[Orçamento da filha nasce com a\nmão de obra original ZERADA\npeças podem ser cobradas]
    B -->|90 dias se passam| G[Garantia encerra\nOS original permanece DELIVERED]
```

## Sessão no servidor do site (ADR-016)

```mermaid
sequenceDiagram
    actor P as Pessoa
    participant N as Site (Next.js)
    participant API as API OFIX

    P->>N: e-mail e senha
    N->>API: POST /auth/login
    API-->>N: accessToken e refreshToken
    N-->>P: dois cookies httpOnly, sem token na página
    P->>N: abre uma tela
    alt token perto de vencer
        N->>API: POST /auth/refresh (proxy.ts)
        API-->>N: par novo, o antigo vale por mais 30 s
    end
    N->>API: lê os dados com Bearer
    N-->>P: página pronta
```

## Como a tela decide o próximo passo

A função [`guide`](../apps/web/src/features/orders/model/next-step.ts) usa a mesma máquina de estados da API. Ela devolve um passo, de quem é a vez e, se houver, a ação do botão.

```mermaid
flowchart LR
    A[Recebida] --> B{Tem técnico?}
    B -- não --> C[Escolher técnico]
    B -- sim --> D[Começar diagnóstico]
    D --> E{Diagnóstico escrito?}
    E -- não --> F[Escrever]
    E -- sim --> G[Montar e enviar orçamento]
    G --> H{Resposta}
    H -- sim --> I[Reparo, pronto, entrega]
    H -- não ou venceu --> J[Nova versão]
    J --> G
```
