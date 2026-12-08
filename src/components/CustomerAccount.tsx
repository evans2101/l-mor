'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  ChevronRight,
  ClipboardList,
  Gem,
  LayoutGrid,
  MapPin,
  Plus,
  QrCode,
  UserRound,
} from 'lucide-react'
import type { Loyalty, Order, SavedAddress, User } from '../server/api'
import { money, number } from '../price'
import { orderLabel } from '../shop'
import { ActionForm, Logout } from './CommerceForms'
import Dialog from './Dialog'
import { AddressFields } from './AddressFields'

const tabs = [
  { id: 'ringkasan', label: 'Akun', icon: LayoutGrid },
  { id: 'pesanan', label: 'Pesanan', icon: ClipboardList },
  { id: 'alamat', label: 'Alamat', icon: MapPin },
  { id: 'poin', label: 'Poin', icon: Gem },
  { id: 'profil', label: 'Profil', icon: UserRound },
] as const

export type CustomerTab = (typeof tabs)[number]['id']
const accountURL = (tab: CustomerTab) =>
  tab === 'ringkasan' ? '/account/' : `/account/?tab=${tab}`
const date = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeZone: 'Asia/Jakarta',
})
const pointLabels = {
  earn: 'Poin belanja',
  redeem: 'Ditukar saat checkout',
  return: 'Poin dikembalikan',
  reverse: 'Poin dibatalkan',
} as const

function Payment({ order }: { order: Order }) {
  const [unavailable, setUnavailable] = useState(false)
  if (order.status !== 'pending') return null
  if (order.buyerConfirmed)
    return (
      <p className="customer-notice">
        Konfirmasi sudah dikirim ke L’MOR. Pembayaran sedang diperiksa.
      </p>
    )
  return (
    <section className="customer-payment">
      <h3>
        <QrCode size={20} /> Pembayaran QR
      </h3>
      <p>Pindai QR dan masukkan nominal persis sesuai total pesanan.</p>
      {unavailable ? (
        <p role="alert">QR pembayaran belum tersedia. Hubungi L’MOR.</p>
      ) : (
        <img
          src={`/api/shop/payment-qr/?order=${order.id}`}
          width="250"
          height="250"
          alt="QR pembayaran pesanan L’MOR"
          onError={() => setUnavailable(true)}
        />
      )}
      <strong className="customer-payment-amount">{money(order.total)}</strong>
      <p>
        Tekan tombol di bawah setelah transaksi berhasil di aplikasi
        pembayaranmu.
      </p>
      {!unavailable && (
        <ActionForm
          action="claim-payment"
          label="Sudah bayar"
          payload={() => ({ id: order.id })}
          successMessage="Konfirmasi dikirim ke L’MOR."
        />
      )}
    </section>
  )
}

function OrderDetail({ order }: { order: Order }) {
  return (
    <>
      <p className="customer-notice">{orderLabel(order)}</p>
      <ul className="customer-lines">
        {order.lines.map((line) => (
          <li key={`${line.id}:${line.color}:${line.size}`}>
            <div>
              <strong>{line.name}</strong>
              <small>
                {line.colorName} · {line.size} × {number.format(line.quantity)}
              </small>
            </div>
            <strong>{money(line.price * line.quantity)}</strong>
          </li>
        ))}
      </ul>
      <dl className="customer-totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{money(order.subtotal)}</dd>
        </div>
        <div>
          <dt>Ongkir</dt>
          <dd>{money(order.shipping)}</dd>
        </div>
        {order.pointsUsed > 0 && (
          <div>
            <dt>Potongan poin</dt>
            <dd>−{money(order.pointsUsed)}</dd>
          </div>
        )}
        <div>
          <dt>Total</dt>
          <dd>
            <strong>{money(order.total)}</strong>
          </dd>
        </div>
      </dl>
      <address>
        {order.address.recipient} · {order.address.phone}
        <br />
        {order.address.street}, {order.address.city} {order.address.postcode}
      </address>
      <Payment key={order.id} order={order} />
    </>
  )
}

