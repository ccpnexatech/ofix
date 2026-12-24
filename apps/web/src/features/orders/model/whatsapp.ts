/** Brazilian numbers are typed without the country. "(85) 98811-0001" becomes 5585988110001. */
export function whatsappLink(phone: string, message: string): string {
  const digits = phone.replaceAll(/\D/g, '')
  const number = digits.length <= 11 ? `55${digits}` : digits
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
