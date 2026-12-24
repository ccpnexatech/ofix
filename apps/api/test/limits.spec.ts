import { expect, it } from 'vitest'
import { api, apiPath } from './support/api.js'
import { createTestApp, WEB_SECRET } from './support/app.js'

it('counts sign in attempts by visitor, trusting the address only from the website', async () => {
  const app = await createTestApp({ throttle: true })
  const attempt = (ip: string, secret: string) =>
    api(app)
      .post(apiPath('/auth/login'))
      .set({ 'x-ofix-client-ip': ip, 'x-ofix-web': secret })
      .send({ email: 'a@example.com', password: 'wrong-password' })
  for (let index = 0; index < 5; index++) await attempt('10.0.0.1', WEB_SECRET)
  expect((await attempt('10.0.0.1', WEB_SECRET)).status).toBe(429)
  expect((await attempt('10.0.0.2', WEB_SECRET)).status).toBe(401)
  // Without the secret the told address is ignored: changing it does not help.
  for (let index = 0; index < 5; index++) await attempt(`10.1.0.${index}`, 'x')
  expect((await attempt('10.1.0.99', 'x')).status).toBe(429)
  await app.close()
})
