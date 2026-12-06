'use client'

import { money } from '../price'
import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import {
  Check,
  Download,
  Heart,
  Info,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react'
import { imageUrl, productById } from '../data'
import { useLocale, translateNode as tn, translateText as tt } from '../i18n'
import { itemKey, totals, useStore } from '../state'
import Dialog from './Dialog'

export default function Cart() {
  useLocale()
  const { state, updateQuantity, favorite } = useStore(),
    [code, setCode] = useState(''),
    [coupon, setCoupon] = useState(''),
    [couponError, setCouponError] = useState(''),
    [checkout, setCheckout] = useState(false)
  const bill = totals(state.cart, coupon),
    count = state.cart.reduce((n, x) => n + x.quantity, 0)
  const applyCoupon = (e: FormEvent) => {
    e.preventDefault()
    if (code.trim().toUpperCase() === 'LMOR10') {
      setCoupon('LMOR10')
      setCouponError('')
    } else {
      setCouponError('Kode belum cocok. Coba LMOR10 untuk diskon demo 10%.')
    }
  }
  const download = () => {
    const lines = [
      tt('L’MOR - Ringkasan Bag (DEMO)'),
      new Date().toLocaleString(document.documentElement.lang),
      '',
      ...state.cart.map((x) => {
        const p = productById(x.id)!
        return `${tt(p.name)} / ${tt(p.colors[x.color].name)} / ${x.size} × ${x.quantity}: ${money(p.price * x.quantity)}`
      }),
      '',
      `${tt('Subtotal')}: ${money(bill.subtotal)}`,
      `${tt('Diskon')}: ${money(bill.discount)}`,
      `${tt('Pengiriman demo')}: ${money(bill.shipping)}`,
      `${tt('Total demo')}: ${money(bill.total)}`,
      '',
      tt(
        'Ini hanya ringkasan lokal, bukan pesanan atau bukti pembayaran. Tidak ada transaksi yang dilakukan.',
      ),
    ]
    const url = URL.createObjectURL(
        new Blob([lines.join('\n')], {
          type: 'text/plain;charset=utf-8',
        }),
      ),
      a = document.createElement('a')
    a.href = url
    a.download = 'LMOR-bag-demo.txt'
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <main className="cart-page">
      <div className="breadcrumbs">
        <Link href="/">{tn('Beranda')}</Link>
        <span>{tn('/')}</span>
        <span>{tn('Shopping bag')}</span>
      </div>
      <div className="cart-title">
        <div>
          <h1>
            {tn('Your bag')}
            <span>{tn('.')}</span>
            <sup>{tn(count.toString().padStart(2, '0'))}</sup>
          </h1>
        </div>
        <Link className="text-link" href="/catalog">
          {tn('Lanjut eksplorasi ')}
          <Plus size={15} />
        </Link>
      </div>
      {tn(
        !state.cart.length ? (
          <div className="empty-state empty-cart">
            <div className="empty-bag">
              <ShoppingBag size={52} />
              <span>{tn('\u2733')}</span>
            </div>
            <h2>{tn('A little room for your next look.')}</h2>
            <p>
              {tn(
                'Bag kamu masih kosong. Temukan pieces yang terasa kamu banget.',
              )}
            </p>
            <div>
              <Link className="btn btn-dark" href="/catalog">
                {tn('Jelajahi koleksi')}
              </Link>
            </div>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-main">
              <div className="shipping-progress">
                <div>
                  <Truck size={19} />
                  <p>
                    {tn(
                      bill.subtotal >= 500000 ? (
                        <>
                          <strong>{tn('Your bag gets a little extra.')}</strong>
                          {tn(' Gratis ongkir demo sudah aktif!')}
                        </>
                      ) : (
                        <>
                          {tn('Tambah ')}
                          <strong>{tn(money(500000 - bill.subtotal))}</strong>
                          {tn(' ')}
                          {tn('lagi untuk gratis ongkir demo.')}
                        </>
                      ),
                    )}
                  </p>
                  {tn(bill.subtotal >= 500000 && <Check size={18} />)}
                </div>
                <div className="progress-track">
                  <span
                    style={{
                      width: `${Math.min(100, (bill.subtotal / 500000) * 100)}%`,
                    }}
                  />
                </div>
              </div>
              <div className="cart-table-head">
                <span>{tn('PIECES IN YOUR BAG')}</span>
                <span>{tn('JUMLAH / TOTAL')}</span>
              </div>
              <div className="cart-items">
                {tn(
                  state.cart.map((item) => {
                    const product = productById(item.id)!,
                      key = itemKey(item)
                    return (
                      <article className="cart-item" key={key}>
                        <Link
                          href={`/product/${product.id}`}
                          className="cart-photo"
                        >
                          <img
                            src={imageUrl(product)}
                            alt={tt(product.name)}
                            width="140"
                            height="180"
                          />
                        </Link>
                        <div className="cart-item-content">
                          <div className="cart-item-top">
                            <div>
                              <span className="eyebrow">
                                {tn(
                                  product.category === 'tops'
                                    ? 'TOPS'
                                    : 'BOTTOMS',
                                )}
                                {tn(' /')}
                                {tn(' ')}
                                {tn(product.fit)}
                              </span>
                              <h2>
                                <Link href={`/product/${product.id}`}>
                                  {tt(product.name)}
                                </Link>
                              </h2>
                            </div>
                            <button
                              className="icon-btn"
                              aria-label={tt(`Hapus ${product.name}`)}
                              onClick={() => updateQuantity(key, 0)}
                            >
                              <X size={17} />
                            </button>
                          </div>
                          <div className="cart-variant">
                            <i
                              style={{
                                background: product.colors[item.color].hex,
                              }}
                            />
                            <span>{tn(product.colors[item.color].name)}</span>
                            <span className="variant-divider" />
                            {tn('Size ')}
                            {tn(item.size)}
                          </div>
                          <div className="cart-item-bottom">
                            <div className="quantity">
                              <button
                                aria-label={tt(`Kurangi ${product.name}`)}
                                onClick={() =>
                                  updateQuantity(key, item.quantity - 1)
                                }
                              >
                                <Minus size={13} />
                              </button>
                              <span aria-label={tt('Jumlah')}>
                                {tn(item.quantity)}
                              </span>
                              <button
                                disabled={item.quantity >= 20}
                                aria-label={tt(`Tambah ${product.name}`)}
                                onClick={() =>
                                  updateQuantity(key, item.quantity + 1)
                                }
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                            <button
                              className="cart-save"
                              aria-label={tt(`Favoritkan ${product.name}`)}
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
                              <span>{tn('Simpan')}</span>
                            </button>
                            <strong>
                              {tn(money(product.price * item.quantity))}
                            </strong>
                          </div>
                        </div>
                      </article>
                    )
                  }),
                )}
              </div>
              <div className="cart-bottom-note">
                <ShieldCheck size={17} />
                <span>
                  {tn('Bag disimpan di browser ini, siap saat kamu kembali.')}
                </span>
              </div>
            </div>
            <aside className="order-summary">
              <h2>{tn('Ringkasan bag')}</h2>
              <div className="summary-row">
                <span>
                  {tn('Subtotal (')}
                  {tn(count)}
                  {tn(' pieces)')}
                </span>
                <b>{tn(money(bill.subtotal))}</b>
              </div>
              <div className="summary-row">
                <span>{tn('Pengiriman demo')}</span>
                <b className={!bill.shipping ? 'green-text' : ''}>
                  {tn(bill.shipping ? money(bill.shipping) : 'Gratis')}
                </b>
              </div>
              {tn(
                coupon && (
                  <div className="summary-row discount-row">
                    <span>
                      {tn('LMOR10')}
                      {tn(' ')}
                      <button
                        aria-label={tt('Hapus kupon')}
                        onClick={() => {
                          setCoupon('')
                          setCode('')
                        }}
                      >
                        <X size={12} />
                      </button>
                    </span>
                    <b>
                      {tn('\u2212')}
                      {tn(money(bill.discount))}
                    </b>
                  </div>
                ),
              )}
              <form className="coupon-form" onSubmit={applyCoupon}>
                <label htmlFor="coupon">
                  {tn('A little treat? Pakai kode promo.')}
                </label>
                <div>
                  <input
                    id="coupon"
                    placeholder={tt('Coba LMOR10')}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                  <button type="submit">{tn('Pakai')}</button>
                </div>
                {tn(
                  couponError && (
                    <p className="error-text" role="alert">
                      {tn(couponError)}
                    </p>
                  ),
                )}
                {tn(
                  coupon && (
                    <p className="success-text" role="status">
                      <Check size={13} />
                      {tn(' Diskon demo 10% aktif.')}
                    </p>
                  ),
                )}
              </form>
              <div className="summary-total">
                <span>{tn('Total')}</span>
                <strong>{tn(money(bill.total))}</strong>
              </div>
              <button
                className="btn btn-dark full"
                onClick={() => setCheckout(true)}
              >
                <ShoppingBag size={17} />
                {tn(' Lanjut ke checkout')}
              </button>
              <p className="checkout-note">
                <Info size={13} />
                {tn(' Demo checkout. Belum ada transaksi atau pembayaran.')}
              </p>
              <div className="summary-benefits">
                <span>
                  <Package size={15} />
                  {tn(' Pilihanmu, tersimpan lokal')}
                </span>
                <span>
                  <Truck size={15} />
                  {tn(' Gratis ongkir demo mulai Rp 500.000')}
                </span>
              </div>
            </aside>
          </div>
        ),
      )}
      {tn(
        checkout && (
          <Dialog
            title={tt('Looking good. Almost yours.')}
            onClose={() => setCheckout(false)}
          >
            <div className="checkout-demo">
              <div className="checkout-demo-icon">
                <ShoppingBag size={35} />
              </div>
              <h3>{tn('Your next look, on the list.')}</h3>
              <p>
                {tn('Bag kamu berisi ')}
                {tn(count)}
                {tn(' pieces dengan total demo')}
                {tn(' ')}
                <strong>{tn(money(bill.total))}</strong>
                {tn('.')}
              </p>
              <div className="soft-notice">
                <Info size={19} />
                <p>
                  {tn(
                    'Ini website demo tanpa database. Checkout belum terhubung ke sistem pesanan, pengiriman, atau pembayaran. Tidak ada transaksi yang dilakukan.',
                  )}
                </p>
              </div>
              <button className="btn btn-dark full" onClick={download}>
                <Download size={17} />
                {tn(' Unduh ringkasan bag')}
              </button>
              <button className="text-link" onClick={() => setCheckout(false)}>
                {tn('Kembali ke bag')}
              </button>
            </div>
          </Dialog>
        ),
      )}
    </main>
  )
}
