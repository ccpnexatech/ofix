# Referência da API

Prefixo: `/api/v1`. Autenticação: `Authorization: Bearer {accessToken}` em toda
rota não marcada como pública. Validação por schemas Zod de `@ofix/shared`.
Paginação: `?page=1&perPage=20` → `{ data, meta: { page, perPage, total, totalPages } }`.

## Erros

Sempre o mesmo formato. Use o `code` no seu programa: ele não muda. A `message` é para a pessoa e vem em português, inglês ou espanhol, conforme o cabeçalho `Accept-Language`.

```json
{ "error": { "code": "TRANSITION_NOT_ALLOWED", "message": "Esta ação não cabe na etapa atual da OS.", "rule": "RN-01" } }
```

Campo inválido responde **422** e diz qual e por quê:

```json
{ "error": { "code": "VALIDATION_FAILED", "message": "Check the fields and try again.", "fields": { "name": ["name"], "phone": ["phone"] } } }
```

| Status | Quando |
|---|---|
| 401 | sem sessão, sessão vencida ou senha errada |
| 403 | o perfil não permite, ou é de outra filial (`rule: RN-12`) |
| 404 | não existe, ou é de outra empresa (RN-11) |
| 409 | alguém mudou antes (`ORDER_CHANGED`) ou já existe (`EMAIL_TAKEN`) |
| 410 | orçamento público vencido ou substituído |
| 422 | campo inválido ou regra de negócio |
| 429 | pedidos demais |

A lista completa de códigos, com as frases, está em [`errors.ts`](../packages/shared/src/errors.ts).

> Mudou na versão 2. Antes o erro vinha em `message` e `details.code`.

As respostas abaixo são reais, capturadas contra o seed local
(`pnpm db:seed`, usuário `admin@tecnorte.dev`, senha `ofix-demo-123`).

## Auth

### POST /auth/login — público, rate limit 5/min/IP

```bash
curl -X POST localhost:3001/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@tecnorte.dev","password":"ofix-demo-123"}'
```

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "q7c0...",
  "user": {
    "id": "fb1b8175-3f7c-4e9f-a66c-e9d34afe68b6",
    "tenantId": "f6ce16aa-8d1a-4e4f-9551-17ff09f9d92f",
    "branchId": null,
    "name": "Ana Souza",
    "email": "admin@tecnorte.dev",
    "role": "ADMIN"
  }
}
```

Os dois tokens vêm no corpo. O site os guarda em cookies `httpOnly` e nunca os entrega à página ([ADR-016](adr/016-sessao-no-servidor-do-site.md)). O mesmo e-mail em mais de uma empresa responde `422 COMPANY_REQUIRED`: reenvie com `tenantSlug`.

### POST /auth/refresh — público

Corpo: `{ "refreshToken": "..." }`. Devolve um par novo. O token trocado ainda vale por 30 segundos, para duas abas abertas juntas. **Depois disso, usar de novo derruba todas as sessões da pessoa**, porque é sinal de roubo.

### POST /auth/logout — público · 204

Corpo: `{ "refreshToken": "..." }`.

### GET /auth/me — autenticado

```json
{ "company": { "name": "TecNorte Assistência" }, "user": { "...": "..." }, "branch": null, "completedTours": [] }
```

## Branches

### GET /branches — todas as roles

Filiais ativas do tenant (seletores e mapa interno).

```bash
curl localhost:3001/api/v1/branches -H "Authorization: Bearer $TOKEN"
```

```json
[
  {
    "id": "3a8980fd-0507-418a-91a7-886a6712f152",
    "name": "Matriz Fortaleza",
    "phone": "(85) 3222-1000",
    "address": "Av. Bezerra de Menezes, 100 — São Gerardo",
    "city": "Fortaleza",
    "state": "CE",
    "zipCode": "60325-002",
    "latitude": "-3.731862",
    "longitude": "-38.52667"
  }
]
```

### POST /branches — ADMIN

Cria filial (ADR-013). Nome é único por tenant (409 se repetir). `phone`,
`zipCode`, `latitude` e `longitude` são opcionais — sem coordenadas a filial
não aparece no mapa público.

```bash
curl -X POST localhost:3001/api/v1/branches \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{
    "name": "Filial Aldeota",
    "address": "Av. Santos Dumont, 1500",
    "city": "Fortaleza",
    "state": "CE",
    "latitude": -3.7327,
    "longitude": -38.4967
  }'
