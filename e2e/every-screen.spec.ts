import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'
import { ADMIN, openOrder, signIn } from './helpers'

const LANGUAGES = ['pt-BR', 'en', 'es'] as const
const prefer = (page: Page, name: string, value: string) =>
  page.context().addCookies([{ name, value, url: 'http://localhost:3000' }])

async function screens(): Promise<string[]> {
  const order = await openOrder('QUOTE_SENT')
  return [
    ...['/dashboard', '/orders?tab=all', '/orders/new', '/customers', '/branches/map'],
    ...['/settings/users', `/orders/${order.id}`, `/q/${order.quotes[0]?.publicToken}`, '/nada'],
  ]
}

for (const mode of ['light', 'dark']) {
  test(`CT-A01 no accessibility problem in any screen, ${mode}`, async ({ page }) => {
    test.setTimeout(120_000)
    const paths = await screens()
    await signIn(page, ADMIN)
    await prefer(page, 'mode', mode)
    for (const path of paths) {
      await page.goto(path)
      await page.getByRole('heading', { level: 1 }).waitFor({ state: 'attached' })
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        // Drawn by the map library, and its content is in the list below the map.
        .exclude('.leaflet-container')
        .analyze()
      const found = violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
      expect(found, path).toEqual([])
    }
  })
}

for (const locale of LANGUAGES) {
  test(`CT-L01 fits a narrow phone, without errors, in ${locale}`, async ({ page }) => {
    test.setTimeout(120_000)
    const paths = await screens()
    const problems: string[] = []
    page.on('pageerror', ({ message }) => problems.push(message))
    await signIn(page, ADMIN)
    await prefer(page, 'locale', locale)
    await page.setViewportSize({ width: 320, height: 640 })
    for (const path of paths) {
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect(extra, `${path} is wider than the phone`).toBeLessThanOrEqual(0)
    }
    expect(problems).toEqual([])
  })
}
