<div align="center">

# OFIX

**Ordens de serviço para assistências técnicas.** Cada aparelho no seu caminho, da chegada à entrega. A equipe sabe o próximo passo e o cliente aprova o orçamento pelo celular, sem senha.

[![CI](https://github.com/ccpnexatech/ofix/actions/workflows/ci.yml/badge.svg)](https://github.com/ccpnexatech/ofix/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-6b5fc0.svg)](LICENSE)

![Da chegada do aparelho à aprovação do cliente](docs/assets/demo-flow.gif)

</div>

## O que ele faz

- **Diz o próximo passo.** A tela da ordem mostra onde o aparelho está e um botão para quem é a vez.
- **Orçamento que o cliente responde.** O link vai pelo WhatsApp e a resposta move a ordem.
- **Várias empresas e filiais**, separadas no código e no próprio banco.
- **Garantia de 90 dias**, com retorno ligado à ordem original.
- **Se explica sozinho.** Um passo a passo em cada tela, conforme o perfil.
- **Três idiomas, seis cores, claro e escuro**, no computador e no celular.
- **Fia**, a assistente, responde com os dados que a pessoa pode ver e com o guia de uso, sem custo de IA por padrão.

| Ordem | Cliente, no celular |
|---|---|
| ![Tela da ordem](docs/assets/guide/os-link.png) | ![Orçamento no celular](docs/assets/guide/cel-orcamento.png) |

## Demo

| | Link |
|---|---|
| **Aplicação** | https://ofix-web.vercel.app |
| **Orçamento público** (aprove como se fosse o cliente, sem login) | https://ofix-web.vercel.app/q/66208c0b-d3d6-4e52-89b2-01fb6ce823c9 |
| **Mapa público de filiais** | https://ofix-web.vercel.app/m/0962a728-29f2-4125-a0a3-78fb962ffcda |
| API (health) | https://ofix-2g8f.onrender.com/api/v1/health |

> A API dorme sem uso, e a primeira visita pode levar perto de um minuto. O link de orçamento vale 7 dias, então o da tabela pode já ter vencido.

| Usuário | Papel | Vê o quê |
|---|---|---|
| `admin@tecnorte.dev` | Administrador | tudo, 2 filiais |
| `tecnico@tecnorte.dev` | Técnico | só as OS atribuídas a ele (Matriz) |
| `rafaela@tecnorte.dev` | Técnica | só as OS dela (Aldeota) |
| `atendente@tecnorte.dev` | Atendente | só a Filial Aldeota |
| `admin@eletrolar.dev` | Admin de OUTRO tenant | nada da TecNorte (isolamento) |

Senha de todos: `ofix-demo-123`. São dados de demonstração.

## Como é feito

```mermaid
flowchart LR
    P["Equipe"] --> N
    C["Cliente, pelo link"] --> N
    subgraph web ["apps/web · Next.js 16"]
        N["Server Components e Server Actions<br/>sessão em cookies httpOnly"]
    end
    subgraph api ["apps/api · NestJS 12"]
        H["infrastructure<br/>HTTP, Prisma, Claude"] --> D["domain<br/>casos de uso e regras"]
    end
    N -- "Bearer" --> H
    H --> B[("PostgreSQL 16<br/>packages/database · Prisma 7")]
    S["packages/shared<br/>contratos Zod, máquina de estados, erros"] -.-> N & D
```

- **A regra existe uma vez.** A máquina de estados em `packages/shared` decide o que a API aceita e qual botão aparece.
- **Uma empresa não vê a outra.** O Prisma acrescenta a empresa em toda consulta e o banco recusa uma linha que cruze empresas.
- **O histórico só cresce.** Um gatilho do banco recusa mudar ou apagar um evento.
- **Nenhum token chega à página.** O site guarda a sessão no servidor.
- **As camadas são conferidas por programa**, e não só combinadas.

## Rodar

```bash
pnpm install
docker compose up -d
cp apps/api/.env.example apps/api/.env && cp apps/web/.env.example apps/web/.env.local
pnpm db:migrate && pnpm db:seed
pnpm dev            # site em :3000, API em :3001
```

Publicação, variáveis e a passagem da versão 1 para a 2: [docs/setup.md](docs/setup.md).

## Conferir

```bash
pnpm check                     # formato, tipos, camadas, testes e build
pnpm build && pnpm test:e2e    # os fluxos de cada pessoa, no computador e no celular
```

São mais de 560 testes de regra, API e tela. Entre eles: isolamento entre empresas em todos os endpoints, contraste das seis cores nos dois modos e as mesmas frases nos três idiomas.

## Documentação

| Para | Leia |
|---|---|
| Usar | [Guia de uso, com imagens](docs/user-guide.md) |
| Instalar e publicar | [Setup](docs/setup.md) e [scripts](docs/scripts.md) |
| Conferir | [Casos de teste, por pessoa e situação](docs/test-cases.md) |
| Entender as regras | [Regras de negócio](docs/business-rules.md) e [fluxos](docs/flows.md) |
| Integrar | [Referência da API](docs/api-reference.md) |
| Mexer no banco | [Banco de dados](docs/database.md) |
| Mexer nas telas | [Design system](docs/design-system.md) |
| Saber o porquê | [Decisões](docs/adr/) e [especificações](specs/000-master.md) |

## Principais decisões

1. [ADR-002](docs/adr/002-multi-tenant-por-coluna.md) e [ADR-017](docs/adr/017-integridade-no-banco.md): isolamento no código e no banco.
2. [ADR-006](docs/adr/006-endpoint-unico-de-transicoes.md): uma única porta para mudar a etapa de uma ordem.
3. [ADR-005](docs/adr/005-aprovacao-publica-por-token.md): o cliente responde por um link com validade, sem conta.
4. [ADR-016](docs/adr/016-sessao-no-servidor-do-site.md): a sessão fica no servidor do site.
5. [ADR-012](docs/adr/012-assistente-deterministica-local.md): a assistente não usa IA paga por padrão.
6. [ADR-015](docs/adr/015-padrao-nexa.md): a versão 2, no padrão [nexa-skills](https://github.com/ccpnexatech/nexa-skills).

O que ficou para depois está no [backlog](docs/backlog.md).

## Autor

**[Caio César Passos Viana Ponte](https://www.linkedin.com/in/ccp-nexatech/)**, [CCP NEXATECH](https://www.linkedin.com/company/ccp-nexatech) · ccpnexatech@gmail.com

Projeto de portfólio guiado por especificações, com commits pequenos e um PR por fase. O [histórico](https://github.com/ccpnexatech/ofix/pulls?q=is%3Apr+is%3Amerged) conta a história.