```

Resposta `201`: o mesmo formato de item do `GET /branches`.

### PATCH /branches/:id — ADMIN

Mesmos campos do POST, parciais. `latitude`/`longitude` aceitam `null` para
tirar a filial do mapa. `404` se a filial for de outro tenant (RN-11); `409`
ao renomear para um nome já usado.

```bash
curl -X PATCH localhost:3001/api/v1/branches/3a8980fd-0507-418a-91a7-886a6712f152 \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{ "phone": "(85) 99999-0000" }'
```

## Customers & Equipments

| Rota | Roles | Notas |
|---|---|---|
| `GET /customers?search=&page=` | todas | busca em nome/telefone/e-mail |
| `POST /customers` | ADMIN, ATTENDANT | |
| `GET /customers/:id` | todas | inclui equipamentos |
| `PATCH /customers/:id` | ADMIN, ATTENDANT | |
| `GET /customers/:id/orders` | todas | histórico, com escopo de filial (RN-12) |
| `POST /customers/:id/equipments` | ADMIN, ATTENDANT | |
| `PATCH /equipments/:id` | ADMIN, ATTENDANT | |

```bash
curl -X POST localhost:3001/api/v1/customers \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"Maria Silva","phone":"(85) 98888-7777","email":"maria@gmail.com"}'
```

```json
{
  "id": "08331bc5-a1e4-42ba-93a1-d924a8294cdb",
  "tenantId": "f6ce16aa-8d1a-4e4f-9551-17ff09f9d92f",
  "name": "Maria Silva",
  "phone": "(85) 98888-7777",
  "email": "maria@gmail.com",
  "document": null,
  "address": null,
  "notes": null,
  "createdAt": "2026-06-10T18:37:45.034Z"
}
```

## Service Orders

| Rota | Roles | Notas |
|---|---|---|
| `GET /orders?status=&overdue=&branchId=&technicianId=&priority=&search=&page=` | todas | `status` aceita vários, com vírgula: `RECEIVED,IN_DIAGNOSIS`. `overdue=true` traz as atrasadas, da mais antiga para a mais nova. Filial fixa → `branchId` forçado; outra filial → 403; busca em código/cliente/equipamento |
| `POST /orders` | ADMIN, ATTENDANT | código `OS-{ano}-{seq}` por tenant+ano (RN-10) |
| `GET /orders/:id` | todas | OS + cliente + equipamento + filial + quote ativa |
| `GET /orders/:id/events` | todas | trilha de auditoria asc (ADR-004) |
| `PATCH /orders/:id` | todas* | campos por estado e por papel (ver business-rules) |
| `POST /orders/:id/assign` | ADMIN, ATTENDANT | técnico ativo da mesma filial (ou sem filial) |
| `POST /orders/:id/transitions` | por ação | único ponto de mudança de status (ADR-006) |
| `POST /orders/:id/warranty-reopen` | ADMIN, ATTENDANT | cria OS filha (RN-07) |

### POST /orders

```bash
curl -X POST localhost:3001/api/v1/orders \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"branchId":"3a8980fd-...","customerId":"08331bc5-...","equipmentId":"c5d488ea-...","reportedIssue":"Não liga após queda de energia","priority":"HIGH"}'
```

```json
{
  "id": "cf2dcb55-2408-4c19-98bf-d2dc0cf3e72e",
  "code": "OS-2026-0001",
  "status": "RECEIVED",
  "priority": "HIGH",
  "reportedIssue": "Não liga após queda de energia",
  "customer": { "id": "08331bc5-...", "name": "Maria Silva", "phone": "(85) 98888-7777", "email": "maria@gmail.com" },
  "equipment": { "id": "c5d488ea-...", "type": "Notebook", "brand": "Dell", "model": "Inspiron 15" },
  "branch": { "id": "3a8980fd-...", "name": "Matriz Fortaleza" },
  "assignedTechnician": null,
  "quotes": [],
  "createdAt": "2026-06-10T18:37:45.189Z"
}
```

### POST /orders/:id/transitions

Ações: `START_DIAGNOSIS` · `SEND_QUOTE` · `APPROVE_QUOTE` · `REJECT_QUOTE` ·
`START_REPAIR` · `MARK_READY` · `DELIVER` · `CANCEL`. Payloads:
`CANCEL { reason ≥ 10 }` · `REJECT_QUOTE { reason ≥ 5 }`.

```bash
curl -X POST localhost:3001/api/v1/orders/$ORDER/transitions \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"action":"START_DIAGNOSIS"}'
# → 201 { ..., "status": "IN_DIAGNOSIS" }
```

Transição inválida (resposta real):

```bash
curl -X POST .../transitions -d '{"action":"DELIVER"}'   # OS em IN_DIAGNOSIS
```

```json
{ "error": { "code": "TRANSITION_NOT_ALLOWED", "message": "Esta ação não cabe na etapa atual da OS.", "rule": "RN-01" } }
```

Dois pedidos ao mesmo tempo: um muda a OS e o outro recebe `409 ORDER_CHANGED`.

### GET /orders/:id/events (resposta real, abreviada)

```json
[
  { "type": "ORDER_CREATED", "actorType": "USER", "toStatus": "RECEIVED", "createdAt": "2026-06-10T18:37:45.206Z" },
  { "type": "TECHNICIAN_ASSIGNED", "metadata": { "technicianId": "379f98e3-...", "technicianName": "Carlos Lima" } },
  { "type": "STATUS_CHANGED", "fromStatus": "RECEIVED", "toStatus": "IN_DIAGNOSIS", "metadata": { "action": "START_DIAGNOSIS" } }
]
```

### POST /orders/:id/warranty-reopen

Body opcional `{ "reportedIssue": "..." }`. Resposta: a OS filha
(`warrantyParentId` preenchido, prioridade ≥ HIGH, status RECEIVED). Fora da
garantia → `422 WARRANTY_EXPIRED`, com a data limite na mensagem.

## Users (ADMIN)

| Rota | Notas |
|---|---|
| `GET /users?search=&page=` | ADMIN e ATTENDANT (fluxo de atribuição); nunca expõe `passwordHash` |
| `POST /users` | e-mail duplicado no tenant → 409; filial inválida → 422 |
| `PATCH /users/:id` | nome, role, branchId, isActive |
| `PATCH /users/me/tours` | todas as roles; `{ "tourId": "dashboard" }`; guarda o passo a passo já visto |

## Quotes

| Rota | Roles | Notas |
|---|---|---|
| `POST /orders/:id/quotes` | ADMIN, técnico atribuído | nova versão DRAFT, com os itens da recusada ou vencida; 422 com DRAFT/SENT viva; OS de garantia nasce com LABOR zerado (RN-07) |
| `PATCH /quotes/:id` | ADMIN, técnico atribuído | itens em lote enquanto DRAFT; subtotal/total calculados no servidor (ADR-003) |
| `POST /quotes/:id/send` | ADMIN, técnico atribuído | atalho para a transição SEND_QUOTE; só a versão mais recente |

```bash
curl -X PATCH localhost:3001/api/v1/quotes/$QUOTE \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"items":[{"kind":"PART","description":"Fonte 500W","quantity":1,"unitPriceCents":25000},{"kind":"LABOR","description":"Substituição da fonte","quantity":1,"unitPriceCents":10000}]}'
```

```json
{
  "id": "8732e961-38d5-4ea7-89f6-aa6f9a566958",
  "version": 1,
  "status": "DRAFT",
  "totalCents": 35000,
  "items": [
    { "kind": "PART", "description": "Fonte 500W", "quantity": 1, "unitPriceCents": 25000, "subtotalCents": 25000 },
    { "kind": "LABOR", "description": "Substituição da fonte", "quantity": 1, "unitPriceCents": 10000, "subtotalCents": 10000 }
  ]
}
```

`POST /quotes/:id/send` → `201` com a OS em `QUOTE_SENT`; a quote vira SENT com
`publicToken` novo e validade de 7 dias (RN-03).

## Público (`/public/*` — sem login, 20 req/min/IP)

| Rota | Respostas |
|---|---|
| `GET /public/quotes/:token` | 200 · 404 genérico (token desconhecido/DRAFT) · **410 expirado** (RN-05) |
| `POST /public/quotes/:token/approve` | 200 `{ orderStatus: "APPROVED" }` · 410 · 422 já decidido |
| `POST /public/quotes/:token/reject` `{ reason ≥ 5 }` | 200 `{ orderStatus: "REJECTED" }` · 422 sem motivo |

```bash
curl localhost:3001/api/v1/public/quotes/$PUBLIC_TOKEN
```

```json
{
  "company": {
    "name": "TecNorte Assistência",
    "branch": { "name": "Matriz Fortaleza", "city": "Fortaleza", "state": "CE", "phone": "(85) 3222-1000" }
  },
  "order": {
    "code": "OS-2026-0001",
    "equipment": "Notebook Dell Inspiron 15",
    "reportedIssue": "Não liga após queda de energia",
    "diagnosis": "Fonte queimada pelo pico de energia. A troca resolve."
  },
  "quote": {
    "version": 1,
    "status": "SENT",
    "items": [
      { "kind": "PART", "description": "Fonte 500W", "quantity": 1, "unitPriceCents": 25000, "subtotalCents": 25000 },
      { "kind": "LABOR", "description": "Substituição da fonte", "quantity": 1, "unitPriceCents": 10000, "subtotalCents": 10000 }
    ],
    "totalCents": 35000,
    "tokenExpiresAt": "2026-06-17T19:10:28.231Z",
    "decidedAt": null,
    "rejectionReason": null
  }
}
```

```bash
curl -X POST localhost:3001/api/v1/public/quotes/$PUBLIC_TOKEN/approve
# → 200 {"orderStatus":"APPROVED"}   (evento de auditoria com actorType CUSTOMER)
```

A decisão pública executa a mesma máquina de transições da API autenticada e
grava o evento com `actorType: CUSTOMER` e `metadata.method: "public_token"`
(ADR-005).

## Dashboard

| Rota | Roles | Notas |
|---|---|---|
| `GET /dashboard/summary?branchId=&from=&to=` | todas* | RN-14: tenant inteiro por padrão; filial fixa → travado na própria (403 em alheia); TECHNICIAN vê só as suas OS |
| `GET /dashboard/orders-by-status?branchId=` | todas* | contagem por status  |
| `GET /dashboard/revenue-by-month?months=6&branchId=` | todas* | receita = quotes APPROVED de OS DELIVERED no mês (por `deliveredAt`) |
| `GET /dashboard/branches-comparison` | ADMIN | comparativo por filial (mês atual) |

```bash
curl localhost:3001/api/v1/dashboard/summary -H "Authorization: Bearer $TOKEN"
```

```json
{
  "openOrders": 4,
  "overdueOrders": 1,
  "revenueCents": 0,
  "avgTicketCents": 0,
  "quoteApprovalRate": 1,
  "avgRepairTimeHours": null,
  "deliveredCount": 0
}
```

```bash
curl 'localhost:3001/api/v1/dashboard/revenue-by-month?months=6' -H "Authorization: Bearer $TOKEN"
# → [{ "month": "2026-01", "revenueCents": 42000, "deliveredCount": 1 }, ...]
```

### GET /public/map/:mapToken — público, 20 req/min/IP (RN-15)

Somente filiais ativas com coordenadas; payload fechado (nunca OS, clientes ou
usuários). Token rotacionável via `scripts/rotate-map-token.ts` — o link antigo
morre na hora (404 genérico).

```bash
curl localhost:3001/api/v1/public/map/$MAP_TOKEN
```

```json
{
  "tenantName": "TecNorte Assistência",
  "branches": [
    {
      "name": "Matriz Fortaleza",
      "address": "Av. Bezerra de Menezes, 100 — São Gerardo",
      "city": "Fortaleza",
      "state": "CE",
      "phone": "(85) 3222-1000",
      "lat": -3.731862,
      "lng": -38.52667
    }
  ]
}
```

## Assistente (Fia)

| Rota | Roles | Notas |
|---|---|---|
| `POST /assistant/chat` | todas | **SSE** (`data: {"type":"text"\|"tool"\|"done"\|"error"}`); janela de 10 mensagens; 10 req/min/usuário (429); modo padrão local determinístico (ADR-012); `ASSISTANT_MODE=anthropic` sem chave → 503 amigável |
| `POST /assistant/dashboard-insights` | todas | 3–5 insights em JSON estrito; cache 15 min por empresa, filtro e idioma; formato inesperado → nova tentativa → 503 |

```bash
curl -N localhost:3001/api/v1/assistant/chat -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"messages":[{"role":"user","content":"quais OS estão atrasadas?"}]}'
# data: {"type":"tool","name":"get_overdue_orders"}
# data: {"type":"text","delta":"Você tem 1 OS atrasada: OS-2026-0042..."}
# data: {"type":"done"}
```

Arquitetura, prompt e tools: [assistant.md](assistant.md).

## Limites de pedidos

| Onde | Limite |
|---|---|
| `POST /auth/login` | 5 por minuto |
| `/public/*` | 20 por minuto |
| Fia | 10 por minuto, por pessoa |

Quem está logado é contado por pessoa. Quem não está é contado pelo IP. O site informa o IP do visitante em `x-ofix-client-ip`, aceito só junto de `x-ofix-web` com o segredo `WEB_PROXY_SECRET`.
