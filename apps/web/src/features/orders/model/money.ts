/** Reads what a person types: "1.234,56", "1234.56" and "80" become cents. Null when it is not a value. */
export function readMoney(typed: string): number | null {
  const clean = typed.replaceAll(/[^\d.,]/g, '')
  if (!clean) return null
  const mark = Math.max(clean.lastIndexOf(','), clean.lastIndexOf('.'))
  const digits = mark >= 0 ? clean.length - mark - 1 : 0
  // A mark followed by three digits separates thousands: "1.200" is one thousand and two hundred.
  const hasCents = mark >= 0 && digits <= 2
  const whole = (hasCents ? clean.slice(0, mark) : clean).replaceAll(/\D/g, '')
  const cents = hasCents ? clean.slice(mark + 1).padEnd(2, '0') : '00'
  return Number(`${whole || 0}${cents}`)
}

/** How it goes back to the field, without the symbol. */
export const writeMoney = (cents: number, locale: string) =>
  new Intl.NumberFormat(locale, { minimumFractionDigits: 2 }).format(cents / 100)
