'use client'

import { useId, useEffect, useRef, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronRight, ImagePlus, Plus, X } from 'lucide-react'
import { imageUrl } from '../../data'
import { salePrice } from '../../price'
import type { Audit, Entry, Order, Partner } from '../../server/api'
import { orderLabel, orderLabels } from '../../shop'
import { PaymentQRSettings } from './Payments'
import { ActionForm } from '../CommerceForms'
import { ProductEditor, StockEditor, Upload } from './Editors'
import {
  Empty,
  LOW_STOCK,
  SearchField,
  Table,
  Tag,
  dateLabel,
  number,
  rupiah,
} from './ui'

export function Sheet({
  title,
  description,
  close,
  children,
  wide = false,
}: {
  wide?: boolean
  title: string
  description?: string
  close: () => void
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])
  return (
    <dialog
      className={wide ? 'admin-sheet admin-sheet-wide' : 'admin-sheet'}
      ref={dialog}
      aria-labelledby={id}
      onCancel={close}
    >
      <div className="admin-sheet-heading">
        <div>
          <h2 id={id}>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        <button
          type="button"
          className="admin-icon"
          aria-label="Tutup panel"
          onClick={close}
        >
          <X size={21} />
        </button>
      </div>
      <div className="admin-sheet-body">{children}</div>
    </dialog>
  )
}

function RowAction({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="admin-text-button" type="button" onClick={onClick}>
      {label}
      <ChevronRight size={15} />
    </button>
  )
}

