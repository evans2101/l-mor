import Link from 'next/link'
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  Package,
  Shirt,
  UsersRound,
} from 'lucide-react'
import type { Entry, Order, Partner } from '../../server/api'
import { adminHref } from './navigation'
import {
  Empty,
  LOW_STOCK,
  OrderTag,
  Table,
  dateLabel,
  number,
  rupiah,
} from './ui'

const dayFormat = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'Asia/Jakarta',
})

export function Overview({
  entries,
  orders,
  partners,
}: {
  entries: Entry[]
  orders: Order[]
  partners: Partner[]
}) {
  const active = entries.filter((entry) => entry.active)
  const pendingOrders = orders.filter(
    (order) => order.status === 'pending',
  ).length
  const pendingPartners = partners.filter(
    (partner) => partner.status === 'pending',
  ).length
  const variants = active.flatMap((entry) => entry.stock)
  const emptyCount = variants.filter((variant) => variant.quantity === 0).length
  const lowCount = variants.filter(
    (variant) => variant.quantity > 0 && variant.quantity <= LOW_STOCK,
  ).length
  const inStock = variants.length - emptyCount - lowCount
  const affected = emptyCount + lowCount
  const stockGroups = [
    { label: 'Stok cukup', count: inStock, style: 'good' },
    { label: `Menipis (1–${LOW_STOCK})`, count: lowCount, style: 'low' },
    { label: 'Habis', count: emptyCount, style: 'out' },
  ]
  const metrics = [
    {
      icon: Shirt,
      label: 'Produk tayang',
      value: active.length,
      note: `Dari ${number.format(entries.length)} produk di katalog`,
      href: adminHref('katalog'),
    },
    {
      icon: Package,
      label: 'Unit tersedia',
      value: variants.reduce((total, variant) => total + variant.quantity, 0),
      note: `${number.format(variants.length)} varian aktif`,
      href: adminHref('inventaris'),
    },
    {
      icon: ClipboardList,
      label: 'Pesanan menunggu',
      value: pendingOrders,
      note: 'Dari daftar pesanan terbaru',
      href: adminHref('pesanan'),
    },
    {
      icon: UsersRound,
      label: 'Pendaftar menunggu',
      value: pendingPartners,
      note: 'Dari daftar pendaftaran terbaru',
      href: adminHref('kemitraan'),
    },
  ]

  return (
    <>
      <section className="admin-hero">
        <div>
          <div className="admin-hero-date">
            <CalendarDays size={15} />
            {dayFormat.format(new Date())}
          </div>
          <h1>Ringkasan operasional</h1>
          <p>Pantau pesanan, kesiapan stok, dan pendaftaran mitra L’MOR.</p>
          <Link href={adminHref('pesanan')} className="admin-hero-link">
            Lihat pesanan <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      <div className="admin-metrics">
        {metrics.map(({ icon: Icon, label, value, note, href }) => (
          <Link className="admin-metric" href={href} key={href}>
            <div>
              <span className="admin-metric-icon">
                <Icon size={19} />
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </div>
            <span>{label}</span>
            <strong>{number.format(value)}</strong>
            <small>{note}</small>
          </Link>
        ))}
      </div>
      <div className="admin-overview-grid">
        <section className="admin-card">
          <div className="admin-card-heading">
            <div>
              <h2>Pesanan terbaru</h2>
              <p>Aktivitas pelanggan yang terakhir tercatat.</p>
            </div>
            <Link href={adminHref('pesanan')} className="admin-text-button">
              Semua pesanan <ArrowRight size={15} />
            </Link>
          </div>
          {orders.length ? (
            <Table
              headers={[
                { text: 'Pesanan' },
                { text: 'Tanggal', className: 'admin-hide-small' },
                { text: 'Status' },
                { text: 'Total' },
              ]}
            >
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>#{order.id.slice(0, 8).toUpperCase()}</strong>
                    <small>{order.address.recipient}</small>
                  </td>
                  <td className="admin-hide-small">
                    {dateLabel(order.created)}
                  </td>
                  <td>
                    <OrderTag status={order.status} />
                  </td>
                  <td>{rupiah.format(order.total)}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty
              title="Belum ada pesanan"
              text="Pesanan baru akan muncul setelah pelanggan menyelesaikan checkout."
            />
          )}
        </section>
        <section className="admin-card admin-stock-summary">
          <div className="admin-card-heading">
            <div>
              <h2>Kesiapan stok</h2>
              <p>Varian produk yang sedang tayang.</p>
            </div>
            <Package size={21} aria-hidden="true" />
          </div>
          {variants.length ? (
            <div className="admin-stock-chart">
              <div className="admin-stock-track" aria-hidden="true">
                {stockGroups.map((group) => (
                  <span
                    key={group.style}
                    className={`admin-stock-${group.style}`}
                    style={{ flexGrow: group.count }}
                  />
                ))}
              </div>
              <ul>
                {stockGroups.map((group) => (
                  <li key={group.style}>
                    <span
                      className={`admin-stock-dot admin-stock-${group.style}`}
                    />
                    {group.label}
                    <strong>{number.format(group.count)}</strong>
                  </li>
                ))}
              </ul>
              <Link href={adminHref('inventaris')} className="admin-stock-link">
                {affected ? <AlertTriangle size={17} /> : <Package size={17} />}
                <span>
                  {affected
                    ? `${number.format(affected)} varian perlu ditinjau`
                    : 'Tinjau inventaris'}
                </span>
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <Empty title="Belum ada varian aktif" />
          )}
        </section>
      </div>
    </>
  )
}
