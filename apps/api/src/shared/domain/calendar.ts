/** Months as the shop sees them. A delivery at 22:00 on the 31st belongs to that month, not to UTC. */
export class Calendar {
  private readonly parts: Intl.DateTimeFormat

  constructor(timeZone: string) {
    this.parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    })
  }

  private read(date: Date): Record<string, number> {
    return Object.fromEntries(
      this.parts.formatToParts(date).map(({ type, value }) => [type, Number(value)]),
    )
  }

  yearOf(date: Date): number {
    return this.read(date).year as number
  }

  /** "2026-06" */
  monthOf(date: Date): string {
    const { year, month } = this.read(date)
    return `${year}-${String(month).padStart(2, '0')}`
  }

  /** The instant the month starts in the shop, some months back from the date. */
  startOfMonth(date: Date, monthsBack = 0): Date {
    const { year, month } = this.read(date) as { year: number; month: number }
    const asUtc = Date.UTC(year, month - 1 - monthsBack, 1)
    const seen = this.read(new Date(asUtc)) as Record<
      'year' | 'month' | 'day' | 'hour' | 'minute' | 'second',
      number
    >
    const shown = Date.UTC(seen.year, seen.month - 1, seen.day, seen.hour, seen.minute, seen.second)
    return new Date(asUtc - (shown - asUtc))
  }
}
