import { expect, test } from '@playwright/test'

test('language and bag persist through the editorial collection flow', async ({
  page,
}) => {
  const errors: string[] = []
  const remoteRequests: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:5173'))
      remoteRequests.push(request.url())
  })
  await page.goto('/')
  await page.locator('.language-select').selectOption('en')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
    'The Everyday Edit.',
  )
  await page.locator('.language-select').selectOption('zh')
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await page.goto('/#/catalog')
  await page.getByRole('textbox', { name: '搜索商品' }).fill('牛仔')
  await expect(page.locator('.catalog-grid .product-card')).toHaveCount(2)
  await page.locator('.product-image-btn').first().click()
  await expect(page).toHaveURL(/product/)
  await page.getByRole('button', { name: '加入购物袋', exact: true }).click()
  await page
    .getByRole('link', { name: '购物袋，共 1 件商品', exact: true })
    .click()
  await expect(page.locator('.cart-item')).toContainText('牛仔裤')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await expect(page.locator('.cart-item')).toHaveCount(1)
  await page.locator('.language-select').selectOption('en')
  await page.getByRole('button', { name: 'Continue to checkout' }).click()
  await expect(page.locator('dialog')).toContainText(
    'No transaction takes place.',
  )
  expect(errors).toEqual([])
  expect(remoteRequests).toEqual([])
})
