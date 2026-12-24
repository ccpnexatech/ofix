# Scripts operacionais

Tenant, filial e usuários iniciais não têm painel administrativo — são geridos por
scripts de linha de comando (decisão registrada no [ADR-007](adr/007-gestao-de-tenant-via-scripts.md)).
Todos vivem em `scripts/`, rodam com `tsx`, têm `--help`, são interativos quando
chamados num terminal sem as flags necessárias e idempotentes quando possível.

Pré-requisitos: `pnpm install`, `docker compose up -d`, `pnpm db:migrate` e
`apps/api/.env` criado a partir de `apps/api/.env.example` (os scripts leem o
`DATABASE_URL` de lá).

> Flags numéricas negativas (latitude/longitude) exigem a forma `--lat=-3.73`
> (limitação do parser de argumentos do Node).

## `create-tenant.ts` — cria tenant + filial Matriz + ADMIN inicial

```bash
pnpm exec tsx scripts/create-tenant.ts \
  --name "TecNorte Assistência" --slug tecnorte \
  --address "Av. Bezerra de Menezes, 100" --city Fortaleza --state CE \
  --lat=-3.731862 --lng=-38.526670 \
  --admin-name "Ana Souza" --admin-email ana@tecnorte.dev
```

Saída real:

```
Tenant criado com sucesso!
  Tenant:  Teste QA (slug teste-qa, id 20c61503-c26a-41ca-aff5-82a014e9595f)
  Filial:  Matriz — Fortaleza/CE
  ADMIN:   qa@teste.dev
  Senha:   hM1pXIzCGaBL  (troque após o primeiro login)
  Mapa:    /m/bdfd9944-c75b-43ce-8be9-50411e4a6d28
```

Sem `--admin-password`, uma senha aleatória é gerada e impressa uma única vez.
Se o slug já existir, nada é alterado (idempotente). Sem `--lat/--lng`, o script
alerta que a filial não aparecerá no mapa público.

## `create-branch.ts` — adiciona filial a um tenant

```bash
pnpm exec tsx scripts/create-branch.ts --tenant tecnorte --name "Filial Aldeota" \
  --address "Av. Santos Dumont, 1500" --city Fortaleza --state CE \
  --lat=-3.732700 --lng=-38.496700
```

Idempotente por (tenant, nome da filial). Sem coordenadas, alerta sobre o mapa.

> Desde o ADR-013 o ADMIN do tenant também cadastra/edita filiais pela UI
> (tela Filiais). O script continua útil para o operador (bulk/automação).

## `create-user.ts` — cria usuário (role + filial opcional)

```bash
pnpm exec tsx scripts/create-user.ts --tenant tecnorte --name "Carlos Lima" \
  --email carlos@tecnorte.dev --role TECHNICIAN --branch "Matriz Fortaleza"
```

Roles: `ADMIN | TECHNICIAN | ATTENDANT`. Sem `--branch`, o usuário tem acesso a
**todas** as filiais do tenant. Senha gerada quando `--password` é omitida.
Idempotente por (tenant, e-mail).

## `rotate-map-token.ts` — revoga o link público do mapa

```bash
pnpm exec tsx scripts/rotate-map-token.ts --tenant tecnorte --yes
```

Gera um novo `publicMapToken`; o link `/m/{token}` antigo deixa de funcionar
imediatamente. Sem `--yes`, pede confirmação.

## `seed-demo.ts` — dados de demonstração (`pnpm db:seed`)

```bash
pnpm db:seed          # mostra logins e links
pnpm db:seed --json   # o mesmo, para programas
```

Pode repetir: o que já existe fica como está, e os links dos orçamentos em aberto voltam a valer por 7 dias. As outras empresas não são tocadas.

| Empresa | Filiais | Pessoas |
|---|---|---|
| TecNorte Assistência (`tecnorte`) | Matriz Fortaleza e Filial Aldeota | admin@, tecnico@ (Matriz), rafaela@ (técnica, Aldeota) e atendente@ (Aldeota), todos `@tecnorte.dev` |
| Eletrolar Recife (`eletrolar`) | Matriz | admin@ e tecnico@eletrolar.dev, para mostrar que uma empresa não vê a outra |

São 26 ordens em todas as etapas e seis meses de entregas. Senha de todos: `ofix-demo-123`. **Não use em uma base de verdade.**

## `reset-db.ts` — apaga e refaz o banco local

```bash
pnpm exec tsx scripts/reset-db.ts        # pergunta antes
pnpm exec tsx scripts/reset-db.ts --yes
```

Só aceita um banco em `localhost` e nunca com `NODE_ENV=production`.

## `build-erd.ts` e `build-assistant-context.ts`

`pnpm db:erd` escreve o diagrama de [database.md](database.md) a partir do schema. `pnpm assistant:context` junta o guia, as regras e os fluxos no arquivo que a Fia lê. Os dois aceitam `--check`, usado pelo CI.

## Explorando os dados

`pnpm db:studio` abre o Prisma Studio (http://localhost:5555) para navegar nas
tabelas do banco local. Veja também [database.md](database.md) para o ERD e o
dicionário de dados.
