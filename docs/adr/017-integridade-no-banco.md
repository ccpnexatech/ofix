# ADR-017: regras que o banco também garante

- **Status:** aceita
- **Data:** 2026-12-24
- **Complementa:** [ADR-002](002-multi-tenant-por-coluna.md), [ADR-003](003-dinheiro-em-centavos.md) e [ADR-004](004-auditoria-append-only.md)

## Contexto

O isolamento entre empresas, o dinheiro em centavos e a auditoria só de inclusão eram garantidos apenas pelo código. Um script, um SQL manual ou dois pedidos ao mesmo tempo passavam por cima.

## Decisão

Uma migração nova, sem apagar nem mudar dados:

- **Isolamento:** chaves estrangeiras compostas com `tenantId`. Uma OS de uma empresa não consegue apontar para cliente, filial, equipamento ou técnico de outra.
- **Um orçamento ativo por OS:** índice único parcial em `DRAFT` e `SENT`.
- **Valores:** `CHECK` para centavos não negativos, quantidade mínima 1 e subtotal igual a quantidade vezes preço.
- **Auditoria:** gatilho que recusa `UPDATE` e `DELETE` em `OrderEvent`.
- **Desempenho:** índices para a lista de OS, os atrasos e a receita por período.

A mudança de status passa a gravar só se o status ainda for o que foi lido. Dois cliques simultâneos dão um sucesso e um erro `ORDER_CHANGED`.

O Prisma sobe para a versão 7, com o driver `pg`: não há mais binário de consulta para baixar, e o início da API fica mais rápido.

## Consequências

- Se a base de produção tiver um dado que viole essas regras, a migração para com erro e nada é alterado. Rode antes a consulta de conferência em `docs/database.md`.
- Limpar a base de teste usa `TRUNCATE`, que não dispara o gatilho.
