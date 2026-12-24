import { expect, it } from 'vitest'
import { whatsappLink } from './whatsapp'

it('adds the country only when it is missing, and protects the message', () => {
  expect(whatsappLink('(85) 98811-0001', 'Olá & até')).toBe(
    'https://wa.me/5585988110001?text=Ol%C3%A1%20%26%20at%C3%A9',
  )
  expect(whatsappLink('+55 85 98811-0001', '')).toContain('wa.me/5585988110001')
})
