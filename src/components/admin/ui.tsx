import type { ReactNode } from 'react'
import { Inbox, Search } from 'lucide-react'
import { orderLabels, type OrderStatus } from '../../shop'

export const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})
const dateFormat = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeZone: 'Asia/Jakarta',
})
export const dateLabel = (value: number) =>
  value > 0 ? dateFormat.format(value) : '—'
export const number = new Intl.NumberFormat('id-ID')
export const LOW_STOCK = 5

export function Header({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="admin-page-heading">
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  )
}

export function Tag({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info'
}) {
  return <span className={`admin-tag admin-tag-${tone}`}>{children}</span>
}

export function OrderTag({ status }: { status: OrderStatus }) {
  const tones = {
    pending: 'warning',
    confirmed: 'info',
    shipped: 'success',
    cancelled: 'danger',
  } as const
  return <Tag tone={tones[status]}>{orderLabels[status]}</Tag>
}

export function Empty({ title, text }: { title: string; text?: string }) {
  return (
    <div className="admin-empty">
      <Inbox size={23} />
      <strong>{title}</strong>
      {text && <p>{text}</p>}
    </div>
  )
}

export function SearchField({
  value,
  onChange,
  label,
}: {
  value: string
  onChange: (value: string) => void
  label: string
}) {
  return (
    <label className="admin-search">
      <Search size={17} aria-hidden="true" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}

export function Table({
  headers,
  children,
}: {
  headers: { text: string; className?: string }[]
  children: ReactNode
}) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            {headers.map(({ text, className }) => (
              <th key={text} scope="col" className={className}>
                {text}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
