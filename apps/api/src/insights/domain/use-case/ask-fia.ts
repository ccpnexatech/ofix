import type {
  ChatMessage,
  DashboardInsightsBody,
  DashboardInsightsResult,
  Locale,
} from '@ofix/shared'
import type { Clock } from '../../../shared/domain/clock.js'
import { numbersScope, type Person } from '../../../shared/domain/person.js'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { Mind, Numbers, Tell, Toolbox } from '../fia.js'
import type { NotesRepository } from '../repository/numbers.repository.js'

/** Only the end of the conversation is sent. */
export const WINDOW = 10
const PER_MINUTE = 10
const MINUTE_MS = 60_000
const REMEMBER_MS = 15 * MINUTE_MS

/** The same numbers the dashboard shows, whoever calculates them. */
export interface NumbersSource {
  read(person: Person, query: DashboardInsightsBody): Promise<Numbers>
}

export class AskFia {
  private readonly calls = new Map<string, number[]>()
  private readonly explained = new Map<string, { at: number; insights: string[] }>()

  constructor(
    private readonly mind: Mind,
    private readonly notes: NotesRepository,
    private readonly numbers: NumbersSource,
    private readonly clock: Clock,
  ) {}

  /** Called before the answer starts to stream, while a refusal can still have its own status. */
  admit(person: Person): void {
    if (!this.mind.available()) throw new Refusal('ASSISTANT_UNAVAILABLE')
    const now = this.clock.now().getTime()
    const recent = (this.calls.get(person.id) ?? []).filter((at) => now - at < MINUTE_MS)
    if (recent.length >= PER_MINUTE) throw new Refusal('TOO_MANY_REQUESTS')
    this.calls.set(person.id, [...recent, now])
  }

  async chat(messages: ChatMessage[], person: Person, locale: Locale, tell: Tell): Promise<void> {
    const question = { messages: messages.slice(-WINDOW), person, locale }
    await this.mind.answer(question, this.toolbox(person), tell)
  }

  /** The same question within 15 minutes gives the same answer, at no cost. */
  async explain(
    query: DashboardInsightsBody,
    person: Person,
    locale: Locale,
  ): Promise<DashboardInsightsResult> {
    this.admit(person)
    const numbers = await this.numbers.read(person, query)
    const now = this.clock.now().getTime()
    const key = JSON.stringify([
      person.companyId,
      numbersScope(person, query.branchId),
      query,
      locale,
    ])
    const known = this.explained.get(key)
    if (known && now - known.at < REMEMBER_MS) return present(known, true)
    const insights = await this.mind.explain(numbers, locale)
    if (!insights) throw new Refusal('ASSISTANT_UNAVAILABLE')
    this.forget(now)
    const fresh = { at: now, insights }
    this.explained.set(key, fresh)
    return present(fresh, false)
  }

  private forget(now: number): void {
    for (const [key, { at }] of this.explained) {
      if (now - at >= REMEMBER_MS) this.explained.delete(key)
    }
  }

  private toolbox(person: Person): Toolbox {
    const scope = numbersScope(person)
    return {
      order: (code) => this.notes.order(scope, code),
      orders: (filter) => this.notes.orders(scope, filter),
      overdue: () => this.notes.overdue(scope, this.clock.now()),
      customers: (name) => this.notes.customers(scope, name),
      numbers: async () => (await this.numbers.read(person, {})).summary,
    }
  }
}

const present = ({ at, insights }: { at: number; insights: string[] }, cached: boolean) => ({
  insights,
  generatedAt: new Date(at).toISOString(),
  cached,
})
