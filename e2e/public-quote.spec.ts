import { expect, test } from '@playwright/test'
import { ADMIN, apiAs, openOrder } from './helpers'

interface Event {
  toStatus: string | null
  actorType: string
}

test('the customer reads and approves on the phone, without an account', async ({ page }) => {
  const order = await openOrder('QUOTE_SENT')
  await page.goto(`/q/${order.quotes[0]?.publicToken}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Seu orçamento está pronto')
  await expect(page.getByText('A fonte queimou no pico de energia')).toBeVisible()
  await expect(page.getByRole('heading', { name: /300,00/ })).toBeVisible()

  await page.getByRole('button', { name: 'Aprovar' }).click()
  await page.getByRole('button', { name: 'Sim, pode consertar' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aprovado, obrigado')
  await expect(page.getByRole('button', { name: 'Recusar' })).toHaveCount(0)

  const api = await apiAs(ADMIN)
  const { status } = await api.get<{ status: string }>(`orders/${order.id}`)
  expect(status).toBe('APPROVED')
  const events = await api.get<Event[]>(`orders/${order.id}/events`)
  expect(events.at(-1)).toMatchObject({ toStatus: 'APPROVED', actorType: 'CUSTOMER' })
})

test('declining asks for a reason and keeps it', async ({ page }) => {
  const order = await openOrder('QUOTE_SENT')
  await page.goto(`/q/${order.quotes[0]?.publicToken}`)
  await page.getByRole('button', { name: 'Recusar' }).click()
  await page.getByRole('button', { name: 'Enviar resposta' }).click()
  await expect(page.getByText('Conte o motivo com pelo menos 5 letras.')).toBeVisible()
  await page.getByLabel('Motivo').fill('Ficou caro para mim agora')
  await page.getByRole('button', { name: 'Enviar resposta' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Recebemos sua resposta')
  await expect(page.getByText('Seu motivo: Ficou caro para mim agora')).toBeVisible()
})

test('a wrong link says so, and shows nothing of the system', async ({ page }) => {
  await page.goto('/q/00000000-0000-4000-8000-000000000000')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Não encontramos este orçamento')
  await expect(page.getByRole('navigation')).toHaveCount(0)
})
