'use client'

import { useEffect, useState, type ReactNode } from 'react'
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  isLocale,
  loadSavedLocale,
  setLocale,
  translateText as t,
  useLocale,
} from './i18n'
import { StoreProvider, useStore } from './state'
import Dialog from './components/Dialog'
import {
  collectionPaths,
  collections,
  normalizePath,
  programPaths,
  programs,
} from './discovery'

const primaryLinks = [
  ['/catalog', 'Koleksi'],
  ['/lookbook', 'Lookbook'],
  ['/about', 'Tentang L’MOR'],
]

function Header() {
  const locale = useLocale()
  const { state } = useStore()
  const key = normalizePath(usePathname())
  const [openMenuAt, setOpenMenuAt] = useState<string | null>(null)
  const menu = openMenuAt === key
  const [partnersAt, setPartnersAt] = useState<string | null>(null)
  const partnersOpen = partnersAt === key
  const count = state.cart.reduce((total, item) => total + item.quantity, 0)
  return (
    <header
      className="header"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        if (partnersOpen) {
          setPartnersAt(null)
          document.getElementById('partners-toggle')?.focus()
        } else if (menu) {
          setOpenMenuAt(null)
          document.getElementById('menu-toggle')?.focus()
        }
      }}
    >
      <button
        id="menu-toggle"
        className="icon-btn menu-toggle"
        aria-label={t(menu ? 'Tutup navigasi' : 'Buka navigasi')}
        aria-expanded={menu}
        aria-controls="primary-nav"
        onClick={() => setOpenMenuAt(menu ? null : key)}
      >
        {menu ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav
        id="primary-nav"
        className={menu ? 'nav open' : 'nav'}
        aria-label={t('Navigasi utama')}
      >
        {primaryLinks.map(([url, label]) => (
          <Link
            key={url}
            href={url}
            aria-current={key === url ? 'page' : undefined}
            onClick={() => setOpenMenuAt(null)}
          >
            {t(label)}
          </Link>
        ))}
        <div
          className="nav-partners"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setPartnersAt(null)
          }}
        >
          <button
            id="partners-toggle"
            type="button"
            aria-expanded={partnersOpen}
            aria-controls="partner-links"
            onClick={() => setPartnersAt(partnersOpen ? null : key)}
          >
            {t('Kemitraan')} <ChevronDown size={13} aria-hidden="true" />
          </button>
          <div
            id="partner-links"
            className="partner-links"
            data-open={partnersOpen}
          >
            {programPaths.map((path) => (
              <Link
                key={path}
                href={path}
                aria-current={key === path ? 'page' : undefined}
                onClick={() => {
                  setOpenMenuAt(null)
                  setPartnersAt(null)
                }}
              >
                {t(programs[path].name)}
              </Link>
            ))}
          </div>
        </div>
        <Link
          className="mobile-favorites"
          href="/catalog?saved=1"
          onClick={() => setOpenMenuAt(null)}
        >
          {t('Favorit saya')}
        </Link>
      </nav>
      <Link className="wordmark" href="/" aria-label={t('L’MOR beranda')}>
        L’MOR
      </Link>
      <div className="header-actions">
        <select
          className="language-select"
          aria-label={t('Bahasa')}
          value={locale}
          onChange={(event) => {
            if (isLocale(event.target.value)) setLocale(event.target.value)
          }}
        >
          <option value="id">ID</option>
          <option value="en">EN</option>
          <option value="zh">中文</option>
        </select>
        <Link
          className="icon-btn search-nav"
          href="/catalog?search=1"
          aria-label={t('Cari koleksi')}
        >
          <Search size={18} />
        </Link>
        <Link
          className="icon-btn favorites-nav"
          href="/catalog?saved=1"
          aria-label={t(`Favorit, ${state.favorites.length} produk`)}
        >
          <Heart size={19} />
        </Link>
        <Link
          className="bag-link icon-btn"
          href="/cart"
          aria-label={t(`Shopping bag, ${count} produk`)}
        >
          <ShoppingBag size={19} />
          <span>{count}</span>
        </Link>
      </div>
    </header>
  )
}

const help = [
  [
    'Pengiriman',
    'Estimasi pengiriman di bag menggunakan tarif demo. Pemesanan dan pengiriman belum tersedia.',
  ],
  [
    'Penukaran & retur',
    'Penukaran dan retur akan tersedia setelah pemesanan dibuka.',
  ],
  [
    'Privasi',
    'Favorit dan isi bag disimpan di browser ini. Kamu bisa menghapusnya melalui pengaturan data situs.',
  ],
]

function Footer() {
  useLocale()
  const [active, setActive] = useState<number | null>(null)
  return (
    <footer className="footer">
      <div className="footer-main shell">
        <div>
          <Link
            href="/"
            className="footer-mark"
            aria-label={t('L’MOR beranda')}
          >
            L’MOR
          </Link>
          <p>{t('Pakaian untuk ritme sehari-hari.')}</p>
        </div>
        <div className="footer-links">
          <div>
            <h2>{t('Jelajahi')}</h2>
            {primaryLinks.map(([url, label]) => (
              <Link key={url} href={url}>
                {t(label)}
              </Link>
            ))}
          </div>
          <div>
            <h2>{t('Kemitraan')}</h2>
            {programPaths.map((path) => (
              <Link key={path} href={path}>
                {t(programs[path].name)}
              </Link>
            ))}
          </div>
          <div>
            <h2>{t('Bantuan')}</h2>
            {help.map(([label], i) => (
              <button key={label} onClick={() => setActive(i)}>
                {t(label)}
              </button>
            ))}
          </div>
          <div>
            <h2>{t('Kategori')}</h2>
            {collectionPaths.map((path) => (
              <Link key={path} href={path}>
                {t(collections[path].name)}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="footer-bottom shell">
        <span>© {new Date().getFullYear()} L’MOR</span>
        <button onClick={() => window.scrollTo(0, 0)}>
          {t('Kembali ke atas')} <ArrowUpRight size={14} />
        </button>
      </div>
      {active !== null && (
        <Dialog title={t(help[active][0])} onClose={() => setActive(null)}>
          <p className="info-copy">{t(help[active][1])}</p>
        </Dialog>
      )}
    </footer>
  )
}

export default function Storefront({ children }: { children: ReactNode }) {
  useLocale()

  useEffect(() => {
    loadSavedLocale()
    const { hash, pathname, search } = window.location
    const legacy = hash.startsWith('#/') ? hash.slice(1) : pathname + search
    const target = new URL(legacy, window.location.origin)
    if (target.origin !== window.location.origin) return
    if (target.pathname === '/' && target.searchParams.has('studio'))
      target.pathname = '/lookbook/'
    else if (target.pathname === '/' && target.searchParams.has('about'))
      target.pathname = '/about/'
    else if (!hash.startsWith('#/')) return
    else {
      window.location.replace(target.pathname + target.search + target.hash)
      return
    }
    window.location.replace(target.pathname)
  }, [])

  return (
    <StoreProvider>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main-content')?.focus()
        }}
      >
        {t('Lewati ke konten')}
      </a>
      <Header />
      <div id="main-content" tabIndex={-1}>
        {children}
      </div>
      <Footer />
    </StoreProvider>
  )
}