export function Catalog({
  entries,
  media = [],
  inventory = false,
}: {
  entries: Entry[]
  media?: string[]
  inventory?: boolean
}) {
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState<
    { kind: 'new' | 'media' } | { kind: 'product'; id: string } | null
  >(null)
  const rows = entries.map((entry) => ({
    ...entry,
    units: entry.stock.reduce((total, variant) => total + variant.quantity, 0),
    low: entry.stock.filter(
      (variant) => variant.quantity > 0 && variant.quantity <= LOW_STOCK,
    ).length,
    out: entry.stock.filter((variant) => variant.quantity === 0).length,
  }))
  const visible = rows.filter((entry) => {
    const matches =
      `${entry.product.name} ${entry.product.id} ${entry.product.type}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    const matchingFilter =
      filter === 'all' ||
      (filter === 'active' && entry.active) ||
      (filter === 'archived' && !entry.active) ||
      (filter === 'low' && entry.low > 0) ||
      (filter === 'out' && entry.out > 0)
    return matches && matchingFilter
  })
  const selected =
    editing?.kind === 'product'
      ? entries.find((entry) => entry.product.id === editing.id)
      : undefined
  const close = () => setEditing(null)
  return (
    <>
      {notice && (
        <p role="status" className="admin-finance-status">
          {notice}
        </p>
      )}
      <section className="admin-card">
        <div className="admin-toolbar">
          <SearchField label="Cari produk" value={query} onChange={setQuery} />
          <select
            className="admin-select"
            aria-label="Filter produk"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">Semua produk</option>
            {inventory ? (
              <>
                <option value="low">Stok menipis (1–{LOW_STOCK})</option>
                <option value="out">Ada varian habis</option>
              </>
            ) : (
              <>
                <option value="active">Tayang</option>
                <option value="archived">Diarsipkan</option>
              </>
            )}
          </select>
          {!inventory && (
            <div className="admin-toolbar-actions">
              <button
                type="button"
                className="admin-button"
                onClick={() => setEditing({ kind: 'media' })}
              >
                <ImagePlus size={16} /> Unggah foto
              </button>
              <button
                type="button"
                className="admin-button admin-button-primary"
                onClick={() => setEditing({ kind: 'new' })}
              >
                <Plus size={17} /> Produk baru
              </button>
            </div>
          )}
        </div>
        {visible.length ? (
          <Table
            headers={[
              { text: 'Produk' },
              { text: inventory ? 'Total unit' : 'Harga' },
              { text: inventory ? 'Kondisi stok' : 'Publikasi' },
              { text: 'Aksi' },
            ]}
          >
            {visible.map((entry) => (
              <tr key={entry.product.id}>
                <td>
                  <div className="admin-product-cell">
                    <img
                      src={imageUrl(entry.product)}
                      alt=""
                      loading="lazy"
                      width="42"
                      height="47"
                    />
                    <div>
                      <strong>{entry.product.name}</strong>
                      <small>{entry.product.id}</small>
                    </div>
                  </div>
                </td>
                <td>
                  {inventory ? (
                    number.format(entry.units)
                  ) : (
                    <>
                      {rupiah.format(salePrice(entry.product))}
                      {entry.product.discount && (
                        <small>
                          <s>{rupiah.format(entry.product.price)}</s>
                        </small>
                      )}
                    </>
                  )}
                </td>
                <td>
                  {inventory ? (
                    <div className="admin-tags">
                      {entry.out > 0 && (
                        <Tag tone="danger">{entry.out} habis</Tag>
                      )}
                      {entry.low > 0 && (
                        <Tag tone="warning">{entry.low} menipis</Tag>
                      )}
                      {entry.out === 0 && entry.low === 0 && (
                        <Tag tone="success">Tersedia</Tag>
                      )}
                    </div>
                  ) : (
                    <Tag tone={entry.active ? 'success' : 'neutral'}>
                      {entry.active ? 'Tayang' : 'Diarsipkan'}
                    </Tag>
                  )}
                </td>
                <td>
                  <RowAction
                    label={inventory ? 'Atur stok' : 'Edit'}
                    onClick={() =>
                      setEditing({ kind: 'product', id: entry.product.id })
                    }
                  />
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty
            title={
              entries.length ? 'Produk tidak ditemukan' : 'Belum ada produk'
            }
            text={
              entries.length ? 'Coba ubah pencarian atau filter.' : undefined
            }
          />
        )}
        <div className="admin-table-foot">
          {number.format(visible.length)} dari {number.format(entries.length)}{' '}
          produk
        </div>
      </section>
      {editing?.kind === 'media' && (
        <Sheet
          title="Unggah foto produk"
          description="Unggah JPG atau PNG sampai 3 MB."
          close={close}
        >
          <Upload />
        </Sheet>
      )}
      {editing?.kind === 'new' && (
        <Sheet
          title="Produk baru"
          description="Lengkapi detail sebelum menayangkan produk."
          close={close}
        >
          <ProductEditor media={media} />
        </Sheet>
      )}
      {selected && (
        <Sheet
          key={selected.product.id}
          title={inventory ? 'Sesuaikan stok' : 'Edit produk'}
          wide={inventory}
          description={selected.product.name}
          close={close}
        >
          {inventory ? (
            <StockEditor
              entry={selected}
              after={() => {
                setNotice('Stok varian berhasil disimpan.')
                close()
              }}
            />
          ) : (
            <ProductEditor
              key={selected.revision}
              entry={selected}
              media={media}
            />
          )}
        </Sheet>
      )}
    </>
  )
}

export function Orders({
  orders,
  filter = 'all',
}: {
  orders: Order[]
  filter?: string
}) {
  const [query, setQuery] = useState('')
  const router = useRouter()
  const [active, setActive] = useState<string | null>(null)
  const visible = orders.filter((order) =>
    `${order.id} ${order.address.recipient} ${order.email ?? ''}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  const order = orders.find((item) => item.id === active)
  return (
    <>
      <PaymentQRSettings />
      <section className="admin-card">
        <div className="admin-toolbar">
          <SearchField
            label="Cari pesanan atau pelanggan"
            value={query}
            onChange={setQuery}
          />
          <select
            className="admin-select"
            aria-label="Status pesanan"
            value={filter}
            onChange={(event) =>
              router.push(
                event.target.value === 'all'
                  ? '/admin/pesanan/'
                  : '/admin/pesanan/?' +
                      new URLSearchParams({ payment: event.target.value }),
              )
            }
          >
            <option value="all">Semua status</option>
            <option value="submitted">Dikonfirmasi pelanggan</option>
            <option value="waiting">Belum konfirmasi</option>
            {Object.entries(orderLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        {visible.length ? (
          <Table
            headers={[
              { text: 'Pesanan' },
              { text: 'Tanggal', className: 'admin-hide-small' },
              { text: 'Status' },
              { text: 'Total' },
              { text: 'Aksi' },
            ]}
          >
            {visible.map((item) => (
              <tr key={item.id}>
                <td>
                  <strong>#{item.id.slice(0, 8).toUpperCase()}</strong>
                  <small>{item.address.recipient}</small>
                </td>
                <td className="admin-hide-small">{dateLabel(item.created)}</td>
                <td>
                  <Tag
                    tone={
                      item.status === 'pending' && item.buyerConfirmed
                        ? 'warning'
                        : item.status === 'confirmed'
                          ? 'success'
                          : 'neutral'
                    }
                  >
                    {orderLabel(item)}
                  </Tag>
                </td>
                <td>{rupiah.format(item.total)}</td>
                <td>
                  <RowAction
                    label="Detail"
                    onClick={() => setActive(item.id)}
                  />
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty
            title={
              orders.length ? 'Pesanan tidak ditemukan' : 'Belum ada pesanan'
            }
            text={
              orders.length
                ? 'Coba ubah pencarian atau status.'
                : 'Pesanan akan muncul setelah pelanggan menyelesaikan checkout.'
            }
          />
        )}
        {order && (
          <Sheet
            title={`Pesanan #${order.id.slice(0, 8).toUpperCase()}`}
            description={dateLabel(order.created)}
            close={() => setActive(null)}
          >
            <Tag
              tone={
                order.status === 'pending' && order.buyerConfirmed
                  ? 'warning'
                  : order.status === 'confirmed'
                    ? 'success'
                    : 'neutral'
              }
            >
              {orderLabel(order)}
            </Tag>
            <dl className="admin-detail-list">
              <div>
                <dt>Penerima</dt>
                <dd>{order.address.recipient}</dd>
              </div>
              <div>
                <dt>Kontak</dt>
                <dd>
                  {order.email}
                  <br />
                  {order.address.phone}
                </dd>
              </div>
              <div>
                <dt>Alamat</dt>
                <dd>
                  {order.address.street}, {order.address.city},{' '}
                  {order.address.postcode}
                </dd>
              </div>
            </dl>
            <Table headers={[{ text: 'Produk' }, { text: 'Total' }]}>
              {order.lines.map((line) => (
                <tr key={`${line.id}:${line.color}:${line.size}`}>
                  <td>
                    <strong>{line.name}</strong>
                    <small>
                      {line.colorName} · {line.size} × {line.quantity}
                    </small>
                  </td>
                  <td>{rupiah.format(line.price * line.quantity)}</td>
                </tr>
              ))}
            </Table>
            <dl className="admin-detail-list admin-totals">
              <div>
                <dt>Subtotal</dt>
                <dd>{rupiah.format(order.subtotal)}</dd>
              </div>
              <div>
                <dt>Ongkir</dt>
                <dd>{rupiah.format(order.shipping)}</dd>
              </div>
              {order.pointsUsed > 0 && (
                <div>
                  <dt>Potongan poin</dt>
                  <dd>−{rupiah.format(order.pointsUsed)}</dd>
                </div>
              )}
              <div>
                <dt>Total</dt>
                <dd>
                  <strong>{rupiah.format(order.total)}</strong>
                </dd>
              </div>
            </dl>
            {(order.status === 'pending' || order.status === 'confirmed') && (
              <ActionForm
                key={order.status}
                action="order"
                label="Simpan status"
                payload={(form) => ({
                  id: order.id,
                  status: form.get('status'),
                })}
              >
                <label>
                  Status berikutnya
                  <select name="status" required defaultValue="">
                    <option value="" disabled>
                      Pilih tindakan
                    </option>
                    {order.status === 'pending' && order.buyerConfirmed && (
                      <option value="confirmed">Verifikasi dana masuk</option>
                    )}
                    {order.status === 'confirmed' && (
                      <option value="shipped">Tandai dikirim</option>
                    )}
                    <option value="cancelled">Batalkan pesanan</option>
                  </select>
                </label>
              </ActionForm>
            )}
          </Sheet>
        )}
      </section>
    </>
  )
}

const partnerLabels: Record<string, string> = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak',
}
const programLabel = (program: string) =>
  program.replace(/^\//, '').replaceAll('-', ' ')

export function Partners({ partners }: { partners: Partner[] }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [active, setActive] = useState<string | null>(null)
  const visible = partners.filter(
    (partner) =>
      (status === 'all' || partner.status === status) &&
      `${partner.name} ${partner.email} ${partner.city}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  const partner = partners.find((item) => item.id === active)
  return (
    <section className="admin-card">
      <div className="admin-toolbar">
        <SearchField
          label="Cari nama, email, atau kota"
          value={query}
          onChange={setQuery}
        />
        <select
          className="admin-select"
          aria-label="Status pendaftaran"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="all">Semua status</option>
          {Object.entries(partnerLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {visible.length ? (
        <Table
          headers={[
            { text: 'Pendaftar' },
            { text: 'Program' },
            { text: 'Kota', className: 'admin-hide-small' },
            { text: 'Status' },
            { text: 'Aksi' },
          ]}
        >
          {visible.map((item) => (
            <tr key={item.id}>
              <td>
                <strong>{item.name}</strong>
                <small>{item.email}</small>
              </td>
              <td className="admin-capitalize">{programLabel(item.program)}</td>
              <td className="admin-hide-small">{item.city}</td>
              <td>
                <Tag
                  tone={
                    item.status === 'pending'
                      ? 'warning'
                      : item.status === 'approved'
                        ? 'success'
                        : 'danger'
                  }
                >
                  {partnerLabels[item.status] ?? item.status}
                </Tag>
              </td>
              <td>
                <RowAction label="Tinjau" onClick={() => setActive(item.id)} />
              </td>
            </tr>
          ))}
        </Table>
      ) : (
        <Empty
          title={
            partners.length
              ? 'Pendaftar tidak ditemukan'
              : 'Belum ada pendaftaran'
          }
          text={
            partners.length
              ? 'Coba ubah pencarian atau status.'
              : 'Pengajuan reseller dan dropshipper akan muncul di sini.'
          }
        />
      )}
      {partner && (
        <Sheet
          title={partner.name}
          description={partnerLabels[partner.status]}
          close={() => setActive(null)}
        >
          <dl className="admin-detail-list">
            <div>
              <dt>Program</dt>
              <dd className="admin-capitalize">
                {programLabel(partner.program)}
              </dd>
            </div>
            <div>
              <dt>Kontak</dt>
              <dd>{partner.email}</dd>
            </div>
            <div>
              <dt>Kota</dt>
              <dd>{partner.city}</dd>
            </div>
            <div>
              <dt>Kanal jualan</dt>
              <dd>{partner.channel}</dd>
            </div>
          </dl>
          {partner.status === 'pending' && (
            <ActionForm
              action="partner-status"
              label="Simpan keputusan"
              payload={(form) => ({
                id: partner.id,
                status: form.get('status'),
              })}
            >
              <label>
                Keputusan
                <select name="status">
                  <option value="approved">Setujui</option>
                  <option value="rejected">Tolak</option>
                </select>
              </label>
            </ActionForm>
          )}
        </Sheet>
      )}
    </section>
  )
}

const auditLabels: Record<string, string> = {
  'catalog.create': 'Produk dibuat',
  'catalog.update': 'Produk diperbarui',
  'inventory.adjust': 'Stok disesuaikan',
  'order.status': 'Status pesanan diubah',
  'partner.status': 'Status mitra diubah',
  'content.update': 'Konten diperbarui',
  'media.upload': 'Foto diunggah',
  'finance.expense': 'Biaya dicatat',
  'finance.void': 'Biaya dibatalkan',
  'finance.order-cost': 'HPP pesanan dilengkapi',
}
const timestamp = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Jakarta',
})

export function AuditLog({ events }: { events: Audit[] }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<Audit | null>(null)
  const visible = events.filter((event) =>
    `${event.action} ${auditLabels[event.action] ?? ''} ${event.actor} ${event.target}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  return (
    <section className="admin-card">
      <div className="admin-toolbar">
        <SearchField
          label="Cari aktivitas, target, atau akun"
          value={query}
          onChange={setQuery}
        />
      </div>
      {visible.length ? (
        <Table
          headers={[
            { text: 'Aktivitas' },
            { text: 'Target', className: 'admin-hide-small' },
            { text: 'Waktu (WIB)' },
            { text: 'Aksi' },
          ]}
        >
          {visible.map((event) => (
            <tr key={event.id}>
              <td>
                <strong>{auditLabels[event.action] ?? event.action}</strong>
                <small>{event.actor}</small>
              </td>
              <td className="admin-hide-small">
                <span className="admin-target">{event.target}</span>
              </td>
              <td>{timestamp.format(event.created)}</td>
              <td>
                <RowAction label="Detail" onClick={() => setActive(event)} />
              </td>
            </tr>
          ))}
        </Table>
      ) : (
        <Empty
          title={
            events.length ? 'Aktivitas tidak ditemukan' : 'Belum ada aktivitas'
          }
        />
      )}
      {active && (
        <Sheet
          title={auditLabels[active.action] ?? active.action}
          description={timestamp.format(active.created)}
          close={() => setActive(null)}
        >
          <dl className="admin-detail-list">
            <div>
              <dt>Akun</dt>
              <dd>{active.actor}</dd>
            </div>
            <div>
              <dt>Target</dt>
              <dd>{active.target}</dd>
            </div>
          </dl>
          <pre className="admin-json-preview">{active.details}</pre>
        </Sheet>
      )}
    </section>
  )
}
