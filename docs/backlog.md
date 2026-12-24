# Backlog — evoluções conscientemente adiadas

Regra do projeto: ideia fora de spec NUNCA vira código por impulso — vira uma
entrada aqui, com origem e gatilho. Nada abaixo bloqueia o uso do produto.

## Assistente (Fia)

- **Modelo self-hosted (Ollama):** terceiro provedor atrás do
  `Mind` (ADR-012) falando o protocolo OpenAI-compatível —
  meio-termo entre o modo local determinístico e a API paga.
- **RAG sobre a documentação** (origem: ADR-011): hoje os docs inteiros cabem
  no prompt (~25 KB). Gatilho: contexto > 50 KB ou latência > 3s no modo
  `anthropic`.
- **Escrita via chat** (origem: spec 010): tools hoje são somente leitura por
  segurança; escrever exigiria confirmação explícita do usuário na UI.
- **Histórico de conversa persistente** (origem: spec 010): hoje é memória da
  sessão, por privacidade. Exigiria política de retenção.

## Produto

- **Desativação de filial na UI** (origem: ADR-013): criar/editar filial é
  self-service do ADMIN, mas desativar exige política para usuários com escopo
  fixo (RN-12) e OS abertas da filial. Gatilho: primeiro tenant que fechar uma
  unidade.
- **Troca de senha** (origem: guia de uso): não existe pela tela, nem para o administrador. Hoje a saída é criar outro acesso. Primeiro passo: o administrador definir uma senha nova. Depois, a troca pela própria pessoa, que exige envio de e-mail.
- **Notificações ao cliente (WhatsApp/SMS/e-mail)** (origem: spec 004, RN-03):
  o link abre o WhatsApp com a mensagem pronta, e a pessoa envia. O envio automático exige um provedor.
- **Aviso ao vivo da resposta do cliente** (origem: v2): a página da ordem precisa ser recarregada para mostrar a aprovação.
- **Limpar o e-mail de um cliente** (origem: v2): um campo opcional vazio é lido como "não mudou", então o e-mail só pode ser trocado.

## Infra

- **Job de expiração via fila** (origem: ADR/spec 004, RN-05): a expiração
  lazy + sweep diário cobre o caso; fila dedicada só se surgir SLA de minutos.
