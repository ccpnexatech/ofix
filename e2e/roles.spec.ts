import { expect, test } from '@playwright/test'
import { ADMIN, ATTENDANT, apiAs, openOrder, signIn, TECHNICIAN } from './helpers'

test('the technician sees the bench: no cancel, no team, and the API agrees', async ({ page }) => {
  const order = await openOrder('RECEIVED')
  await signIn(page, TECHNICIAN)
  await expect(page.getByRole('link', { name: 'Equipe' })).toHaveCount(0)
  await page.goto(`/orders/${order.id}`)
  await expect(page.getByRole('button', { name: 'Começar diagnóstico' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Cancelar OS' })).toHaveCount(0)
  const api = await apiAs(TECHNICIAN)
  const cancel = { action: 'CANCEL', payload: { reason: 'Uma tentativa pela API' } }
  expect(await api.refused(`orders/${order.id}/transitions`, cancel)).toBe(403)
  await page.goto('/settings/users')
  await expect(page.getByRole('heading', { name: 'Esta página não existe' })).toBeVisible()
})

test('who works at one branch does not see the others', async ({ page }) => {
  const order = await openOrder('RECEIVED')
  await signIn(page, ATTENDANT)
  await page.goto(`/orders?tab=all&q=${order.code}`)
  await expect(page.getByText('Nenhuma ordem encontrada')).toBeVisible()
  await expect(page.getByLabel('Escolher filial')).toHaveCount(0)
  await page.goto(`/orders/${order.id}`)
  await expect(page.getByRole('heading', { name: 'Esta página não existe' })).toBeVisible()
})

test('nobody enters without signing in, and the session comes back to the same page', async ({
  page,
}) => {
  await page.goto('/customers?q=dell')
  await expect(page).toHaveURL('/login?next=%2Fcustomers%3Fq%3Ddell')
  await page.getByLabel('E-mail').fill(ADMIN)
  await page.getByLabel('Senha').fill('senha-errada')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByText('E-mail ou senha não conferem.')).toBeVisible()
  await page.getByLabel('Senha').fill('ofix-demo-123')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.waitForURL('/customers?q=dell')

  await page.getByRole('button', { name: 'Conta e preferências' }).click()
  await page.getByRole('button', { name: 'Sair da conta' }).click()
  await page.waitForURL('/login')
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/login/)
})

test('changes the team, and gives a way back', async ({ page }) => {
  await signIn(page, ADMIN)
  await page.goto('/settings/users')
  const email = `ana.${Date.now()}@tecnorte.dev`
  await page.getByRole('button', { name: 'Nova pessoa' }).click()
  await page.getByLabel('Nome').fill('Ana Teste')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha inicial').fill('senha-inicial-1')
  await page.getByText('Técnico', { exact: true }).click()
  await page.getByRole('button', { name: 'Dar acesso' }).click()
  await expect(page.getByText('Acesso criado.')).toBeVisible()
  await page.getByRole('button', { name: 'Tirar acesso Ana Teste' }).first().click()
  await expect(page.getByText('Ana Teste ficou sem acesso.')).toBeVisible()
  await page.getByRole('button', { name: 'Desfazer' }).click()
  await expect(page.getByRole('button', { name: 'Devolver acesso Ana Teste' })).toHaveCount(0)
})
