import { defineConfig, devices } from '@playwright/test'

/** The real API and the real website, as in production (spec 008). */
const executablePath = process.env.CHROMIUM_PATH
const DATABASE_URL = process.env.DATABASE_URL ?? 'postgresql://ofix:ofix@localhost:5432/ofix'
/** Only for tests. The real values are in the environment of each service. */
const JWT_SECRET = 'only-for-tests-with-at-least-32-characters'
const WEB_PROXY_SECRET = 'only-for-tests-another-with-32-characters'

const phone = ['**/public-*.spec.ts', '**/tour-*.spec.ts', '**/contexts.spec.ts']

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  // One database for everyone, so one flow at a time.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:3000',
    locale: 'pt-BR',
    timezoneId: 'America/Fortaleza',
    permissions: ['clipboard-read', 'clipboard-write'],
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: { args: ['--no-sandbox'], ...(executablePath ? { executablePath } : {}) },
  },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'], testIgnore: '**/shots.spec.ts' },
    { name: 'phone', use: devices['Pixel 7'], testMatch: phone },
    { name: 'shots', use: devices['Desktop Chrome'], testMatch: '**/shots.spec.ts' },
  ],
  webServer: [
    {
      command: 'pnpm --filter @ofix/api start',
      url: 'http://localhost:3001/api/v1/health',
      reuseExistingServer: !process.env.CI,
      env: { DATABASE_URL, JWT_SECRET, WEB_PROXY_SECRET, THROTTLE_DISABLED: 'true' },
    },
    {
      command: 'pnpm --filter @ofix/web start',
      url: 'http://localhost:3000/login',
      reuseExistingServer: !process.env.CI,
      env: {
        ...{ API_URL: 'http://localhost:3001/api/v1', WEB_PROXY_SECRET },
        SITE_URL: 'http://localhost:3000',
      },
    },
  ],
})
