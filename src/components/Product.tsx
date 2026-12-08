'use client'

import { money, number, salePrice } from '../price'
import { useState } from 'react'
import { ArrowRight, Heart, Plus, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { imageUrl, sizes, type Product, type Size } from '../data'
import { translateText as t, useLocale } from '../i18n'
import { useStore } from '../state'
import Dialog from './Dialog'

function SaveButton({ product }: { product: Product }) {
  const { state, favorite, pending } = useStore()
  const saved = state.favorites.includes(product.id)
  const label = saved
    ? `Hapus ${product.name} dari favorit`
    : `Simpan ${product.name} ke favorit`
  return (
    <button
      type="button"
      className="favorite-btn icon-btn"
      aria-pressed={saved}
      disabled={pending}
      aria-label={t(label)}
      onClick={() => favorite(product.id)}
    >
      <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}

export function ProductCard({
  product,
  onOpen,
}: {
  product: Product
  onOpen?: (product: Product) => void
}) {
  useLocale()
  const url = `/product/${product.id}`
  return (
    <article className="product-card">
      <div className="product-visual">
        <Link className="product-image-btn" href={url}>
          <img
            src={imageUrl(product)}
            alt={t(product.name)}
            width="660"
            height="792"
            loading="lazy"
            decoding="async"
          />
        </Link>
        {product.badge === 'NEW' && (
          <span className="product-badge">{t('Terbaru')}</span>
        )}
        <SaveButton product={product} />
        {onOpen && (
          <button
            className="quick-view icon-btn"
            aria-label={t('Lihat detail')}
            title={t('Lihat detail')}
            onClick={() => onOpen(product)}
          >
            <Plus size={18} />
          </button>
        )}
      </div>
      <div className="product-caption">
        <h3>
          <Link href={url}>{t(product.name)}</Link>
        </h3>
        <span className="product-price">
          {money(salePrice(product))}
          {product.discount && <s>{money(product.price)}</s>}
        </span>
      </div>
      <div className="product-meta">
        <span>{t(product.fit)}</span>
        <div
          className="mini-swatches"
          role="img"
          aria-label={t(`${product.colors.length} pilihan warna`)}
        >
          {product.colors.map((color) => (
            <i key={color.name} style={{ background: color.hex }} />
          ))}
        </div>
      </div>
    </article>
  )
}

export function ProductDialog({
  product,
  onClose,
}: {
  product: Product
  onClose: () => void
}) {
  return (
    <Dialog title={t(product.name)} onClose={onClose} wide>
      <ProductForm product={product} onAdd={onClose} />
    </Dialog>
  )
}

type Stock = { color: number; size: string; quantity: number }
export function ProductDetails({
  product,
  products,
  stock,
}: {
  product: Product
  products: Product[]
  stock: Stock[]
}) {
  useLocale()
  const paired = products
    .filter((item) => item.category !== product.category)
    .slice(0, 3)
  return (
    <main className="shell product-page">
      <div className="breadcrumbs">
        <Link href="/">{t('Beranda')}</Link>
        <span aria-hidden="true">/</span>
        <Link href="/catalog">{t('Koleksi')}</Link>
        <span aria-hidden="true">/</span>
        <span>{t(product.name)}</span>
      </div>
      <ProductForm product={product} stock={stock} />
      <section className="pairing">
        <div className="section-heading">
          <h2>{t('Padukan dengan')}</h2>
        </div>
        <div className="catalog-grid">
          {paired.map((piece) => (
            <ProductCard key={piece.id} product={piece} />
          ))}
        </div>
      </section>
    </main>
  )
}

function ProductForm({
  product,
  onAdd,
  stock,
}: {
  product: Product
  onAdd?: () => void
  stock?: Stock[]
}) {
  useLocale()
  const { add, pending, error } = useStore()
  const [color, setColor] = useState(0)
  const [size, setSize] = useState<Size>('M')
  const [added, setAdded] = useState(false)
  const currentColor = product.colors[color]
  const quantity =
    stock?.find((item) => item.color === color && item.size === size)
      ?.quantity ?? 0
  return (
    <div className="product-detail">
      <div className="detail-photo">
        <img
          src={imageUrl(product)}
          alt={t(product.name)}
          width="660"
          height="792"
          decoding="async"
        />
      </div>
      <div className="detail-content">
        {!onAdd && (
          <>
            <p className="eyebrow" lang="en">
              The Everyday Edit
            </p>
            <h1>{t(product.name)}</h1>
          </>
        )}
        <p className="detail-price product-price">
          {money(salePrice(product))}
          {product.discount && <s>{money(product.price)}</s>}
        </p>
        <p className="muted">{t(product.description)}</p>
        <dl className="detail-specs">
          <div>
            <dt>{t('Potongan')}</dt>
            <dd>{t(product.fit)}</dd>
          </div>
          <div>
            <dt>{t('Bahan')}</dt>
            <dd>{t(product.material)}</dd>
          </div>
        </dl>
        <fieldset>
          <legend>
            {t('Warna')} <span>{t(currentColor.name)}</span>
          </legend>
          <div className="swatches">
            {product.colors.map((option, index) => (
              <button
                type="button"
                key={option.name}
                className="swatch"
                style={{ background: option.hex }}
                title={t(option.name)}
                aria-label={t(option.name)}
                aria-pressed={color === index}
                onClick={() => {
                  setColor(index)
                  setAdded(false)
                }}
              />
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{t('Ukuran')}</legend>
          <div className="size-options">
            {sizes.map((option) => (
              <button
                type="button"
                key={option}
                aria-pressed={size === option}
                onClick={() => {
                  setSize(option)
                  setAdded(false)
                }}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
        {stock && (
          <p>
            {quantity
              ? `Stok tersedia: ${number.format(quantity)}`
              : 'Varian habis'}
          </p>
        )}
        <div className="product-actions">
          <button
            type="button"
            className="btn btn-dark"
            disabled={pending || (Boolean(stock) && quantity === 0)}
            onClick={() => {
              void add({ id: product.id, color, size, quantity: 1 }).then(
                (success) => {
                  if (success) {
                    setAdded(true)
                    onAdd?.()
                  }
                },
              )
            }}
          >
            <ShoppingBag size={17} /> {t('Tambah ke bag')}
          </button>
          <SaveButton product={product} />
        </div>
        {error && <p role="alert">{error}</p>}
        {added && !onAdd && (
          <Link className="text-link" href="/cart">
            {t('Lihat shopping bag')} <ArrowRight size={15} />
          </Link>
        )}
        {onAdd && (
          <Link
            className="text-link"
            href={`/product/${product.id}`}
            onClick={onAdd}
          >
            {t('Buka halaman produk')} <ArrowRight size={15} />
          </Link>
        )}
        <details className="size-guide">
          <summary>{t('Panduan ukuran')}</summary>
          <SizeGuide />
        </details>
        <p className="tiny muted">
          {t(
            'Foto, harga, dan ukuran pada koleksi ini masih berupa referensi.',
          )}
        </p>
      </div>
    </div>
  )
}

export function SizeGuide() {
  useLocale()
  return (
    <table>
      <caption>{t('Panduan ilustratif (cm)')}</caption>
      <thead>
        <tr>
          <th scope="col">{t('Ukuran')}</th>
          <th scope="col">{t('Dada')}</th>
          <th scope="col">{t('Pinggang')}</th>
        </tr>
      </thead>
      <tbody>
        {sizes.map((size, index) => (
          <tr key={size}>
            <th scope="row">{size}</th>
            <td>
              {82 + index * 6}–{87 + index * 6}
            </td>
            <td>
              {62 + index * 6}–{67 + index * 6}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
