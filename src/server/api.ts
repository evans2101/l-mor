import { cache } from 'react'
import { headers } from 'next/headers'
import type { Product, Size } from '../data'
import type { ContentDocument } from '../content'
import type { OrderStatus } from '../shop'

export type User = {
  id: string
  name: string
  email: string
  role: 'enduser' | 'superadmin'
  phone?: string
}
export type VariantStock = { color: number; size: string; quantity: number }
export type Entry = {
  product: Product
  active: boolean
  revision: number
  stock: VariantStock[]
}
export type Item = { id: string; color: number; size: Size; quantity: number }
export type Basket = {
  cart: Item[]
  favorites: string[]
  products: Product[]
  unavailable: boolean
  subtotal: number
  shipping: number
  total: number
}
export type Order = {
  id: string
  email?: string
  created: number
  status: OrderStatus
  buyerConfirmed: boolean
  pointsUsed: number
  pointsEarned: number
  total: number
  subtotal: number
  shipping: number
  address: {
    recipient: string
    phone: string
    city: string
    postcode: string
    street: string
  }
  lines: (Item & { name: string; colorName: string; price: number })[]
}
export type Audit = {
  id: number
  actor: string
  action: string
  target: string
  details: string
  created: number
}
export type Partner = {
  id: string
  program: string
  name: string
  email: string
  city: string
  channel: string
  status: string
}
export function apiURL(path: string) {
  return new URL(path, process.env.LMOR_API_URL || 'http://127.0.0.1:8080')
}
async function get<T>(
  path: string,
  privateData = false,
  allowMissing = false,
): Promise<T> {
  const cookie = privateData ? (await headers()).get('cookie') : null
  const response = await fetch(apiURL('/api/shop/' + path), {
    cache: 'no-store',
    redirect: 'error',
    headers: cookie ? { cookie } : undefined,
    signal: AbortSignal.timeout(8000),
  })
  if (allowMissing && response.status === 404) return null as T
  if (!response.ok) throw new Error('API L’MOR tidak bisa memuat data.')
  return response.json()
}

export const content = cache(() => get<ContentDocument>('content'))
export const catalog = cache(() => get<Product[]>('catalog'))
export const product = cache((id: string) =>
  get<{ product: Product; stock: VariantStock[] } | null>(
    'product?id=' + encodeURIComponent(id),
    false,
    true,
  ),
)
export const viewer = cache(
  async () => (await get<{ user: User | null }>('account', true)).user,
)
export const accountOrders = () => get<Order[]>('orders', true)
export const adminOrders = (filter = '') =>
  get<Order[]>(
    'admin-orders' +
      (filter ? '?' + new URLSearchParams({ payment: filter }) : ''),
    true,
  )
export const adminCatalog = () => get<Entry[]>('admin-catalog', true)
export const adminMedia = () => get<string[]>('admin-media', true)
export const adminAudit = () => get<Audit[]>('admin-audit', true)
export const adminPartners = () => get<Partner[]>('admin-partners', true)

export type FinanceReport = {
  from: string
  to: string
  grossSales: number
  discounts: number
  netSales: number
  shipping: number
  knownCost: number
  expenseTotal: number
  grossProfit: number | null
  netProfit: number | null
  orders: number
  missingCosts: number
  legacyOrders: number
  expenseCount: number
  byCategory: Record<string, number>
  days: {
    date: string
    productSales: number
    shipping: number
    expenses: number
  }[]
  expenses: {
    id: string
    date: string
    category: string
    description: string
    amount: number
    voidReason: string | null
  }[]
  missing: { id: string; date: string; productSales: number }[]
}
export const adminFinance = (period?: { from: string; to: string }) =>
  get<FinanceReport>(
    'admin-finance' + (period ? '?' + new URLSearchParams(period) : ''),
    true,
  )

export type SavedAddress = Order['address'] & {
  id: string
  label: string
  default: boolean
}
export type Loyalty = {
  balance: number
  entries: {
    order: string
    action: 'earn' | 'redeem' | 'return' | 'reverse'
    amount: number
    created: number
  }[]
}
export const savedAddresses = () =>
  get<SavedAddress[]>('customer-addresses', true)
export const loyalty = () => get<Loyalty>('loyalty', true)
