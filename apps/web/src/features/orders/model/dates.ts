const two = (value: number) => String(value).padStart(2, '0')

/** The day in the timezone of the person, as a date field wants it. */
export function toDateInput(instant: string | Date): string {
  const date = new Date(instant)
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}

/** "Until Friday" ends when Friday ends, so the order is only late on Saturday. */
export const endOfDay = (day: string): Date => new Date(`${day}T23:59:00`)
