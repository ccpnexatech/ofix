import { expect, test } from '@playwright/test'
import { ADMIN, apiAs } from './helpers'

test('the public map opens without an account', async ({ page }) => {
  const api = await apiAs(ADMIN)
  const { publicMapToken } = await api.get<{ publicMapToken: string }>('branches/map-token')
  await page.goto(`/m/${publicMapToken}`)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('endereços')
  await expect(page.locator('.map-pin')).toHaveCount(2)
  await expect(page.getByRole('heading', { name: 'Filial Aldeota' })).toBeVisible()
})

test('the map tells OpenStreetMap the site and never the secret link', async ({ page }) => {
  const api = await apiAs(ADMIN)
  const { publicMapToken } = await api.get<{ publicMapToken: string }>('branches/map-token')
  const tile = page.waitForRequest(/tile\.openstreetmap\.org/)
  await page.goto(`/m/${publicMapToken}`)
  const referer = await (await tile).headerValue('referer')
  expect(referer).toBe(`${new URL(page.url()).origin}/`)
})
