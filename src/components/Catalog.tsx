'use client'

import { money, number, salePrice } from '../price'
import { Suspense, useEffect, useRef, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { type Product } from '../data'
import { translateText as t, useLocale } from '../i18n'
import { useStore } from '../state'
import { ProductCard, ProductDialog } from './Product'

const categories = [
  ['all', 'Semua'],
  ['tops', 'Baju'],
  ['bottoms', 'Celana'],
]

function CatalogQuery({ onChange }: { onChange: (query: string) => void }) {
  const query = useSearchParams().toString()
  useEffect(() => onChange(query), [onChange, query])
  return null
}

export default function Catalog({ products }: { products: Product[] }) {
  useLocale()
  const { state } = useStore()
  const [locationQuery, setLocationQuery] = useState('')
  const params = new URLSearchParams(locationQuery)
  function writeQuery(next: URLSearchParams, replace = false) {
    const query = next.toString()
    if (query === locationQuery) return
    const target = window.location.pathname + (query ? `?${query}` : '')
    if (replace) window.history.replaceState(null, '', target)
    else window.history.pushState(null, '', target)
    setLocationQuery(query)
  }
  const [filters, showFilters] = useState(false)
  const [visible, setVisible] = useState(9)
  const [detail, setDetail] = useState<Product | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const category = params.get('category') ?? 'all'
  const gender = params.get('fit') ?? 'all'
  const query = params.get('q') ?? ''
  const sort = params.get('sort') ?? 'featured'
  const maximumPrice = products.reduce(
    (max, item) => Math.max(max, salePrice(item)),
    0,
  )
  const maxPrice = Number(params.get('max')) || maximumPrice
  const savedOnly = params.get('saved') === '1'
  const shouldFocus = params.get('search') === '1'

  useEffect(() => {
    if (shouldFocus) searchRef.current?.focus()
  }, [shouldFocus])
  useEffect(
    () => setVisible(9),
    [category, gender, query, sort, maxPrice, savedOnly],
  )

  function update(key: string, value: string, replace = false) {
    const next = new URLSearchParams(window.location.search)
    if (value) next.set(key, value)
    else next.delete(key)
    writeQuery(next, replace)
  }

  const filtered = products
    .filter(
      (product) =>
        (category === 'all' || category === product.category) &&
        (gender === 'all' ||
          product.gender === gender ||
          product.gender === 'unisex') &&
        salePrice(product) <= maxPrice &&
        (!savedOnly || state.favorites.includes(product.id)) &&
        [
          product.name,
          t(product.name),
          product.material,
          t(product.material),
          t(product.fit),
          ...product.colors.flatMap(({ name }) => [name, t(name)]),
          product.category === 'tops'
            ? 'baju kaos kemeja tops shirt 上装 衬衫'
            : 'celana bottoms trousers 下装 长裤',
        ]
          .join(' ')
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((first, second) => {
      if (sort === 'price-low') return salePrice(first) - salePrice(second)
      if (sort === 'price-high') return salePrice(second) - salePrice(first)
      if (sort === 'new')
        return Number(second.badge === 'NEW') - Number(first.badge === 'NEW')
      return 0
    })

  return (
    <main className="shell catalog-page">
      <Suspense fallback={null}>
        <CatalogQuery onChange={setLocationQuery} />
      </Suspense>
      <div className="breadcrumbs">
        <Link href="/">{t('Beranda')}</Link>
        <span aria-hidden="true">/</span>
        <span>{t(savedOnly ? 'Favorit' : 'Koleksi')}</span>
      </div>
      <div className="page-heading">
        <h1>{t(savedOnly ? 'Favorit saya' : 'Koleksi')}</h1>
        <p>
          {t(
            savedOnly
              ? 'Simpan yang kamu suka. Kembali kapan saja.'
              : 'Pilih berdasarkan potongan, bahan, atau warna favoritmu.',
          )}
        </p>
      </div>
      <div className="catalog-toolbar">
        <div
          className="catalog-categories"
          aria-label={t('Kategori')}
          role="group"
        >
          {categories.map(([id, label]) => (
            <button
              key={id}
              aria-pressed={category === id}
              onClick={() => update('category', id === 'all' ? '' : id)}
            >
              {t(label)}
            </button>
          ))}
        </div>
        <div className="catalog-tools">
          <div className="search-field">
            <Search size={17} />
            <input
              ref={searchRef}
              type="text"
              aria-label={t('Cari produk')}
              placeholder={t('Cari koleksi…')}
              value={query}
              onChange={(event) => update('q', event.target.value, true)}
            />
            {query && (
              <button
                className="icon-btn"
                aria-label={t('Hapus pencarian')}
                onClick={() => {
                  update('q', '', true)
                  searchRef.current?.focus()
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>
          <button
            className="btn btn-outline filter-toggle"
            aria-expanded={filters}
            aria-controls="catalog-filters"
            onClick={() => showFilters(!filters)}
          >
            <SlidersHorizontal size={16} /> {t('Filter')}
          </button>
          <select
            className="sort-select"
            aria-label={t('Urutkan koleksi')}
            value={sort}
            onChange={(event) => update('sort', event.target.value)}
          >
            <option value="featured">{t('Pilihan L’MOR')}</option>
            <option value="new">{t('Terbaru')}</option>
            <option value="price-low">{t('Harga terendah')}</option>
            <option value="price-high">{t('Harga tertinggi')}</option>
          </select>
        </div>
      </div>
      <div className="catalog-filters" id="catalog-filters" hidden={!filters}>
        <label>
          {t('Untuk siapa?')}
          <select
            value={gender}
            onChange={(event) => update('fit', event.target.value)}
          >
            <option value="all">{t('Semua model')}</option>
            <option value="male">{t('Male + Unisex')}</option>
            <option value="female">{t('Female + Unisex')}</option>
          </select>
        </label>
        <label>
          {t('Harga maksimal')} <strong>{money(maxPrice)}</strong>
          <input
            type="range"
            min="180000"
            max={maximumPrice}
            step="10000"
            value={maxPrice}
            onChange={(event) => update('max', event.target.value, true)}
          />
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={savedOnly}
            onChange={(event) =>
              update('saved', event.target.checked ? '1' : '')
            }
          />{' '}
          {t('Hanya favorit saya')}
        </label>
        <button
          className="text-link"
          onClick={() => writeQuery(new URLSearchParams())}
        >
          {t('Reset')}
        </button>
      </div>
      <p className="results-heading" aria-live="polite">
        {t(`${number.format(filtered.length)} produk`)}
      </p>
      {filtered.length ? (
        <>
          <div className="catalog-grid">
            {filtered.slice(0, visible).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={setDetail}
              />
            ))}
          </div>
          {visible < filtered.length && (
            <div className="load-more">
              <button
                className="btn btn-outline"
                onClick={() => setVisible((count) => count + 9)}
              >
                {t('Lihat lebih banyak')}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <h2>
            {t(
              savedOnly
                ? 'Belum ada produk yang cocok di favorit.'
                : 'Belum ketemu yang pas.',
            )}
          </h2>
          <button
            className="btn btn-dark"
            onClick={() => writeQuery(new URLSearchParams())}
          >
            {t('Lihat semua koleksi')}
          </button>
        </div>
      )}
      {detail && (
        <ProductDialog
          key={detail.id}
          product={detail}
          onClose={() => setDetail(null)}
        />
      )}
    </main>
  )
}
