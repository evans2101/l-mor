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
const item = { id: 'essential-tee', color: 0, size: 'M', quantity: 1 }
const backpack = await post('basket', { action: 'add', ...item })
assert.deepEqual(backpack.cart, [item])
const customer = {
  name: 'Pelanggan Uji',
  email: `test-${randomUUID()}@example.test`,
  password: `test-only-${randomUUID()}`,
}
assert.equal((await post('register', customer, 201)).role, 'enduser')
assert.equal((await get('account/')).user.email, customer.email)
const basket = await get('basket/')
assert.deepEqual(basket.cart, [item])
await get('admin-catalog/', 403)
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
const order = await post('checkout', checkout)
assert.equal((await post('checkout', checkout)).id, order.id)
assert.equal((await get('orders/'))[0].id, order.id)
assert.equal((await get('basket/')).cart.length, 0)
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
const dashboard = await request('/admin/')
assert.match(dashboard, /Ringkasan operasional/)
assert.match(dashboard, /aria-label="Modul superadmin"/)
assert.doesNotMatch(dashboard, /id="primary-nav"/)
for (const [section, marker] of [
  ['katalog', 'Produk baru'],
  ['inventaris', 'Kondisi stok'],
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
await post('order', { id: order.id, status: 'cancelled' })
assert.equal((await variant()).quantity, beforeCancel + 1)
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