export function CustomerAccount({
  user,
  orders,
  addresses,
  loyalty,
  tab,
  selectedOrder,
}: {
  user: User
  orders: Order[]
  addresses: SavedAddress[]
  loyalty: Loyalty
  tab: CustomerTab
  selectedOrder?: string
}) {
  const [orderID, setOrderID] = useState(selectedOrder ?? '')
  const [editing, setEditing] = useState<SavedAddress | 'new' | null>(null)
  const [removing, setRemoving] = useState<SavedAddress | null>(null)
  const active = orders.find((order) => order.id === orderID)
  const address = editing !== 'new' ? editing : null
  const balance = Math.max(0, loyalty.balance)
  const pending = orders.filter((order) => order.status === 'pending').length
  const nav = tabs.find((item) => item.id === tab)!
  const Icon = nav.icon
  return (
    <main className="customer-shell shell">
      <div className="customer-heading">
        <div>
          <span className="customer-marker">
            <Icon size={19} />
          </span>
          <h1>{tab === 'ringkasan' ? 'Akun saya' : nav.label}</h1>
          <p>
            {tab === 'ringkasan'
              ? `Halo, ${user.name}.`
              : tab === 'pesanan'
                ? 'Riwayat dan status pembayaran pesananmu.'
                : tab === 'alamat'
                  ? 'Alamat yang tersimpan dapat dipilih saat checkout.'
                  : tab === 'poin'
                    ? 'Tukar poin saat belanja dan lihat riwayatnya.'
                    : 'Kelola nama dan nomor HP akunmu.'}
          </p>
        </div>
        <Link href="/catalog/" className="customer-shop-link">
          Lihat koleksi <ArrowRight size={16} />
        </Link>
      </div>

      {tab === 'ringkasan' && (
        <>
          <div className="customer-grid">
            <section className="customer-panel customer-loyalty-card">
              <Gem size={25} />
              <h2>L’MOR Points</h2>
              <strong>{number.format(balance)}</strong>
              <p>1 poin = Rp 1 saat checkout.</p>
              <Link href={accountURL('poin')}>
                Lihat poin <ArrowRight size={16} />
              </Link>
            </section>
            <section className="customer-panel">
              <ClipboardList size={23} />
              <h2>Pesanan aktif</h2>
              <strong className="customer-big">{number.format(pending)}</strong>
              <p>Pesanan yang menunggu pembayaran atau pemeriksaan.</p>
              <Link href={accountURL('pesanan')}>
                Buka riwayat <ArrowRight size={16} />
              </Link>
            </section>
          </div>
          {!user.phone && (
            <p className="customer-notice">
              <Link href={accountURL('profil')}>Lengkapi nomor HP</Link> sebelum
              melakukan checkout.
            </p>
          )}
        </>
      )}

      {tab === 'pesanan' && (
        <section className="customer-panel">
          {orders.length ? (
            <ul className="customer-list">
              {orders.map((order) => (
                <li key={order.id}>
                  <button type="button" onClick={() => setOrderID(order.id)}>
                    <span>
                      <strong>#{order.id.slice(0, 8).toUpperCase()}</strong>
                      <small>
                        {date.format(order.created)} · {orderLabel(order)}
                      </small>
                    </span>
                    <span>
                      {money(order.total)}
                      <ChevronRight size={17} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              Belum ada pesanan. <Link href="/catalog/">Jelajahi koleksi</Link>
            </p>
          )}
        </section>
      )}

      {tab === 'alamat' && (
        <section className="customer-panel">
          <div className="customer-section-head">
            <h2>Alamat tersimpan</h2>
            <button
              type="button"
              className="btn btn-dark"
              onClick={() => setEditing('new')}
            >
              <Plus size={15} /> Tambah alamat
            </button>
          </div>
          {!addresses.length ? (
            <p>Belum ada alamat tersimpan.</p>
          ) : (
            <ul className="customer-addresses">
              {addresses.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.label}</strong>
                    {item.default && (
                      <span className="customer-tag">Utama</span>
                    )}
                  </div>
                  <p>
                    {item.recipient} · {item.phone}
                  </p>
                  <address>
                    {item.street}, {item.city} {item.postcode}
                  </address>
                  <div className="customer-actions">
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => setEditing(item)}
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => setRemoving(item)}
                    >
                      Hapus
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === 'poin' && (
        <>
          <section className="customer-panel customer-loyalty-card">
            <Gem size={26} />
            <h2>Saldo yang bisa dipakai</h2>
            <strong>{number.format(balance)} poin</strong>
            <p>
              Setiap Rp 100 yang dibayar untuk produk memberi 1 poin setelah
              pembayaran terverifikasi. Poin dapat dipakai untuk produk dengan
              nilai Rp 1 per poin.
            </p>
            {loyalty.balance < 0 && (
              <p>
                Penyesuaian saldo {number.format(loyalty.balance)} poin. Poin
                berikutnya akan menutup saldo tersebut.
              </p>
            )}
          </section>
          <section className="customer-panel">
            <h2>Aktivitas poin</h2>
            {loyalty.entries.length ? (
              <ul className="customer-lines">
                {loyalty.entries.map((row, index) => (
                  <li key={`${row.order}-${row.action}-${index}`}>
                    <div>
                      <strong>{pointLabels[row.action]}</strong>
                      <small>
                        {date.format(row.created)} · #
                        {row.order.slice(0, 8).toUpperCase()}
                      </small>
                    </div>
                    <strong>
                      {row.amount > 0 ? '+' : ''}
                      {number.format(row.amount)}
                    </strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Belum ada aktivitas poin.</p>
            )}
          </section>
        </>
      )}

      {tab === 'profil' && (
        <section className="customer-panel customer-profile">
          <h2>Informasi pelanggan</h2>
          <ActionForm
            action="customer-profile"
            label="Simpan profil"
            successMessage="Profil tersimpan."
          >
            <label>
              Nama lengkap
              <input
                name="name"
                defaultValue={user.name}
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
              />
            </label>
            <label>
              Email akun
              <input type="email" value={user.email} readOnly />
            </label>
            <label>
              Nomor HP
              <input
                name="phone"
                type="tel"
                defaultValue={user.phone}
                required
                minLength={8}
                maxLength={24}
                autoComplete="tel"
              />
            </label>
          </ActionForm>
          <Logout />
        </section>
      )}

      {editing && (
        <Dialog
          title={address ? 'Ubah alamat' : 'Tambah alamat'}
          onClose={() => setEditing(null)}
        >
          <ActionForm
            action="customer-address"
            label="Simpan alamat"
            after={() => setEditing(null)}
            payload={(form) => ({
              ...Object.fromEntries(
                [...form].filter(([key]) => key !== 'default'),
              ),
              id: address?.id ?? '',
              default: form.has('default'),
            })}
          >
            <label>
              Label alamat
              <input
                name="label"
                required
                maxLength={32}
                placeholder="Rumah atau kantor"
                defaultValue={address?.label}
              />
            </label>
            <AddressFields
              address={address ?? undefined}
              name={user.name}
              phone={user.phone}
            />
            <label className="commerce-check">
              <input
                type="checkbox"
                name="default"
                defaultChecked={address?.default}
              />{' '}
              Jadikan alamat utama
            </label>
          </ActionForm>
        </Dialog>
      )}
      {removing && (
        <Dialog title="Hapus alamat?" onClose={() => setRemoving(null)}>
          <p>{removing.label} akan dihapus dari daftar alamatmu.</p>
          <ActionForm
            action="customer-address"
            label="Hapus alamat"
            after={() => setRemoving(null)}
            payload={() => ({ id: removing.id, remove: true })}
          />
        </Dialog>
      )}
      {active && (
        <Dialog
          title={`Pesanan #${active.id.slice(0, 8).toUpperCase()}`}
          onClose={() => setOrderID('')}
        >
          <OrderDetail order={active} />
        </Dialog>
      )}

      <nav className="customer-dock" aria-label="Navigasi akun pelanggan">
        {tabs.map(({ id, label, icon: TabIcon }) => (
          <Link
            key={id}
            href={accountURL(id)}
            aria-current={tab === id ? 'page' : undefined}
          >
            <TabIcon size={19} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </main>
  )
}
