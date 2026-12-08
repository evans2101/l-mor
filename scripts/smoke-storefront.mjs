import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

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
await post(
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
console.log(
  'Storefront, cookies, API Go, and PostgreSQL passed the smoke test.',
)
