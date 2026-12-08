'use client'

import { useState, useRef } from 'react'
import { Heart, Info, Minus, Plus, ShoppingBag, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { imageUrl } from '../data'
import { translateText as t, useLocale } from '../i18n'
import { money, number, salePrice } from '../price'
import { itemKey, useStore } from '../state'
import { ActionForm } from './CommerceForms'
import Dialog from './Dialog'
import { AddressFields } from './AddressFields'
import type { SavedAddress, User } from '../server/api'

export default function Cart({
  user,
  addresses = [],
  balance = 0,
}: {
  user?: User
  addresses?: SavedAddress[]
  balance?: number
}) {
  useLocale()
  const { state, updateQuantity, favorite, pending, error } = useStore()
  const checkout = useRef({ signature: '', id: '' })
  const [editing, setEditing] = useState(false)
  const [addressID, setAddressID] = useState(
    addresses.find((address) => address.default)?.id ?? addresses[0]?.id ?? '',
  )
  const [redeem, setRedeem] = useState(false)
  const router = useRouter()
  const lines = state.cart.map((item) => ({
    item,
    product: state.products.find(
      (product) => product.id === item.id && product.colors[item.color],
    ),
  }))
  const count = lines.reduce((sum, { item }) => sum + item.quantity, 0)
  const { subtotal, shipping, unavailable } = state
  const points = redeem ? Math.min(balance, subtotal) : 0

  return (
    <main className="cart-page">
      <div className="breadcrumbs">
        <Link href="/">{t('Beranda')}</Link>
        <span>/</span>
        <span>{t('Shopping bag')}</span>
      </div>
      <div className="cart-title">
        <h1>
          {t('Your bag')}.<sup>{number.format(count).padStart(2, '0')}</sup>
        </h1>
        <Link className="text-link" href="/catalog/">
          {t('Lanjut eksplorasi')} <Plus size={15} />
        </Link>
      </div>
      {error && <p role="alert">{error}</p>}
      {pending && !lines.length ? (
        <p role="status">Memuat bag…</p>
      ) : !lines.length && error ? null : !lines.length ? (
        <div className="empty-state empty-cart">
          <div className="empty-bag">
            <ShoppingBag size={52} />
          </div>
          <h2>{t('A little room for your next look.')}</h2>
          <p>
            {t(
              'Bag kamu masih kosong. Temukan pieces yang terasa kamu banget.',
            )}
          </p>
          <Link className="btn btn-dark" href="/catalog/">
            {t('Jelajahi koleksi')}
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <section>
            <div className="cart-table-head">
              <span>{t('PIECES IN YOUR BAG')}</span>
              <span>{t('JUMLAH / TOTAL')}</span>
            </div>
            <div className="cart-items">
              {lines.map(({ item, product }) => {
                const key = itemKey(item)
                const name = product ? t(product.name) : item.id
                const color = product?.colors[item.color]
                return (
                  <article key={key} className="cart-item">
                    {product ? (
                      <Link
                        href={`/product/${product.id}/`}
                        className="cart-photo"
                      >
                        <img
                          src={imageUrl(product)}
                          alt={name}
                          width="140"
                          height="180"
                        />
                      </Link>
                    ) : (
                      <div className="cart-photo" />
                    )}
                    <div className="cart-item-content">
                      <div className="cart-item-top">
                        <div>
                          {product && (
                            <span className="eyebrow">
                              {t(
                                product.category === 'tops'
                                  ? 'TOPS'
                                  : 'BOTTOMS',
                              )}{' '}
                              / {t(product.fit)}
                            </span>
                          )}
                          <h2>
                            {product ? (
                              <Link href={`/product/${product.id}/`}>
                                {name}
                              </Link>
                            ) : (
                              name
                            )}
                          </h2>
                        </div>
                        <button
                          className="icon-btn"
                          aria-label={t(`Hapus ${name}`)}
                          disabled={pending}
                          onClick={() => updateQuantity(key, 0)}
                        >
                          <X size={17} />
                        </button>
                      </div>
                      <div className="cart-variant">
                        {color ? (
                          <>
                            <i style={{ background: color.hex }} />
                            <span>{t(color.name)}</span>
                            <span className="variant-divider" />
                            {t('Size ')}
                            {item.size}
                          </>
                        ) : (
                          'Varian sudah tidak tersedia. Hapus untuk checkout.'
                        )}
                      </div>
                      <div className="cart-item-bottom">
                        <div className="quantity">
                          <button
                            aria-label={t(`Kurangi ${name}`)}
                            disabled={pending}
                            onClick={() =>
                              updateQuantity(key, item.quantity - 1)
                            }
                          >
                            <Minus size={13} />
                          </button>
                          <span aria-label={t('Jumlah')}>
                            {number.format(item.quantity)}
                          </span>
                          <button
                            aria-label={t(`Tambah ${name}`)}
                            disabled={
                              pending || item.quantity >= 20 || !product
                            }
                            onClick={() =>
                              updateQuantity(key, item.quantity + 1)
                            }
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        {product && (
                          <>
                            <button
                              className="cart-save"
                              aria-label={t(`Favoritkan ${name}`)}
                              aria-pressed={state.favorites.includes(
                                product.id,
                              )}
                              onClick={() => favorite(product.id)}
                            >
                              <Heart
                                size={15}
                                fill={
                                  state.favorites.includes(product.id)
                                    ? 'currentColor'
                                    : 'none'
                                }
                              />
                            </button>
                            <strong>
                              {money(salePrice(product) * item.quantity)}
                            </strong>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
          <aside className="order-summary">
            <h2>{t('Ringkasan belanja')}</h2>
            <div className="summary-row">
              <span>{t('Subtotal')}</span>
              <span>{money(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Ongkir standar</span>
              <span>{money(shipping)}</span>
            </div>
            <div className="summary-total">
              <span>{t('Total')}</span>
              <strong>{money(state.total)}</strong>
            </div>
            {user?.phone ? (
              <button
                className="btn btn-dark full"
                disabled={pending || unavailable}
                onClick={() => setEditing(true)}
              >
                {t('Lanjut ke checkout')}
              </button>
            ) : (
              <Link
                className="btn btn-dark full"
                href={user ? '/account/?tab=profil' : '/account/?from=cart'}
              >
                {user ? 'Lengkapi nomor HP' : 'Masuk untuk checkout'}
              </Link>
            )}
            <p className="checkout-note">
              <Info size={15} /> Pindai QR setelah membuat pesanan, lalu kirim
              konfirmasi pembayaran.
            </p>
          </aside>
        </div>
      )}
      {editing && !unavailable && user?.phone && (
        <Dialog title="Checkout" onClose={() => setEditing(false)}>
          <ActionForm
            action="checkout"
            label="Lanjut ke pembayaran"
            payload={(form) => {
              const address = addressID
                ? undefined
                : Object.fromEntries(
                    [...form].filter(([key]) =>
                      [
                        'recipient',
                        'phone',
                        'city',
                        'postcode',
                        'street',
                      ].includes(key),
                    ),
                  )
              const input = {
                addressID,
                address,
                points,
                items: state.cart,
                total: state.total - points,
              }
              const signature = JSON.stringify(input)
              if (checkout.current.signature !== signature)
                checkout.current = { signature, id: crypto.randomUUID() }
              return { ...input, requestId: checkout.current.id }
            }}
            after={(order) => {
              setEditing(false)
              router.push(`/account/?tab=pesanan&order=${order.id}`)
            }}
          >
            {addresses.length > 0 && (
              <label>
                Alamat pengiriman
                <select
                  value={addressID}
                  onChange={(event) => setAddressID(event.target.value)}
                >
                  {addresses.map((address) => (
                    <option key={address.id} value={address.id}>
                      {address.label} · {address.city}
                      {address.default ? ' (utama)' : ''}
                    </option>
                  ))}
                  <option value="">Masukkan alamat sekali pakai</option>
                </select>
              </label>
            )}
            {addressID ? (
              <address>
                {addresses.find((address) => address.id === addressID)?.street}
              </address>
            ) : (
              <AddressFields phone={user.phone} name={user.name} />
            )}
            {balance > 0 && (
              <label className="commerce-check">
                <input
                  type="checkbox"
                  checked={redeem}
                  onChange={(event) => setRedeem(event.target.checked)}
                />{' '}
                Pakai {number.format(Math.min(balance, subtotal))} poin
              </label>
            )}
            <p>
              <strong>Total pembayaran {money(state.total - points)}</strong>
            </p>
          </ActionForm>
        </Dialog>
      )}
    </main>
  )
}
