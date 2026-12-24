# ADR-014 — Assistente no Claude Opus 5.6

- **Status:** proposta
- **Data:** 2026-12-23
- **Relaciona-se com:** [ADR-012](012-assistente-deterministica-local.md) (o modo `local` continua sendo o padrão)

## Contexto

O modo `anthropic` da Fia usava `claude-sonnet-4-20250514` por padrão. A Anthropic desativou esse modelo em 15/06/2026, e toda chamada a ele retorna erro. O modo `local` não é afetado.

No Opus 5.6 o pensamento está sempre ativo e conta em `max_tokens`. Os limites antigos (1.024 no chat e 700 nos insights) poderiam cortar a resposta antes do texto. O modelo também pode encerrar com `refusal`, caso que o código tratava como resposta concluída.

## Decisão

1. O padrão passa a ser `claude-opus-5-6`, ainda configurável por `ASSISTANT_MODEL`.
2. `ASSISTANT_EFFORT` define o esforço (`low`, `medium` ou `high`), com `medium` por padrão.
3. O teto passa a 16.000 tokens por chamada. É um limite, não uma meta: paga-se o que for gerado.
4. `refusal` e `max_tokens` geram uma mensagem amigável. Nos insights, uma recusa não é repetida.

## Consequências

- O custo por resposta pode subir, porque muda a faixa do modelo e o pensamento é cobrado como saída. Para reduzir, use `ASSISTANT_EFFORT=low` ou outro modelo em `ASSISTANT_MODEL`.
- A organização na Anthropic precisa aceitar a retenção de dados de 30 dias exigida pelo modelo, salvo contrato específico.
- Só o Opus 5.6 foi considerado. Outro modelo em `ASSISTANT_MODEL` precisa aceitar `output_config.effort`.
