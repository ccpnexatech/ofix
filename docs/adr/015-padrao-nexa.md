# ADR-015: OFIX recriado no padrão nexa-skills

- **Status:** aceita
- **Data:** 2026-12-24
- **Substitui:** [ADR-009](009-shadcn-scaffold-reestilizado.md) e [ADR-010](010-engine-de-tour-propria.md). **Revisa:** [ADR-001](001-monorepo-nest-next.md) e as specs 001, 005, 006, 007 e 009.

## Contexto

O Caio publicou o [nexa-skills](https://github.com/ccpnexatech/nexa-skills): modelos e regras que valem para todos os sistemas dele. O OFIX v1 funciona e tem as regras bem testadas, mas foi feito antes: visual próprio, um idioma só, regra de negócio dentro de serviços do Nest e erros sem código estável.

## Decisão

Recriar API e site no padrão, mantendo **o que o produto faz**. As RN-01 a RN-15, os endereços das telas e as rotas da API não mudam.

| Parte | Antes | Agora |
|---|---|---|
| API | controller → service → repository | módulo com `domain` (casos de uso e portas) e `infrastructure` |
| Camadas | combinadas na revisão | verificadas pelo `dependency-cruiser` |
| Erros | texto em português | `{ error: { code, message } }`, no idioma pedido |
| Visual | âmbar, componentes próprios | design system nexa: seis cores, claro e escuro |
| Idiomas | português | português, inglês e espanhol |
| Dados no site | TanStack Query no navegador | Server Components e Server Actions ([ADR-016](016-sessao-no-servidor-do-site.md)) |
| Lint | ESLint e Prettier | Biome |

`packages/shared` continua sendo a fonte única: enums, contratos, máquina de estados e, agora, as frases de erro.

## Consequências

- Quem integra com a API precisa ler `error.code` no lugar de `message`. Só o site a usa hoje.
- Os testes de integração da v1 foram mantidos como prova de que cada regra continua valendo. Só o formato do erro mudou neles.
- A Fia no modo `local` responde em português, porque a documentação que ela cita está em português. No modo `anthropic` ela responde no idioma da pessoa.
