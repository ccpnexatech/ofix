import { expect, test } from '@playwright/test'
import { ADMIN, nextStep, openOrder, signIn } from './helpers'

test('repairs, delivers and takes the device back under warranty', async ({ page }) => {
  const order = await openOrder('APPROVED')
  await signIn(page, ADMIN)
  await page.goto(`/orders/${order.id}`)
  await page.getByRole('button', { name: 'Começar reparo' }).click()
  await page.getByRole('button', { name: 'Marcar como pronto' }).click()
  await page.getByRole('button', { name: 'Entregar aparelho' }).click()
  await expect(nextStep(page)).toHaveText('Aparelho entregue')
  await expect(page.getByText('Garantia até')).toBeVisible()

  await page.getByRole('button', { name: 'Voltou com defeito' }).click()
  await page.getByLabel('O que o cliente contou').fill('Desligou de novo')
  await page.getByRole('button', { name: 'Abrir retorno em garantia' }).click()
  await page.waitForURL((url) => !url.pathname.endsWith(order.id))
  await expect(page.getByText('Prioridade alta')).toBeVisible()
  await expect(page.getByRole('link', { name: order.code })).toBeVisible()
})
