import { expect, test } from '@playwright/test'
import { ADMIN, apiAs, PASSWORD, signIn } from './helpers'

test('the step by step opens once, by itself, and again when asked', async ({ page }) => {
  // Someone new, who has never seen it.
  const email = `nova.${Date.now()}@tecnorte.dev`
  const api = await apiAs(ADMIN)
  await api.post('users', { name: 'Pessoa Nova', email, password: PASSWORD, role: 'ADMIN' })
  await page.goto('/login')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(PASSWORD)
  await page.getByRole('button', { name: 'Entrar' }).click()

  const tour = page.getByRole('dialog', { name: 'Comece por aqui' })
  await expect(tour).toBeVisible()
  await expect(tour.getByRole('button', { name: 'Continuar' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('dialog', { name: 'Como a assistência vai' })).toBeVisible()
  await page.getByRole('button', { name: 'Voltar' }).click()
  await expect(tour).toBeVisible()
  const saved = page.waitForResponse(
    (response) => response.request().method() === 'POST' && response.ok(),
  )
  for (;;) {
    const last = page.getByRole('button', { name: 'Entendi' })
    if (await last.isVisible()) {
      await last.click()
      break
    }
    await page.getByRole('button', { name: 'Continuar' }).click()
  }
  await saved

  await page.reload()
  await page.waitForTimeout(1500)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button', { name: 'Mostrar o passo a passo desta tela' }).click()
  await expect(tour).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('language, color and appearance stay after a reload', async ({ page }) => {
  await signIn(page, ADMIN)
  const open = () => page.locator('[popovertarget=preferences]').click()
  await open()
  await page.getByRole('button', { name: 'Escura' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark')
  if (!(await page.locator('#preferences').isVisible())) await open()
  await page.getByRole('button', { name: 'Violeta' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-color', 'violet')
  if (!(await page.locator('#preferences').isVisible())) await open()
  await page.getByRole('button', { name: 'English' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hello, Ana')
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark')
})
