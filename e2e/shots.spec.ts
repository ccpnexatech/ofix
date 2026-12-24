import { mkdirSync } from 'node:fs'
import { devices, type Page, test } from '@playwright/test'
import { ADMIN, apiAs, openOrder, signIn } from './helpers'

/** `pnpm shots` draws the pictures of docs/user-guide.md. Start from a new seed: `tsx scripts/reset-db.ts`. */
const OUT = 'docs/assets/guide'
const SETTLE_MS = 900

async function shoot(page: Page, name: string, path?: string): Promise<void> {
  if (path) await page.goto(path)
  await page.waitForTimeout(SETTLE_MS)
  await page.screenshot({ path: `${OUT}/${name}.png` })
}

const firstOrder = async (status: string) => {
  const api = await apiAs(ADMIN)
  const { data } = await api.get<{ data: { id: string }[] }>(`orders?status=${status}&perPage=1`)
  return `/orders/${data[0]?.id}`
}

test.beforeAll(() => mkdirSync(OUT, { recursive: true }))

test.describe('on the computer', () => {
  test.use({ viewport: { width: 1280, height: 860 } })

  test('draws the screens of the team', async ({ page }) => {
    test.setTimeout(180_000)
    await shoot(page, 'entrar', '/login')
    await signIn(page, ADMIN)
    await shoot(page, 'painel')
    await page.getByRole('button', { name: 'Mostrar o passo a passo desta tela' }).click()
    await shoot(page, 'passo-a-passo')
    await page.keyboard.press('Escape')
    await shoot(page, 'ordens', '/orders')
    await shoot(page, 'nova-os', '/orders/new')
    await shoot(page, 'os-diagnostico', await firstOrder('IN_DIAGNOSIS'))
    await page.goto(await firstOrder('REJECTED'))
    await page.getByRole('button', { name: 'Fazer nova versão' }).click()
    await page.getByRole('button', { name: 'Enviar ao cliente' }).scrollIntoViewIfNeeded()
    await shoot(page, 'orcamento')
    await shoot(page, 'os-link', await firstOrder('QUOTE_SENT'))
    await shoot(page, 'os-entregue', await firstOrder('DELIVERED'))
    await page.goto('/customers')
    await page.getByRole('link', { name: 'Antônio Ferreira' }).click()
    await page.waitForURL('**/customers/*')
    await shoot(page, 'cliente')
    await page.goto('/settings/users')
    await page.getByRole('button', { name: 'Nova pessoa' }).click()
    await shoot(page, 'equipe')
    await page.goto('/dashboard')
    await page.getByRole('button', { name: 'Fia', exact: true }).click()
    await page.getByRole('button', { name: 'Quais ordens estão atrasadas?' }).click()
    await page.waitForTimeout(1500)
    await shoot(page, 'fia')
    await page.keyboard.press('Escape')
    await page.locator('[popovertarget=preferences]').click()
    await page.getByRole('button', { name: 'Escura' }).click()
    await page.waitForTimeout(500)
    await shoot(page, 'preferencias')
  })
})

test.describe('on the phone', () => {
  const { viewport, userAgent, isMobile, hasTouch } = devices['iPhone 13']
  test.use({ viewport, userAgent, isMobile, hasTouch, deviceScaleFactor: 2 })

  test('draws what the customer and the technician see', async ({ page }) => {
    const order = await openOrder('QUOTE_SENT')
    await shoot(page, 'cel-orcamento', `/q/${order.quotes[0]?.publicToken}`)
    await page.getByRole('button', { name: 'Aprovar' }).click()
    await page.getByRole('button', { name: 'Sim, pode consertar' }).click()
    await page.getByRole('heading', { name: 'Aprovado, obrigado' }).waitFor()
    await shoot(page, 'cel-aprovado')
    await signIn(page, 'tecnico@tecnorte.dev')
    await shoot(page, 'cel-painel')
    await shoot(page, 'cel-ordens', '/orders')
  })
})
