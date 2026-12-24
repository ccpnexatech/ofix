import { expect, test } from '@playwright/test'
import { ADMIN, nextStep, signIn } from './helpers'

test('from the counter to the link of the customer, following only the next step', async ({
  page,
}) => {
  await signIn(page, ADMIN)
  const customer = `Marina ${Date.now()}`

  await page.goto('/orders')
  await page.getByRole('link', { name: 'Nova OS' }).click()
  await page.getByLabel('Nome ou telefone').fill(customer)
  await expect(page.getByText('Ninguém com esse nome')).toBeVisible()
  await page.getByRole('button', { name: 'Cadastrar cliente novo' }).click()
  await expect(page.getByLabel('Nome')).toHaveValue(customer)
  await page.getByLabel('Telefone').fill('(85) 98877-6655')
  await page.getByRole('button', { name: 'Salvar e continuar' }).click()

  await page.getByLabel('Tipo').fill('Notebook')
  await page.getByLabel('Marca').fill('Lenovo')
  await page.getByLabel('Modelo').fill('Ideapad 3')
  await page.getByRole('button', { name: 'Salvar e continuar' }).click()

  await page.getByLabel('O que o cliente contou').fill('Desliga sozinho')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByText('Matriz Fortaleza').click()
  await page.getByRole('button', { name: 'Abrir ordem' }).click()

  await expect(nextStep(page)).toHaveText('Escolha quem vai cuidar deste aparelho')
  await page.getByRole('button', { name: 'Escolher técnico' }).click()
  await page.getByRole('button', { name: 'Carlos Lima' }).click()

  await expect(nextStep(page)).toHaveText('O aparelho espera o diagnóstico')
  await page.getByRole('button', { name: 'Começar diagnóstico' }).click()

  await expect(nextStep(page)).toHaveText('Escreva o que você encontrou')
  await page.getByRole('link', { name: 'Escrever diagnóstico' }).click()
  const diagnosis = page.getByLabel('Diagnóstico', { exact: true })
  await expect(diagnosis).toBeFocused()
  await diagnosis.fill('curto')
  await page.getByRole('button', { name: 'Salvar diagnóstico' }).click()
  await expect(page.getByText('Escreva pelo menos 20 letras')).toBeVisible()
  await diagnosis.fill('Cooler travado por poeira. Limpeza e troca resolvem.')
  await page.getByRole('button', { name: 'Salvar diagnóstico' }).click()

  await expect(nextStep(page)).toHaveText('Monte o orçamento')
  await page.getByRole('button', { name: 'Começar orçamento' }).click()
  await page.getByRole('button', { name: 'Peça', exact: true }).click()
  await page.getByRole('textbox', { name: 'Peça' }).fill('Cooler original')
  await page.getByLabel('Valor unitário').fill('120,50')
  await page.getByRole('button', { name: 'Mão de obra', exact: true }).click()
  await page.getByRole('textbox', { name: 'Mão de obra' }).fill('Limpeza e troca')
  await page.getByLabel('Valor unitário').nth(1).fill('80')
  await expect(page.locator('output')).toHaveText(/200,50/)
  await page.getByRole('button', { name: 'Enviar ao cliente' }).click()

  await expect(nextStep(page)).toHaveText('Mande o link para Marina')
  await expect(page.getByText('Orçamento enviado')).toBeVisible()
  await page.getByRole('button', { name: 'Copiar link' }).click()
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toMatch(/^http:\/\/localhost:3000\/q\/[0-9a-f-]{36}$/)
})
