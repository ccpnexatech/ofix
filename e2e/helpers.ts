import { type APIRequestContext, expect, type Page, request } from '@playwright/test'

/** The seed creates these people (scripts/seed/data.ts). */
export const PASSWORD = 'ofix-demo-123'
export const ADMIN = 'admin@tecnorte.dev'
export const TECHNICIAN = 'tecnico@tecnorte.dev'
export const ATTENDANT = 'atendente@tecnorte.dev'

const API = 'http://localhost:3001/api/v1/'
const TOURS = [
  'dashboard',
  'orders-list',
  'order-detail',
  'order-new',
  'customers',
  'customer-detail',
  'branches-map',
  'settings-users',
]

export interface Api {
  get<Data>(path: string): Promise<Data>
  post<Data>(path: string, data?: object): Promise<Data>
  patch<Data>(path: string, data: object): Promise<Data>
  /** The status of a call that should be refused. */
  refused(path: string, data: object): Promise<number>
}

/** Talks to the API as a person, to prepare what the test does not look at. */
export async function apiAs(email: string): Promise<Api> {
  const guest = await request.newContext({ baseURL: API })
  const login = await guest.post('auth/login', { data: { email, password: PASSWORD } })
  expect(login.ok()).toBe(true)
  const { accessToken }: { accessToken: string } = await login.json()
  const person = await request.newContext({
    baseURL: API,
    extraHTTPHeaders: { authorization: `Bearer ${accessToken}` },
  })
  return callsOf(person)
}

function callsOf(person: APIRequestContext): Api {
  async function call<Data>(method: string, path: string, data?: object): Promise<Data> {
    const response = await person.fetch(path, { method, ...(data ? { data } : {}) })
    expect(response.ok(), `${method} ${path}: ${response.status()}`).toBe(true)
    return response.json()
  }
  return {
    get: (path) => call('GET', path),
    post: (path, data = {}) => call('POST', path, data),
    patch: (path, data) => call('PATCH', path, data),
    refused: async (path, data) => (await person.post(path, { data })).status(),
  }
}

/** Without the guided tour in the way. The tour has its own test. */
export async function signIn(page: Page, email: string): Promise<void> {
  const api = await apiAs(email)
  for (const tourId of TOURS) await api.patch('users/me/tours', { tourId })
  await page.goto('/login')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(PASSWORD)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.waitForURL('**/dashboard')
}

interface Named {
  id: string
  name: string
}
interface Order {
  id: string
  code: string
  quotes: { publicToken: string }[]
}

/** An order of the main branch, taken to the step the test needs by the same rules of everyone. */
export async function openOrder(until: 'QUOTE_SENT' | 'APPROVED' | 'RECEIVED'): Promise<Order> {
  const api = await apiAs(ADMIN)
  const branches = await api.get<Named[]>('branches')
  const branchId = branches.find(({ name }) => name === 'Matriz Fortaleza')?.id
  const team = await api.get<{ data: (Named & { email: string })[] }>('users?perPage=100')
  const technicianId = team.data.find(({ email }) => email === TECHNICIAN)?.id
  const customer = await api.post<Named>('customers', {
    name: `Cliente ${Date.now()}`,
    phone: '(85) 98800-0000',
  })
  const equipment = await api.post<Named>(`customers/${customer.id}/equipments`, {
    ...{ type: 'Notebook', brand: 'Dell', model: 'Inspiron 15' },
  })
  const order = await api.post<Order>('orders', {
    ...{ branchId, customerId: customer.id, equipmentId: equipment.id },
    reportedIssue: 'Não liga depois de uma queda de energia',
  })
  const path = `orders/${order.id}`
  await api.post(`${path}/assign`, { technicianId })
  if (until === 'RECEIVED') return order
  await api.post(`${path}/transitions`, { action: 'START_DIAGNOSIS' })
  await api.patch(path, {
    technicalDiagnosis: 'A fonte queimou no pico de energia. A troca resolve.',
  })
  const quote = await api.post<Named>(`${path}/quotes`)
  await api.patch(`quotes/${quote.id}`, {
    items: [
      { kind: 'PART', description: 'Fonte 65W', quantity: 1, unitPriceCents: 18_000 },
      { kind: 'LABOR', description: 'Troca da fonte', quantity: 1, unitPriceCents: 12_000 },
    ],
  })
  await api.post(`quotes/${quote.id}/send`)
  if (until === 'APPROVED') await api.post(`${path}/transitions`, { action: 'APPROVE_QUOTE' })
  return api.get(path)
}

/** The next step is the title of the colored block: the one thing the person has to read. */
export const nextStep = (page: Page) => page.locator('#next-step')
