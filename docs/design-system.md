# Design system

O OFIX usa a base visual do [nexa-skills](https://github.com/ccpnexatech/nexa-skills), a mesma dos outros sistemas do autor, com uma marca própria: **a trilha do aparelho**.

## Três palavras

| Palavra | Na tela |
|---|---|
| **Claro** | Cada tela diz primeiro o que a pessoa precisa saber. O título é a leitura ("4 aparelhos passaram do prazo"), e não o nome da tela |
| **Calmo** | Uma cor principal, muito espaço, nada pisca. O laranja aparece só onde alguém precisa agir |
| **Ágil** | O próximo passo é um botão. O que é raro fica em "Mais opções" |

## Regras que valem em toda tela

1. **Um protagonista.** Um bloco colorido por tela, com uma frase e no máximo um botão laranja.
2. **A cor nunca fala sozinha.** Bom, ruim e esperando têm ícone e palavra.
3. **Desfazer antes de perguntar.** O que tem volta mostra "Desfazer". Só o que não tem volta abre uma confirmação.
4. **O erro fica onde aconteceu**, com o que foi digitado guardado e o cursor no primeiro campo com problema.
5. **O celular é outro desenho.** O menu desce para perto do dedo, tabelas viram cartões e os alvos têm 44 px ou mais.
6. **O endereço guarda a tela.** Abas, busca, filtros e filial ficam na URL.

## A trilha

Cinco etapas: chegada, diagnóstico, orçamento, reparo e entrega. É a mesma linha em três lugares: pequena na lista, grande na ordem e no link do cliente. Assim a equipe e o cliente falam do mesmo ponto.

| Situação | Etapas prontas | Onde está |
|---|---|---|
| Recebido | 0 | chegada |
| Em diagnóstico | 1 | diagnóstico |
| Esperando o cliente, recusado | 2 | orçamento |
| Aprovado, em reparo | 3 | reparo |
| Pronto | 4 | entrega |
| Entregue | 5 | fim |

O modelo está em [`trail.ts`](../apps/web/src/shared/orders/trail.ts) e o desenho em [`trail-line.tsx`](../apps/web/src/shared/orders/trail-line.tsx).

## Cor

As cores nascem de **uma** cor principal, pela proporção áurea, em [`palette.js`](../apps/web/src/design/palette.js). O padrão é o índigo. A pessoa troca entre seis, no claro e no escuro.

| Nome no código | Uso |
|---|---|
| `page`, `surface`, `soft` | fundo, bloco sobre o fundo, área agrupada |
| `ink`, `muted` | texto principal e secundário |
| `line`, `edge` | divisão leve e borda de campo |
| `action`, `quiet` | ação principal e dado em destaque, dado de apoio |
| `accent` | onde alguém precisa agir |
| `hero`, `hero-soft` | o bloco do protagonista |
| `danger` | o que deu errado ou não tem volta |

O Tailwind só conhece esses nomes. Uma cor solta não compila ou é pega pelo teste.

## Texto

- Plus Jakarta Sans nos títulos e Inter no resto, servidas pelo próprio site.
- Frases curtas, com as palavras da assistência: "Voltou com defeito", e não "Reabrir em garantia".
- Tudo em `src/design/locales`, nos três idiomas. Um teste falha se faltar uma frase ou um espaço a preencher.
- Dinheiro em centavos inteiros, escrito no formato do idioma. O campo aceita "120,50", "1.200" e "80".

## Movimento

Só `transform` e `opacity`, em 120, 180 ou 240 ms. Quem pede menos movimento no aparelho não vê animação.

## Peças

Em [`src/shared/ui`](../apps/web/src/shared/ui): botão, campo, escolha, janela central e lateral, aviso com desfazer, etiqueta de situação, abas, busca, paginação, menu e preferências. Antes de criar outra, veja se duas delas resolvem juntas.

O **passo a passo** está em [`src/shared/tour`](../apps/web/src/shared/tour), e os passos de cada tela em [`src/tours/tours.ts`](../apps/web/src/tours/tours.ts). Para criar um, siga a skill [`guided-tour`](https://github.com/ccpnexatech/nexa-skills/tree/main/skills/guided-tour).

## O que os testes garantem

[`palette.test.ts`](../apps/web/src/palette.test.ts), [`text.test.ts`](../apps/web/src/shared/text/text.test.ts) e [`tours.test.ts`](../apps/web/src/tours/tours.test.ts):

- contraste de 4,5 para texto e de 3 para formas, nas seis cores, no claro e no escuro
- nenhuma cor, frase ou animação fora das regras
- as mesmas frases nos três idiomas
- todo passo do tour tem palavras e aponta para algo que existe
