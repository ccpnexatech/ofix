# OFIX — Contexto do Projeto (LEIA SEMPRE)

Sistema multi-tenant de gestão de ordens de serviço para assistências técnicas, com nível de filial, mapa público de filiais, tour guiado e assistente de IA. Projeto de portfólio nível pleno/sênior. Autor: Caio César Passos Viana Ponte.

## Fonte de verdade

1. `specs/000-master.md` — orquestrador. **Toda sessão começa lendo ele.** Ele aponta a fase atual e o checklist global.
2. `specs/001..012` — especificações detalhadas. Nada é implementado fora delas.
3. `docs/adr/` — decisões. Decisão nova não prevista em spec → escrever ADR ANTES de codar.
4. Ideia fora de spec → anotar em `docs/backlog.md`. NUNCA implementar por impulso.

## Regras invioláveis

1. **TypeScript strict em tudo.** Proibido `any`, `@ts-ignore` sem comentário justificando, e type assertion para "calar" o compilador.
2. **Nenhuma fase fecha** sem: `pnpm typecheck` ✓, `pnpm lint` ✓, `pnpm test` ✓, checklist de DoD da spec 100% marcado, item correspondente atualizado no `000-master.md`.
3. **Sem gambiarra.** Solução "temporária" não existe. Se não dá para fazer certo agora, registrar no backlog e ajustar o plano.
4. **Toda regra de negócio (RN-xx) tem teste unitário** antes de a fase fechar.
5. **Isolamento multi-tenant é sagrado.** Toda query de domínio passa pelo escopo de tenant (ver spec 002). Teste de isolamento é obrigatório para todo endpoint novo.
6. **Dinheiro sempre em centavos (int).** Nunca float.
7. **Idioma:** código, nomes de variáveis e commits em inglês. Documentação, specs e UI em pt-BR.

## Git e GitHub (gh CLI já autenticado)

- Repo: criar na Fase 0 com `gh repo create ofix --public --source=. --push` (confirmar visibilidade com o Caio antes).
- **Commits pequenos e por contexto.** Um commit = uma unidade lógica (ex.: "feat(api): add quote approval via public token"). Nunca commitar fase inteira de uma vez. Após cada tarefa concluída do plano da fase → commit.
- Conventional Commits: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `ci` com escopo `(api)`, `(web)`, `(shared)`, `(db)`, `(specs)`.
- Fluxo por fase: branch `feat/fase-N-nome` → commits atômicos → `gh pr create` com descrição do que foi feito, decisões e como testar → merge. O PR é o registro de "code review" do projeto.
- Nunca usar `git push --force` na main.

## Comandos do monorepo

```bash
pnpm dev               # api + web em paralelo
pnpm check             # lint, typecheck, camadas, testes e build
pnpm format            # biome, corrige o que dá
pnpm test:e2e          # playwright, desktop e celular
pnpm shots             # refaz as imagens do guia
pnpm db:migrate        # prisma migrate dev
pnpm db:seed           # dados demo
pnpm db:erd            # diagrama de docs/database.md (o CI confere)
pnpm assistant:context # o que a Fia lê (o CI confere)
pnpm exec tsx scripts/<nome>.ts
docker compose up -d   # postgres 5432 (uso) e 5433 (teste)
```

## Stack

pnpm workspaces + Turborepo 2 · NestJS 12 · Prisma 7 + PostgreSQL 16 · Next.js 16 (App Router, Server Actions) + React 19 · Tailwind CSS 4 · Zod 4 · react-leaflet · Vitest 5 + Supertest + Testing Library · Playwright · Biome · dependency-cruiser · Anthropic SDK (assistente). Node 22 LTS.

## Estrutura (ADR-015)

```
apps/api/src/<modulo>/domain          casos de uso, regras e portas. Sem Nest e sem Prisma
apps/api/src/<modulo>/infrastructure  HTTP, repositórios e serviços externos
apps/web/src/app                      rotas: carregam dados e compõem
apps/web/src/features/<nome>          model, api, actions, components
apps/web/src/shared                   sessão, HTTP, interface, tour
apps/web/src/design                   cópia da base do nexa-skills: cores, ícones, idiomas
packages/shared                       contratos Zod, máquina de estados, erros nos 3 idiomas
packages/database                     schema, migrations e cliente
scripts/ specs/ docs/ e2e/
```

## Tela nova ou alterada

- Um protagonista por tela e um botão laranja no máximo (`docs/design-system.md`).
- Frase só em `src/design/locales`, nos três idiomas. Cor só pelos nomes do Tailwind.
- Tela nova tem passo a passo em `src/tours/tours.ts`.
- Mudou um texto que o guia cita? Atualize `docs/user-guide.md`, `pnpm shots` e `pnpm assistant:context`.

## Postura esperada

Agir como engenheiro pleno/sênior: ler a spec inteira antes de codar, planejar a fase em tarefas pequenas, implementar com testes, commitar por contexto, documentar decisões. Em dúvida entre duas abordagens → escolher a mais simples que cumpre a spec e registrar ADR se a decisão for estrutural. Perguntar ao Caio apenas o que for bloqueante (credenciais, visibilidade de repo, chaves de API).
