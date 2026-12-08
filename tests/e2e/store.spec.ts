import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('the editorial homepage scrolls normally and leads to shoppable looks', async ({
  page,
}) => {
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'The Everyday Edit.' }),
  ).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.getByRole('button', { name: 'Lihat pilihan koleksi' }).click()
  await expect(
    page.getByRole('heading', { name: 'Pilihan koleksi' }),
  ).toBeInViewport()
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await page.locator('.nav').getByRole('link', { name: 'Lookbook' }).click()
  await expect(page.locator('.look')).toHaveCount(3)
  await page
    .locator('.look')
    .first()
    .getByRole('link', { name: 'Weekend Resort Shirt' })
    .first()
    .click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Weekend Resort Shirt',
  )
  await expect(
    page.getByRole('heading', { name: 'Padukan dengan' }),
  ).toBeVisible()
  expect(
    requests.filter((url) =>
      /\/human\/|node_modules\/.+three|\.(?:glb|mp3|wav)(?:$|\?)/.test(url),
    ),
  ).toEqual([])
})

test('catalog filters, favourites, quick view and variant selection work together', async ({
  page,
}) => {
  await page.goto('/#/catalog')
  await expect(page.locator('.catalog-grid .product-card')).toHaveCount(9)
  await page.getByRole('button', { name: 'Lihat lebih banyak' }).click()
  await expect(page.locator('.catalog-grid .product-card')).toHaveCount(12)
  await page.getByRole('textbox', { name: 'Cari produk' }).fill('denim')
  await expect(page.locator('.catalog-grid .product-card')).toHaveCount(2)
  await page
    .getByRole('button', { name: 'Simpan Original Straight Denim ke favorit' })
    .click()
  await page.getByRole('button', { name: 'Filter' }).click()
  await page.getByRole('checkbox', { name: 'Hanya favorit saya' }).check()
  await expect(page.locator('.catalog-grid .product-card')).toHaveCount(1)
  await page.getByRole('button', { name: 'Lihat detail' }).click()
  await page.getByRole('button', { name: 'Vintage blue' }).click()
  await page.getByRole('button', { name: 'XL' }).click()
  await page.getByRole('button', { name: 'Tambah ke bag' }).click()
  await page.getByRole('link', { name: 'Shopping bag, 1 produk' }).click()
  await expect(page.locator('.cart-variant')).toContainText('Vintage blue')
  await expect(page.locator('.cart-variant')).toContainText('XL')
  await expect(page.locator('.summary-total')).toContainText('469.000')
})

test('legacy links redirect and corrupt local storage recovers', async ({
  page,
}) => {
  await page.goto('/#/?studio=1')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lookbook')
  await page.goto('/#/?about=1')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Tentang L’MOR',
  )
  await page.evaluate(() => localStorage.setItem('lmor-studio-v1', '{bad json'))
  await page.goto('/')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'The Everyday Edit.',
  )
  await expect(
    page.getByRole('link', { name: 'Shopping bag, 0 produk' }),
  ).toBeVisible()
})

test('all storefront pages fit narrow and desktop viewports', async ({
  page,
}) => {
  test.setTimeout(60000)
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of [
      '/',
      '/#/catalog',
      '/#/product/essential-tee',
      '/#/lookbook',
      '/#/about',
      '/#/cart',
      '/join-reseller/',
      '/join-dropshipper/',
    ]) {
      await page.goto(route)
      await expect(page.locator('main h1')).toBeVisible()
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        `${width}px ${route}`,
      ).toBe(true)
    }
  }
})

test('mobile navigation and quick-view dialog support keyboard dismissal', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect
    .poll(() =>
      page
        .locator('.hero img')
        .evaluate((image: HTMLImageElement) => image.currentSrc),
    )
    .toContain('campaign-portrait')
  await page.getByRole('button', { name: 'Buka navigasi' }).click()
  const partnerToggle = page.getByRole('button', { name: 'Kemitraan' })
  await partnerToggle.click()
  const resellerLink = page
    .locator('.nav')
    .getByRole('link', { name: 'Join Reseller' })
  await expect(resellerLink).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(partnerToggle).toHaveFocus()
  await expect(resellerLink).toBeHidden()
  await page.locator('.nav').getByRole('link', { name: 'Koleksi' }).click()
  await expect(page.locator('.nav')).toBeHidden()
  await page.getByRole('button', { name: 'Lihat detail' }).first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('critical accessibility checks on homepage, collection, product and bag', async ({
  page,
}) => {
  for (const route of [
    '/',
    '/#/catalog',
    '/#/product/essential-tee',
    '/#/cart',
  ]) {
    await page.goto(route)
    await expect(page.locator('main h1')).toBeVisible()
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(
      result.violations.map(({ id, nodes }) => ({
        id,
        nodes: nodes.map((node) => node.target),
      })),
    ).toEqual([])
  }
})

test('retail landings link to actual collection products', async ({ page }) => {
  const landings = [
    [
      '/kaos-premium/',
      /Kaos premium harga terjangkau/,
      'Essential Oversized Tee',
    ],
    ['/kemeja/', /Kemeja untuk kerja/, 'Studio Oxford Shirt'],
    ['/celana-kantor/', /Celana kantor untuk gaya/, 'Daily Straight Chino'],
  ] as const
  for (const [path, heading, product] of landings) {
    await page.goto(path)
    await expect(
      page.getByRole('heading', { level: 1, name: heading }),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: product }).first(),
    ).toHaveAttribute('href', /\/product\//)
  }
})

test('program enrollment submits through the API', async ({ page }) => {
  await page.goto('/join-reseller/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Join reseller L’MOR',
  )
  await page.getByRole('textbox', { name: 'Nama lengkap' }).fill('Calon Mitra')
  await page
    .getByRole('textbox', { name: 'Email' })
    .fill(`mitra-${Date.now()}@example.test`)
  await page.getByRole('textbox', { name: 'Kota' }).fill('Jakarta')
  await page.getByRole('textbox', { name: 'Kanal jualan' }).fill('Toko online')
  await page.getByRole('button', { name: 'Kirim pendaftaran' }).click()
  await expect(
    page.getByText('Pendaftaran terkirim dan menunggu tinjauan tim L’MOR.'),
  ).toBeVisible()
  await page
    .locator('.program-layout')
    .getByRole('link', { name: 'Join Dropshipper' })
    .click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Join dropshipper L’MOR',
  )
  await expect(page.getByRole('textbox', { name: 'Nama lengkap' })).toHaveValue(
    '',
  )
})
