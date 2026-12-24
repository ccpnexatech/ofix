import { expect, test } from '@playwright/test'
import { ADMIN, apiAs, nextStep, openOrder, PASSWORD, signIn, TECHNICIAN } from './helpers'

/** The numbers are the ones of docs/test-cases.md. */

test('CT-T01 the technician takes a device from the bench to the counter, on this device', async ({
  page,
}) => {
  const order = await openOrder('RECEIVED')
  await signIn(page, TECHNICIAN)
  await page.goto(`/orders/${order.id}`)
  await page.getByRole('button', { name: 'Começar diagnóstico' }).click()
  await page.getByLabel('Diagnóstico', { exact: true }).fill('Conector gasto. A troca resolve.')
  await page.getByRole('button', { name: 'Salvar diagnóstico' }).click()
  await page.getByRole('button', { name: 'Começar orçamento' }).click()
  await page.getByRole('button', { name: 'Mão de obra', exact: true }).click()
  await page.getByRole('textbox', { name: 'Mão de obra' }).fill('Troca do conector')
  await page.getByLabel('Valor unitário').fill('1.234,56')
  await page.getByRole('button', { name: 'Enviar ao cliente' }).click()
  await expect(page.getByRole('button', { name: 'Mandar pelo WhatsApp' })).toBeVisible()
  await expect(page.getByText('1.234,56').first()).toBeVisible()

  const api = await apiAs(ADMIN)
  await api.post(`orders/${order.id}/transitions`, { action: 'APPROVE_QUOTE' })
  await page.reload()
  await page.getByRole('button', { name: 'Começar reparo' }).click()
  await page.getByRole('button', { name: 'Marcar como pronto' }).click()
  await expect(page.getByText('Agora depende do atendimento.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Entregar aparelho' })).toHaveCount(0)
})

test('CT-C05 the link opened on two phones takes only the first answer', async ({ browser }) => {
  const order = await openOrder('QUOTE_SENT')
  const phones = [await browser.newPage(), await browser.newPage()] as const
  for (const phone of phones) await phone.goto(`/q/${order.quotes[0]?.publicToken}`)
  const [first, second] = phones
  await first.getByRole('button', { name: 'Aprovar' }).click()
  await first.getByRole('button', { name: 'Sim, pode consertar' }).click()
  await expect(first.getByRole('heading', { level: 1 })).toHaveText('Aprovado, obrigado')
  await second.getByRole('button', { name: 'Recusar' }).click()
  await second.getByLabel('Motivo').fill('Mudei de ideia agora')
  await second.getByRole('button', { name: 'Enviar resposta' }).click()
  await expect(second.getByRole('heading', { level: 1 })).toHaveText('Aprovado, obrigado')
  for (const phone of phones) await phone.close()
})

test('CT-I01 an administrator of another company finds nothing of this one', async ({ page }) => {
  const order = await openOrder('RECEIVED')
  await signIn(page, 'admin@eletrolar.dev')
  await page.goto(`/orders/${order.id}`)
  await expect(page.getByRole('heading', { name: 'Esta página não existe' })).toBeVisible()
  await page.goto('/customers?q=Cliente')
  await expect(page.getByText('Nenhum cliente encontrado')).toBeVisible()
  await page.goto('/branches/map')
  await expect(page.getByText('Filial Aldeota')).toHaveCount(0)
})

test('CT-X01 two people on the same order: the second is told, and sees the truth', async ({
  page,
}) => {
  const order = await openOrder('APPROVED')
  await signIn(page, ADMIN)
  await page.goto(`/orders/${order.id}`)
  await expect(nextStep(page)).toContainText('Pode começar')
  const colleague = await apiAs(TECHNICIAN)
  await colleague.post(`orders/${order.id}/transitions`, { action: 'START_REPAIR' })
  await page.getByRole('button', { name: 'Começar reparo' }).click()
  await expect(page.getByText('Esta ação não cabe na etapa atual da OS.')).toBeVisible()
  await expect(nextStep(page)).toHaveText('O reparo está em andamento')
})

test('CT-S01 the page never sees the session, and text never becomes code', async ({ page }) => {
  await signIn(page, ADMIN)
  expect(await page.evaluate(() => document.cookie)).not.toContain('ofix_')
  const cookies = (await page.context().cookies()).filter(({ name }) => name.startsWith('ofix_'))
  expect(cookies.map(({ httpOnly, sameSite }) => [httpOnly, sameSite])).toEqual([
    [true, 'Lax'],
    [true, 'Lax'],
  ])
  const api = await apiAs(ADMIN)
  const name = `<img src=x onerror="window.hacked=1"> ${Date.now()}`
  const { id } = await api.post<{ id: string }>('customers', { name, phone: '(85) 98800-0001' })
  await page.goto(`/customers/${id}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
  expect(await page.evaluate(() => 'hacked' in window)).toBe(false)
})

test('CT-S02 the login does not send anyone to another website', async ({ page }) => {
  await page.goto('/login?next=//example.com')
  await page.getByLabel('E-mail').fill(ADMIN)
  await page.getByLabel('Senha').fill(PASSWORD)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.waitForURL('http://localhost:3000/dashboard')
})

test('CT-F01 without internet, nothing typed is lost', async ({ page, context }) => {
  await signIn(page, ADMIN)
  await page.goto('/customers')
  await page.getByRole('button', { name: 'Novo cliente' }).click()
  const name = `Sem Rede ${Date.now()}`
  await page.getByLabel('Nome', { exact: true }).fill(name)
  await page.getByLabel('Telefone', { exact: true }).fill('(85) 98800-0002')
  await context.setOffline(true)
  await page.getByRole('button', { name: 'Salvar' }).click()
  await expect(page.getByText('Sem conexão.')).toBeVisible()
  await expect(page.getByLabel('Nome', { exact: true })).toHaveValue(name)
  await context.setOffline(false)
  await page.getByRole('button', { name: 'Salvar' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
})

test('CT-A02 assigns a technician only with the keyboard', async ({ page }) => {
  const order = await openOrder('RECEIVED')
  await signIn(page, ADMIN)
  await page.goto(`/orders/${order.id}`)
  const change = page.getByRole('button', { name: 'Trocar técnico' })
  await change.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Quem vai cuidar?' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(change).toBeFocused()
})
