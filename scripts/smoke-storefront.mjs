import assert from 'node:assert/strict'
import { createHmac, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'

const root = 'http://localhost:5183'
let cookie = ''
async function request(path, { body, status = 200 } = {}) {
  const headers = new Headers()
  if (cookie) headers.set('cookie', cookie)
  if (body !== undefined) {
    headers.set('content-type', 'application/json')
    headers.set('origin', root)
  }
  const response = await fetch(root + path, {
    redirect: 'manual',
    headers,
    method: body === undefined ? 'GET' : 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await response.text()
  assert.equal(response.status, status, `${path}: ${text.slice(0, 300)}`)
  for (const value of response.headers.getSetCookie()) {
    const session = value.split(';', 1)[0]
    if (
      session.startsWith('lmor_session=') ||
      (!cookie && session.startsWith('lmor_guest='))
    )
      cookie = session
  }
  return response.headers.get('content-type')?.includes('application/json')
    ? JSON.parse(text)
    : text
}
const get = (action, status) => request('/api/shop/' + action, { status })
const post = (action, body, status) =>
  request(`/api/shop/${action}/`, { body, status })

assert.equal((await request('/api/health/')).status, 'ok')
assert.match(await request('/'), /The Everyday/)
assert.match(await request('/catalog/'), /Essential Oversized Tee/)
assert.match(await request('/product/essential-tee/'), /Stok tersedia/)
assert.match(await request('/join-reseller/'), /Kirim pendaftaran/)
assert.match(await request('/join-dropshipper/'), /Kirim pendaftaran/)
const env = Object.fromEntries(
  readFileSync('.runtime/docker.env', 'utf8')
    .split('\n')
    .filter((line) => line.includes('='))
    .map((line) => {
      const split = line.indexOf('=')
      return [line.slice(0, split), line.slice(split + 1)]
    }),
)
function otp(secret) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const bytes = []
  let buffer = 0
  let bits = 0
  for (const char of secret) {
    buffer = (buffer << 5) | alphabet.indexOf(char)
    bits += 5
    if (bits >= 8) {
      bits -= 8
      bytes.push((buffer >>> bits) & 255)
    }
  }
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)))
  const mac = createHmac('sha1', Buffer.from(bytes)).update(counter).digest()
  const value = mac.readUInt32BE(mac.at(-1) & 15) & 0x7fffffff
  return String(value % 1000000).padStart(6, '0')
}
const admin = { email: env.LMOR_ADMIN_EMAIL, password: env.LMOR_ADMIN_PASSWORD }
await post('login', admin, 401)
assert.equal(
  (await post('login', { ...admin, otp: otp(env.LMOR_ADMIN_TOTP) })).role,
  'superadmin',
)
const adminSession = cookie
const picture = new FormData()
picture.set(
  'photo',
  new Blob(
    [
      Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4//8/AAX+Av4N70a4AAAAAElFTkSuQmCC',
        'base64',
      ),
    ],
    { type: 'image/png' },
  ),
  'test-only.png',
)
const uploaded = await fetch(root + '/api/admin-media/?purpose=payment', {
  method: 'POST',
  headers: { origin: root, cookie: adminSession },
  body: picture,
})
assert.equal(uploaded.status, 201, await uploaded.text())
cookie = ''
const item = { id: 'essential-tee', color: 0, size: 'M', quantity: 1 }
const backpack = await post('basket', { action: 'add', ...item })
assert.deepEqual(backpack.cart, [item])
const customer = {
  name: 'Pelanggan Uji',
  phone: '081222333444',
  email: `test-${randomUUID()}@example.test`,
  password: `test-only-${randomUUID()}`,
}
assert.equal((await post('register', customer, 201)).role, 'enduser')
assert.equal((await get('account/')).user.email, customer.email)
await post('customer-profile', { name: customer.name, phone: '081298765432' })
assert.equal((await get('account/')).user.phone, '081298765432')
assert.match(await request('/account/'), /Navigasi akun pelanggan/)
const basket = await get('basket/')
assert.deepEqual(basket.cart, [item])
await get('admin-catalog/', 403)
await get('admin-finance/', 403)
const checkout = {
  items: [item],
  total: basket.total,
  requestId: randomUUID(),
  address: {
    recipient: 'Pelanggan Uji',
    city: 'Jakarta',
    postcode: '11210',
    phone: '081222333444',
    street: 'Jalan Pengujian No. 10',
  },
}
await post('customer-address', {
  label: 'Rumah',
  ...checkout.address,
  default: true,
})
const [address] = await get('customer-addresses/')
assert.equal(address.default, true)
checkout.addressID = address.id
delete checkout.address
const order = await post('checkout', checkout)
assert.equal((await post('checkout', checkout)).id, order.id)
assert.equal((await get('orders/'))[0].id, order.id)
assert.equal((await get('basket/')).cart.length, 0)
const customerSession = cookie
assert.equal(
  (
    await fetch(root + `/api/shop/payment-qr/?order=${order.id}`, {
      headers: { cookie: customerSession },
    })
  ).headers.get('content-type'),
  'image/png',
)
cookie = adminSession
assert.equal((await get('admin-payment-alerts/')).unsubmitted, 1)
assert.equal((await get('admin-orders/?payment=waiting'))[0].id, order.id)
await post('order', { id: order.id, status: 'confirmed' }, 409)
cookie = customerSession
await post('claim-payment', { id: order.id })
await post('claim-payment', { id: order.id })
assert.equal((await get('loyalty/')).balance, 0)
cookie = adminSession
assert.equal((await get('admin-payment-alerts/')).submitted, 1)
assert.equal((await get('admin-orders/?payment=submitted'))[0].id, order.id)
cookie = customerSession
const application = await post(
  'partner',
  {
    program: '/join-reseller',
    name: 'Calon Mitra',
    email: customer.email,
    city: 'Jakarta',
    channel: 'Marketplace',
  },
  201,
)
await post('logout', {})
assert.equal((await get('account/')).user, null)
cookie = adminSession
const dashboard = await request('/admin/')
assert.match(dashboard, /Ringkasan operasional/)
assert.match(dashboard, /aria-label="Modul superadmin"/)
assert.doesNotMatch(dashboard, /id="primary-nav"/)
for (const [section, marker] of [
  ['katalog', 'Produk baru'],
  ['inventaris', 'Kondisi stok'],
  ['finance', 'Laporan laba rugi'],
  ['pesanan', order.id.slice(0, 8).toUpperCase()],
  ['konten', 'Pengaturan storefront'],
  ['kemitraan', 'Calon Mitra'],
  ['audit', 'Cari aktivitas'],
]) {
  const module = await request(`/admin/${section}/`)
  assert.ok(
    module.includes(marker),
    `Dashboard module did not render: ${section}`,
  )
  const link = module.match(
    new RegExp(
      `<a(?=[^>]*href="/admin/${section}/")(?=[^>]*aria-current="page")[^>]*>`,
    ),
  )
  assert.ok(link, `Active sidebar link missing: ${section}`)
}
await post('partner-status', { id: application.id, status: 'approved' })
assert.equal(
  (await get('admin-partners/')).find((p) => p.id === application.id).status,
  'approved',
)
const variant = async () =>
  (await get('product/?id=essential-tee')).stock.find(
    (s) => s.color === 0 && s.size === 'M',
  )
