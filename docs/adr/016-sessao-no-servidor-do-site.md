# ADR-016: a sessão fica no servidor do site

- **Status:** aceita
- **Data:** 2026-12-24
- **Revisa:** [ADR-008](008-estrategia-de-sessao.md)

## Contexto

Na v1 o navegador guardava o token de acesso em memória e chamava a API direto. Isso impede ler dados no servidor do Next, exige CORS com credenciais e deixa o token ao alcance de qualquer script da página.

## Decisão

1. O navegador fala só com o site. O servidor do Next guarda os dois tokens em cookies `httpOnly` e chama a API.
2. O `proxy.ts` do Next renova a sessão antes de a página ser montada, quando o token de acesso está perto de vencer.
3. **Tolerância na renovação:** abrir duas abas faz dois pedidos com o mesmo refresh token. Pela regra antiga, o segundo derrubava todas as sessões. Agora, um token trocado há menos de 30 segundos ainda gera um par novo. Depois disso, o reuso continua revogando tudo.
4. **Limite de pedidos:** todos os pedidos passam a sair do IP do servidor do site. Quem está logado é contado por usuário. Quem não está é contado pelo IP que o site informa em `x-ofix-client-ip`, aceito só junto do segredo `WEB_PROXY_SECRET`. Sem o segredo, vale o IP da conexão.

## Consequências

- Nenhum token chega ao JavaScript da página.
- Um refresh token roubado pode ser usado nos 30 segundos seguintes à troca legítima. É o preço da tolerância, comum nesse tipo de sessão.
- Em produção, `API_URL` e `WEB_PROXY_SECRET` precisam existir no site, e `WEB_PROXY_SECRET` também na API.
