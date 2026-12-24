import { OrderStatus } from '@ofix/shared'
import type { Mind, Numbers, Question, Tell, Toolbox } from '../../domain/fia.js'
import type { CustomerNote, OrderNote } from '../../domain/repository/numbers.repository.js'

const STATUS: Record<OrderStatus, string> = {
  RECEIVED: 'Recebida',
  IN_DIAGNOSIS: 'Em diagnóstico',
  QUOTE_SENT: 'Orçamento enviado',
  APPROVED: 'Aprovada',
  REJECTED: 'Recusada',
  IN_REPAIR: 'Em reparo',
  READY: 'Pronta',
  DELIVERED: 'Entregue',
  CANCELED: 'Cancelada',
}

const ASKED_STATUS: [RegExp, OrderStatus][] = [
  [/recebid/, OrderStatus.RECEIVED],
  [/diagnostic/, OrderStatus.IN_DIAGNOSIS],
  [/orcamento enviado|esperando (o )?cliente|aguardando (o )?cliente/, OrderStatus.QUOTE_SENT],
  [/aprovad/, OrderStatus.APPROVED],
  [/recusad|rejeitad/, OrderStatus.REJECTED],
  [/em reparo|consert/, OrderStatus.IN_REPAIR],
  [/prontas?\b/, OrderStatus.READY],
  [/entregue/, OrderStatus.DELIVERED],
  [/cancelad/, OrderStatus.CANCELED],
]

const COMMON = new Set(
  'como para por com sem aos meu minha seu sua que qual quais uma dos das nos nas esta estao foi ser ter tem voce onde quando posso pode consigo faco fazer funciona'.split(
    ' ',
  ),
)

const HELP = `Não encontrei isso na documentação. Posso ajudar com:
- **Dados da oficina:** "quais OS estão atrasadas?", "OS-2026-0042", "cliente Maria"
- **Uso do OFIX:** "como funciona a garantia?", "como aprovo um orçamento no balcão?"`

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')

const wordsOf = (text: string) =>
  plain(text)
    .split(/[^a-z0-9-]+/)
    .filter((word) => word.length > 2 && !COMMON.has(word))

const money = (cents: number) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

interface Section {
  title: string
  body: string
  words: Set<string>
}

/** Splits the guide by its titles, so an answer is a whole part of it. */
/** A chat has no room for a table: "| Total | 3 |" becomes "- **Total**: 3". */
function rowAsLine(_row: string, content: string): string {
  const [name, ...values] = content
    .split('|')
    .map((cell) => cell.trim())
    .filter(Boolean)
  return name ? `- **${name}**: ${values.join(', ')}` : ''
}

function readSections(guide: string): Section[] {
  return guide.split(/^(?=#{2,3} )/m).flatMap((part) => {
    const [first = '', ...rest] = part.split('\n')
    const body = rest
      .join('\n')
      .replace(/!\[[^\]]*\]\([^)]*\)|<!--[\s\S]*?-->/g, '')
      .replace(/^\|.*\n\|[-| :]+\|\n/gm, '')
      .replace(/^\|(.*)\|$/gm, rowAsLine)
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
    if (!first.startsWith('##') || !body) return []
    const title = first.replace(/^#+ /, '')
    return [{ title, body, words: new Set(wordsOf(`${title} ${body}`)) }]
  })
}

/**
 * ADR-012: no cost and no invention. It quotes the guide or the data of the shop, and says so when it
 * finds neither. It answers in Portuguese, the language of the guide it quotes.
 */
export class LocalMind implements Mind {
  private readonly sections: Section[]

  constructor(guide: string) {
    // Only the guide written for the team. The rules that follow it are for who develops.
    this.sections = readSections(guide.split('<!-- fonte: docs/business-rules.md -->')[0] ?? '')
  }

  available(): boolean {
    return true
  }

  async answer({ messages }: Question, tools: Toolbox, tell: Tell): Promise<void> {
    const question = messages.at(-1)?.content ?? ''
    const lookup = this.lookup(question)
    if (lookup) tell({ type: 'tool', name: lookup.name })
    const text = lookup ? await lookup.run(tools) : (this.quote(question) ?? HELP)
    for (const delta of text.match(/[\s\S]{1,32}/g) ?? []) tell({ type: 'text', delta })
    tell({ type: 'done' })
  }