const beforeCancel = (await variant()).quantity
await post('order', { id: order.id, status: 'confirmed' })
const missingHpp = await get('admin-finance/')
assert.equal(missingHpp.missingCosts, 1)
assert.equal(missingHpp.netProfit, null)
await post('finance-order-cost', {
  id: order.id,
  amount: 110000,
  reason: 'Catatan biaya pembelian',
})
assert.equal((await get('admin-finance/')).grossProfit, order.subtotal - 110000)
await post('order', { id: order.id, status: 'cancelled' })
assert.equal((await variant()).quantity, beforeCancel + 1)
const entry = (await get('admin-catalog/')).find(
  (row) => row.product.id === item.id,
)
const variants = entry.stock.filter(
  (row) =>
    (row.color === 0 && row.size === 'M') ||
    (row.color === 1 && row.size === 'L'),
)
const changes = variants.map((row, index) => ({
  color: row.color,
  size: row.size,
  expected: row.quantity,
  quantity: 1040 + index,
}))
await post(
  'stock',
  {
    id: item.id,
    reason: 'Pengujian konflik stok',
    changes: [changes[0], { ...changes[1], expected: 999 }],
  },
  409,
)
for (const change of changes) {
  assert.equal(
    (await get('product/?id=essential-tee')).stock.find(
      (row) => row.color === change.color && row.size === change.size,
    ).quantity,
    change.expected,
  )
}
await post('stock', {
  id: item.id,
  reason: 'Pengujian stok per varian',
  changes,
})
for (const change of changes) {
  assert.equal(
    (await get('product/?id=essential-tee')).stock.find(
      (row) => row.color === change.color && row.size === change.size,
    ).quantity,
    change.quantity,
  )
}
const discount = 20000
const unitCost = 90000
await post('product', {
  product: {
    ...entry.product,
    unitCost,
    discount: { kind: 'fixed', value: discount },
  },
  active: entry.active,
  revision: entry.revision,
})
const discounted = (await get('product/?id=essential-tee')).product
assert.equal(discounted.salePrice, entry.product.price - discount)
assert.equal(discounted.unitCost, undefined)
cookie = ''
await post('login', { email: customer.email, password: customer.password })
const discountedBasket = await post('basket', { action: 'add', ...item })
assert.equal(discountedBasket.subtotal, discounted.salePrice)
assert.equal(discountedBasket.products[0].unitCost, undefined)
const discountedOrder = await post('checkout', {
  ...checkout,
  requestId: randomUUID(),
  total: discountedBasket.total,
})
assert.equal(discountedOrder.lines[0].price, discounted.salePrice)
assert.equal(discountedOrder.lines[0].listPrice, entry.product.price)
await post('claim-payment', { id: discountedOrder.id })
cookie = adminSession
const updated = (await get('admin-catalog/')).find(
  (row) => row.product.id === item.id,
)
await post('product', {
  product: { ...updated.product, unitCost: unitCost + 30000 },
  active: updated.active,
  revision: updated.revision,
})
await post('order', { id: discountedOrder.id, status: 'confirmed' })
const recognized = await get('admin-finance/')
assert.equal(recognized.discounts, discount)
assert.equal(recognized.knownCost, unitCost)
assert.equal(recognized.grossProfit, discounted.salePrice - unitCost)
const expense = {
  id: randomUUID(),
  date: recognized.to,
  category: 'marketing',
  description: 'Biaya pengujian finance',
  amount: 250000,
}
await post('finance-expense', expense)
await post('finance-expense', expense)
const loss = await get('admin-finance/')
assert.equal(loss.expenseTotal, expense.amount)
assert.equal(
  loss.netProfit,
  recognized.grossProfit + recognized.shipping - expense.amount,
)
assert.ok(loss.netProfit < 0)
assert.equal(loss.byCategory.marketing, expense.amount)
assert.equal(
  (await get(`admin-finance/?from=${recognized.from}&to=${recognized.to}`))
    .netProfit,
  loss.netProfit,
)
await post('finance-void', {
  id: expense.id,
  reason: 'Batalkan biaya pengujian',
})
assert.equal((await get('admin-finance/')).netProfit, recognized.netProfit)
cookie = ''
await post('login', { email: customer.email, password: customer.password })
const earned = Math.floor(discountedOrder.subtotal / 100)
assert.equal((await get('loyalty/')).balance, earned)
const basketWithPoints = await post('basket', { action: 'add', ...item })
const pointsOrder = await post('checkout', {
  ...checkout,
  requestId: randomUUID(),
  total: basketWithPoints.total - 100,
  points: 100,
})
assert.equal(pointsOrder.pointsUsed, 100)
assert.equal((await get('loyalty/')).balance, earned - 100)
cookie = adminSession
await post('order', { id: pointsOrder.id, status: 'cancelled' })
cookie = ''
await post('login', { email: customer.email, password: customer.password })
assert.equal((await get('loyalty/')).balance, earned)
cookie = adminSession
const document = await get('content/')
const changed = structuredClone(document)
changed.content.hero.title = 'Koleksi Pengujian Terkini'
await post('admin-content', changed)
assert.match(await request('/'), /Koleksi Pengujian/)
await post('admin-content', {
  content: document.content,
  revision: document.revision + 1,
})
assert.match(await request('/'), /The Everyday/)
assert.ok(
  (await get('admin-audit/')).some(
    (event) => event.action === 'content.update',
  ),
)
console.log(
  'Storefront, sessions, superadmin, Go API, and PostgreSQL passed integration checks.',
)
