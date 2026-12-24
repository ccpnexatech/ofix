# Casos de teste

Os casos seguem **quem usa e em que situação**. Execução de 24/12/2026, na versão 2, publicada no mesmo dia (PR #24 e #25).

| Resultado | Quer dizer |
|---|---|
| ✅ | passou, e um teste automático repete em todo PR |
| 🔎 | passou, conferido uma vez à mão ou em um ensaio |
| ⏳ | só dá para conferir depois de publicar |
| ⚠️ | não testado, com o motivo |

Os automáticos estão em `e2e/`, `apps/api/test/` e ao lado do código do site. Rode com `pnpm check` e `pnpm test:e2e`.

## Atendente, no balcão

| CT | Situação | Esperado | Resultado |
|---|---|---|---|
| B01 | Chega um cliente que nunca veio | O nome digitado na busca já vai para o cadastro, e a ordem abre em quatro perguntas | ✅ `full-cycle` |
| B02 | Só tem o telefone do cliente | A busca por número leva o telefone para o cadastro | 🔎 |
| B03 | Entrega um aparelho pronto | Começa a garantia de 90 dias, com a data na tela | ✅ `delivery-warranty` |
| B04 | O aparelho volta com defeito | Ordem nova, ligada à antiga, com prioridade alta e mão de obra sem custo | ✅ `delivery-warranty`, `quotes` |
| B05 | Volta depois dos 90 dias | Recusa, com a data em que a garantia terminou | ✅ `order-transitions` |
| B06 | Procura uma ordem de outra filial | Não encontra, nem pelo endereço direto | ✅ `roles` |

## Técnico, na bancada

| CT | Situação | Esperado | Resultado |
|---|---|---|---|
| T01 | Leva o aparelho do diagnóstico ao pronto, no computador e no celular | Sempre um botão por vez. Ao terminar, a tela diz que depende do atendimento | ✅ `contexts` |
| T02 | Tenta salvar um diagnóstico curto | Aviso no campo, com o texto guardado | ✅ `full-cycle` |
| T03 | Digita 1.234,56 no preço | Vira 123456 centavos e volta igual | ✅ `contexts`, `money` |
| T04 | Tenta cancelar uma ordem pela API | 403, e o botão não existe na tela | ✅ `roles` |
| T05 | Mexe em ordem de outro técnico | Recusado | ✅ `permissions-matrix` |

## Administrador

| CT | Situação | Esperado | Resultado |
|---|---|---|---|
| G01 | Abre o painel com ordens atrasadas | Começa pela que espera há mais tempo | 🔎 |
| G02 | Tira o acesso de alguém sem querer | "Desfazer" devolve | ✅ `roles` |
| G03 | Refaz um orçamento recusado | A nova versão vem com os mesmos itens | ✅ `quotes` |
| G04 | Registra a resposta que veio por telefone | Fica no histórico com o nome dele | ✅ `order-transitions` |
| G05 | Cancela sem contar o motivo | Pede ao menos 10 letras | ✅ `order-transitions` |

## Cliente final, no celular

| CT | Situação | Esperado | Resultado |
|---|---|---|---|
| C01 | Abre o link e aprova | Vê o que foi encontrado, o preço e a confirmação. A ordem anda | ✅ `public-quote` |
| C02 | Recusa | Precisa contar o motivo, que aparece para a assistência | ✅ `public-quote` |
| C03 | Abre depois de 7 dias | "Este orçamento não vale mais", sem preço | ✅ `public-quotes` |
| C04 | Abre um link errado | Mensagem simples, sem nada do sistema | ✅ `public-quote` |
| C05 | O link está aberto em dois aparelhos e cada um responde uma coisa | Vale a primeira resposta, e o segundo vê o resultado | ✅ `contexts` |
| C06 | Abre o mapa das filiais | Só endereço, telefone e rota | ✅ `public-map` |

## Empresas diferentes

| CT | Situação | Esperado | Resultado |
|---|---|---|---|
| I01 | Administrador de outra empresa usa o endereço de uma ordem | "Esta página não existe" | ✅ `contexts` |
| I02 | O mesmo, em cada rota da API | 404 ou 403 | ✅ `apps/api/test` |
| I03 | Alguém grava no banco uma ordem que aponta para outra empresa | O próprio banco recusa | ✅ `integrity` |
| I04 | O mesmo e-mail em duas empresas | O login pergunta em qual entrar | ✅ `session` |

## Duas pessoas ao mesmo tempo

| CT | Situação | Esperado | Resultado |
|---|---|---|---|
| X01 | A colega avançou a ordem que está aberta aqui | Aviso, e a tela mostra a etapa certa | ✅ `contexts` |
| X02 | Dois cliques no mesmo instante | Um vale, o outro recebe 409, e só um evento é gravado | ✅ `integrity` |
| X03 | Vinte ordens abertas juntas | Vinte códigos diferentes | ✅ `orders` |
| X04 | Duas abas renovam a sessão juntas | Ninguém é desconectado | ✅ `session` |

## Quando algo falha

| CT | Situação | Esperado | Resultado |
|---|---|---|---|
| F01 | A internet cai ao salvar | "Sem conexão", com tudo o que foi digitado. Ao voltar, salva | ✅ `contexts` |
| F02 | A API está dormindo ou fora, e a sessão precisa renovar | A pessoa **não** é desconectada | ✅ `proxy` |
| F03 | A API volta | "Tentar de novo" abre a página pedida | 🔎 |
| F04 | O login demora mais de 4 segundos | A tela explica que o servidor estava em repouso | 🔎 |
| F05 | A Fia não está disponível | Mensagem simples, e o resto funciona | ✅ `fia` |

F02 e F03 eram defeitos. Foram encontrados por estes casos e corrigidos.

## Segurança

| CT | Situação | Esperado | Resultado |
|---|---|---|---|
| S01 | Um script tenta ler a sessão na página | Não encontra: o cookie é `HttpOnly` | ✅ `contexts` |
| S02 | Um link de login tenta levar a outro site | Vai para o painel | ✅ `contexts`, `address` |
| S03 | Um nome de cliente com código | Aparece como texto | ✅ `contexts` |
| S04 | Muitas tentativas de senha | Para na sexta, por visitante | ✅ `limits` |
| S05 | Um token antigo é usado de novo | Todas as sessões da pessoa terminam | ✅ `session` |
| S06 | Alguém tenta mudar o histórico | O banco recusa | ✅ `integrity` |
| S07 | Dependências com falha alta ou crítica | Nenhuma | ✅ CI |

## Acessibilidade, idioma e tamanho

| CT | Situação | Esperado | Resultado |
|---|---|---|---|
| A01 | Nove telas, no claro e no escuro, pelas regras WCAG 2.2 AA que dá para medir | Nenhum problema | ✅ `every-screen` |
| A02 | Só com o teclado | Abre, fecha com Esc e o foco volta | ✅ `contexts` |
| L01 | Nove telas em três idiomas, em 320 px | Nada passa da largura | ✅ `every-screen` |
| L02 | Primeira visita a uma tela | O passo a passo abre uma vez e volta pelo "?" | ✅ `tour-preferences` |
| L03 | Seis cores nos dois modos | Contraste suficiente | ✅ `palette` |

A01 encontrou dois defeitos, já corrigidos: contraste das etapas futuras da trilha e a lista de dados da ordem para leitores de tela.

## Antes de publicar

| CT | Situação | Esperado | Resultado |
|---|---|---|---|
| P01 | Consulta de conferência na base de produção, só leitura | Zero nas oito regras | 🔎 zero em todas |
| P02 | Migração sobre uma cópia dos dados de produção | Nenhuma linha perdida ou alterada | 🔎 dez tabelas iguais antes e depois |
| P03 | A versão 1 cria o banco, a 2 migra com o Prisma e entra com a senha antiga | Entra e vê as ordens | 🔎 no GitHub Actions |
| P04 | PostgreSQL 18, o mesmo da produção | Tudo passa | ✅ CI |
| P05 | O banco é igual ao schema depois da migração | Nenhuma diferença | ✅ CI |
| P06 | Comandos novos de build e início do Render | Compila, migra e responde | 🔎 no GitHub Actions |
| P07 | O site compila na Vercel | Página de entrada abre | 🔎 na prévia |
| P08 | Voltar para a versão 1 depois de migrar | A versão 1 funciona no banco novo | 🔎 seis fluxos da versão 1. Um deles, o da entrega, falhou na primeira tentativa por não achar um texto em 10 segundos e passou na segunda |
| P09 | Variáveis novas existem no Render e na Vercel | `WEB_PROXY_SECRET`, `API_URL` e `SITE_URL` | ⚠️ `API_URL` e `SITE_URL` criadas. Falta `WEB_PROXY_SECRET`: até lá, o limite de senha conta todos os visitantes juntos |

## Depois de publicar

Faça na ordem. Se D01 a D04 falharem, volte para a versão anterior ([setup](setup.md#voltar-atrás)).

| CT | Conferir | Esperado | Resultado |
|---|---|---|---|
| D01 | `/api/v1/health` da API | `status: ok` | 🔎 24/12/2026 |
| D02 | Banco | Duas migrações aplicadas e as mesmas contagens de antes | 🔎 duas migrações e as seis contagens iguais |
| D03 | `/login` do site, e entrar com um usuário | Abre o painel | ⏳ a página abre. Falta entrar com um usuário |
| D04 | `/dashboard` sem sessão | Vai para o login | 🔎 |
| D05 | Link do mapa que já existia | Abre, com o desenho do mapa | ✅ `public-map`. O OpenStreetMap recusava o desenho do mapa, e isso foi corrigido no PR #25 |
| D06 | Link de orçamento | Abre depois de `pnpm db:seed`. O atual já venceu | 🔎 os dois links da demonstração valem até 31/12/2026 |
| D07 | Seis senhas erradas | Aviso na sexta, só para aquele visitante | ⏳ depende de `WEB_PROXY_SECRET` |
| D08 | Deixar 20 minutos parado e abrir de novo | Demora, mas continua conectado | ⏳ |
| D09 | Erros no Render e na Vercel, na primeira hora e no dia seguinte | Nenhum novo | ⏳ nenhum na primeira hora. Falta o dia seguinte |
| D10 | Celular de verdade, Android e iPhone | Menu, passo a passo e WhatsApp | ⏳ |

## O que não foi testado

- ⚠️ **Celular de verdade.** O navegador imita um Pixel 7 e uma tela de 320 px. Falta D10.
- ⚠️ **Fia com a API da Anthropic.** Os testes simulam o modelo. O padrão é o modo `local`, que não usa chave.
- ⚠️ **Leitor de tela com uma pessoa.** A medição automática não substitui o uso.
- ⚠️ **Muitos acessos juntos.** Não houve teste de carga.