  async explain({ summary, byStatus }: Numbers): Promise<string[]> {
    const { openOrders, overdueOrders, quoteApprovalRate: rate, deliveredCount } = summary
    const busiest = byStatus
      .filter(({ status }) => status !== OrderStatus.DELIVERED && status !== OrderStatus.CANCELED)
      .toSorted((one, other) => other.count - one.count)[0]
    return [
      overdueOrders > 0
        ? `${overdueOrders} de ${openOrders} OS abertas passaram do prazo. Comece o dia por elas e avise os clientes.`
        : `Nenhuma das ${openOrders} OS abertas está atrasada. Os prazos prometidos estão em dia.`,
      ...(rate === null ? [] : [approval(Math.round(rate * 100))]),
      deliveredCount > 0
        ? `O mês soma ${money(summary.revenueCents)} em ${deliveredCount} entrega(s), com média de ${money(summary.avgTicketCents)}. A receita só conta na entrega: entregue as que já estão prontas.`
        : 'Ainda não houve entrega neste mês. A receita só conta na entrega: veja quais OS já estão prontas.',
      ...(busiest?.count
        ? [
            `A etapa com mais OS é "${STATUS[busiest.status]}", com ${busiest.count}. Veja o que está segurando a fila.`,
          ]
        : []),
      'Troque a filial no topo do painel para comparar as unidades.',
    ].slice(0, 5)
  }

  private lookup(question: string) {
    const asked = plain(question)
    const code = /\bos-[a-z0-9]+-[a-z0-9]+\b/.exec(asked)?.[0]
    if (code) {
      return { name: 'get_order_by_code', run: async (t: Toolbox) => describe(await t.order(code)) }
    }
    if (/atrasad|vencid|fora do prazo/.test(asked)) {
      return {
        name: 'get_overdue_orders',
        run: async (t: Toolbox) =>
          list(await t.overdue(), 'fora do prazo', 'Boa notícia: **nenhuma OS está atrasada**.'),
      }
    }
    const customer = /\bcliente\s+(\p{Lu}.{1,39}?)[?.!]*$/u.exec(question.trim())?.[1]
    if (customer) {
      return {
        name: 'search_customer',
        run: async (t: Toolbox) => people(await t.customers(customer)),
      }
    }
    if (/resumo|numeros|receita|faturamento|ticket|desempenho/.test(asked)) {
      return {
        name: 'get_dashboard_summary',
        run: async (t: Toolbox) => {
          const n = await t.numbers()
          return `Neste mês:\n- **OS abertas:** ${n.openOrders}, com ${n.overdueOrders} fora do prazo\n- **Receita:** ${money(n.revenueCents)} em ${n.deliveredCount} entrega(s)\n\nOs detalhes estão no **Painel**.`
        },
      }
    }
    const status = ASKED_STATUS.find(([pattern]) => pattern.test(asked))?.[1]
    if (status && /\bos\b|ordens|quais|quantas|lista/.test(asked)) {
      return {
        name: 'search_orders',
        run: async (t: Toolbox) =>
          list(
            await t.orders({ status }),
            `em "${STATUS[status]}"`,
            'Não há OS nessa etapa agora.',
          ),
      }
    }
    return null
  }

  /** The part of the guide with more words in common. A word in the title counts more. */
  private quote(question: string): string | null {
    const asked = new Set(wordsOf(question))
    const scored = this.sections.map((section) => {
      const inTitle = wordsOf(section.title).filter((word) => asked.has(word)).length
      const inBody = [...asked].filter((word) => section.words.has(word)).length
      return { section, score: inBody + 2 * inTitle }
    })
    const best = scored.toSorted((one, other) => other.score - one.score)[0]
    if (!best || best.score < 2) return null
    const { title, body } = best.section
    const text =
      body.length > 900 ? `${body.slice(0, body.lastIndexOf('\n', 900)).trimEnd()}\n…` : body
    return `**${title}** (do guia de uso)\n\n${text}`
  }
}

const approval = (rate: number) =>
  rate < 70
    ? `Só ${rate}% dos orçamentos respondidos foram aprovados. Reveja os valores e o tempo até enviar.`
    : `${rate}% dos orçamentos respondidos foram aprovados. O jeito de orçar está funcionando.`

function line(order: OrderNote): string {
  const technician = order.technician ? `com ${order.technician}` : 'sem técnico'
  const promised = order.promisedAt
    ? `, prazo ${order.promisedAt.toLocaleDateString('pt-BR', { timeZone: 'America/Fortaleza' })}`
    : ''
  return `- **${order.code}**: ${STATUS[order.status]}. ${order.customer}, ${order.equipment}. ${order.branch}, ${technician}${promised}`
}

const describe = (order: OrderNote | null) =>
  order
    ? `A **${order.code}** está em **${STATUS[order.status]}**.\n${line(order)}`
    : 'Não encontrei essa OS entre as que você pode ver. Confira o código em **Ordens**.'

const list = (orders: OrderNote[], what: string, none: string) =>
  orders.length === 0 ? none : [`**${orders.length} OS ${what}:**`, ...orders.map(line)].join('\n')

function people(customers: CustomerNote[]): string {
  if (customers.length === 0) return 'Não encontrei esse cliente. Procure em **Clientes**.'
  return customers
    .map(({ name, phone, orders }) => {
      const last = orders.map(({ code, status }) => `${code} (${STATUS[status]})`).join(', ')
      return `**${name}**, ${phone}\nÚltimas OS: ${last || 'nenhuma'}`
    })
    .join('\n\n')
}
