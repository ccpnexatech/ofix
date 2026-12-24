# Instalar e publicar

## No seu computador

Você precisa de Node 22, pnpm 9 e Docker.

```bash
pnpm install
docker compose up -d                       # banco de uso (5432) e de teste (5433)
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm db:migrate                            # cria as tabelas
pnpm db:seed                               # dados de demonstração, com links e logins
pnpm dev                                   # site em :3000, API em :3001
```

Entre com `admin@tecnorte.dev` e `ofix-demo-123`. O seed mostra os outros logins e os links públicos.

## Conferir

| Comando | O que faz |
|---|---|
| `pnpm check` | formato, tipos, camadas, testes e build. É o que o CI roda |
| `pnpm test` | só os testes. Os da API usam o banco da porta 5433 |
| `pnpm test:e2e` | seis fluxos no computador e no celular. Antes: `pnpm build`, `pnpm db:seed` e `pnpm exec playwright install chromium` |
| `pnpm shots` | refaz as imagens do guia de uso |
| `pnpm db:erd` · `pnpm assistant:context` | atualizam o diagrama e o que a Fia lê |

## Variáveis

### API (`apps/api/.env`)

| Nome | Precisa | Para quê |
|---|---|---|
| `DATABASE_URL` | sim | PostgreSQL |
| `JWT_SECRET` | sim | assina a sessão, com 32 caracteres ou mais |
| `WEB_PROXY_SECRET` | em produção | prova que o pedido veio do site ([ADR-016](adr/016-sessao-no-servidor-do-site.md)). Sem ele, o limite de login conta o IP do servidor do site, igual para todos |
| `SHOP_TIMEZONE` | não | quando vira o dia e o mês. Padrão: `America/Fortaleza` |
| `PORT` | não | padrão `3001` |
| `ASSISTANT_MODE` | não | `local` (padrão, sem custo) ou `anthropic` |
| `ANTHROPIC_API_KEY` | no modo `anthropic` | fica só no servidor |
| `ASSISTANT_MODEL` · `ASSISTANT_EFFORT` | não | padrão `claude-opus-5-6` e `medium` |

### Site (`apps/web/.env.local`)

| Nome | Precisa | Para quê |
|---|---|---|
| `API_URL` | sim | endereço da API com `/api/v1`. Só o servidor do site usa |
| `WEB_PROXY_SECRET` | em produção | o mesmo valor da API |
| `SITE_URL` | em produção | endereço público do site |

Para criar um segredo: `openssl rand -base64 48`.

## Publicar (Neon, Render e Vercel)

1. **Neon:** crie o projeto e copie a conexão, com `sslmode=require`.
2. **Render:** New, Blueprint, este repositório. O [`render.yaml`](../render.yaml) descreve o serviço. Preencha `DATABASE_URL` e `WEB_PROXY_SECRET`. As migrações rodam ao iniciar.
3. **Vercel:** novo projeto, com Root Directory `apps/web`. Preencha `API_URL`, `WEB_PROXY_SECRET` e `SITE_URL`.
4. **Dados de demonstração:** no seu computador, com a `DATABASE_URL` do Neon, rode `pnpm db:seed`. Em um sistema de verdade, use `scripts/create-tenant.ts` ([scripts.md](scripts.md)).

No plano gratuito, o Render dorme depois de 15 minutos sem uso. A primeira visita pode levar perto de um minuto.

## Passar da versão 1 para a 2

**Nesta ordem**, porque a versão 2 muda o formato dos erros e os nomes das variáveis:

1. Faça uma cópia do banco. No Neon, crie um branch.
2. Rode a [consulta de conferência](database.md#antes-de-migrar-uma-base-que-já-existe). Tudo precisa dar zero.
3. **Render:** acrescente `WEB_PROXY_SECRET` e troque os comandos, se o serviço foi criado à mão:
   - Build: `corepack enable && pnpm install --frozen-lockfile && pnpm turbo run build --filter=@ofix/api`
   - Start: `pnpm --filter @ofix/api start:prod`
   - `CORS_ORIGIN` e `DISABLE_ERD` não são mais usados.
4. **Vercel:** acrescente `API_URL` (com `/api/v1` no final), `WEB_PROXY_SECRET` e `SITE_URL`. `API_ORIGIN` não é mais usado.
5. Publique a API e depois o site.
6. Todos entram de novo uma vez. Os links de orçamento e de mapa continuam os mesmos.

Para voltar atrás, publique a versão anterior e restaure a cópia do banco: a versão 1 também funciona com as regras novas do banco, mas isso não foi testado.
