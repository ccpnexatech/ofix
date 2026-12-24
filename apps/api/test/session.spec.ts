import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { api, apiPath, asUser } from './support/api.js'
import { createTestApp } from './support/app.js'
import {
  createBranch,
  createTenant,
  createUser,
  DEFAULT_TEST_PASSWORD,
  testDb,
} from './support/factories.js'

describe('sessions (spec 003, ADR-016)', () => {
  let app: INestApplication
  beforeAll(async () => {
    app = await createTestApp()
  })
  afterAll(() => app.close())

  const login = (email: string, password = DEFAULT_TEST_PASSWORD, tenantSlug?: string) =>
    api(app).post(apiPath('/auth/login')).send({ email, password, tenantSlug })
  const renew = (refreshToken: string) =>
    api(app).post(apiPath('/auth/refresh')).send({ refreshToken })
  const someone = async () => createUser({ tenantId: (await createTenant()).id })

  it('opens a session and reads the profile with it', async () => {
    const tenant = await createTenant()
    const branch = await createBranch(tenant.id)
    const user = await createUser({ tenantId: tenant.id, branchId: branch.id })
    const { status, body } = await login(user.email.toUpperCase())
    expect(status).toBe(200)
    expect(JSON.stringify(body)).not.toContain('passwordHash')
    const me = await api(app)
      .get(apiPath('/auth/me'))
      .set('Authorization', `Bearer ${body.accessToken}`)
    expect(me.body).toMatchObject({ user: { id: user.id }, branch: { id: branch.id } })
  })

  it('answers the same for a wrong password and an unknown email', async () => {
    const wrong = await login((await someone()).email, 'wrong-password')
    const unknown = await login('nobody@example.com')
    expect(wrong.status).toBe(401)
    expect(unknown.body).toEqual(wrong.body)
  })

  it('refuses who left the team and who works in a closed company', async () => {
    const left = await createUser({ tenantId: (await createTenant()).id, isActive: false })
    const closed = await createUser({ tenantId: (await createTenant({ isActive: false })).id })
    expect((await login(left.email)).status).toBe(401)
    expect((await login(closed.email)).status).toBe(401)
  })

  it('asks for the company when the email is in two of them', async () => {
    const [one, other] = [await createTenant(), await createTenant()]
    const email = `both-${one.slug}@example.com`
    await createUser({ tenantId: one.id, email })
    const user = await createUser({ tenantId: other.id, email })
    expect((await login(email)).body.error.code).toBe('COMPANY_REQUIRED')
    const chosen = await login(email, DEFAULT_TEST_PASSWORD, other.slug)
    expect(chosen.body.user.id).toBe(user.id)
  })

  it('renews, and accepts the same token from a second tab right after', async () => {
    const { refreshToken } = (await login((await someone()).email)).body
    const first = await renew(refreshToken)
    const second = await renew(refreshToken)
    expect([first.status, second.status]).toEqual([200, 200])
    expect(second.body.refreshToken).not.toBe(first.body.refreshToken)
  })

  it('ends every session when an old token comes back', async () => {
    const user = await someone()
    const { refreshToken } = (await login(user.email)).body
    const renewed = (await renew(refreshToken)).body.refreshToken
    await testDb().refreshToken.updateMany({
      where: { userId: user.id, revokedAt: { not: null } },
      data: { revokedAt: new Date(Date.now() - 60_000) },
    })
    expect((await renew(refreshToken)).status).toBe(401)
    // The other session was ended now, so its own grace has to pass too.
    const open = await testDb().refreshToken.count({ where: { userId: user.id, revokedAt: null } })
    expect(open).toBe(0)
    expect(renewed).toBeTruthy()
  })

  it('never renews after signing out, not even inside the grace', async () => {
    const { refreshToken } = (await login((await someone()).email)).body
    await api(app).post(apiPath('/auth/logout')).send({ refreshToken }).expect(204)
    expect((await renew(refreshToken)).status).toBe(401)
  })

  it('refuses a token that nobody signed', async () => {
    const response = await api(app).get(apiPath('/auth/me')).set('Authorization', 'Bearer abc')
    expect(response.body.error.code).toBe('UNAUTHENTICATED')
  })
})

describe('errors and headers', () => {
  it('speaks the language of the client and hides what the server runs', async () => {
    const app = await createTestApp()
    const response = await api(app).get(apiPath('/orders')).set('Accept-Language', 'es-AR')
    expect(response.body.error).toEqual({
      code: 'UNAUTHENTICATED',
      message: 'Inicia sesión para continuar.',
    })
    expect(response.headers).toMatchObject({
      'content-language': 'es',
      'x-content-type-options': 'nosniff',
    })
    expect(response.headers['x-powered-by']).toBeUndefined()
    await app.close()
  })

  it('records a tour once, and the profile knows it', async () => {
    const app = await createTestApp()
    const user = await createUser({ tenantId: (await createTenant()).id })
    const person = asUser(app, user)
    await Promise.all(
      ['orders', 'orders', 'dashboard'].map((tourId) =>
        person.patch('/users/me/tours', { tourId }),
      ),
    )
    const me = await person.get('/auth/me')
    expect(me.body.completedTours.toSorted()).toEqual(['dashboard', 'orders'])
    await app.close()
  })
})
