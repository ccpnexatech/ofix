import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { completeTourBodySchema } from '@ofix/shared'
import { expect, it } from 'vitest'
import portuguese from '@/design/locales/pt-BR.json'
import { createText } from '@/design/text'
import { PLANS, toursOf } from './tours'

const { t } = createText('pt-BR', portuguese)
const code = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.tsx'))
  .map((file) => readFileSync(join('src', file), 'utf8'))
  .join('\n')

it.each(PLANS)('$id: every step has words and an element on the screen', ({ id, steps }) => {
  expect(completeTourBodySchema.safeParse({ tourId: id }).success).toBe(true)
  for (const step of steps) {
    expect(t.has(`tour.${id}.${step}`), `title of ${step}`).toBe(true)
    expect(t.has(`tour.${id}.${step}.text`), `text of ${step}`).toBe(true)
    expect(code, step).toMatch(new RegExp(`['"]${step}['"]`))
  }
})

it('shows the tour of the team only to who opens the screen', () => {
  const ids = (role: 'ADMIN' | 'TECHNICIAN') =>
    toursOf(role, createText('pt-BR', portuguese)).map(({ id }) => id)
  expect(ids('ADMIN')).toContain('settings-users')
  expect(ids('TECHNICIAN')).not.toContain('settings-users')
})
