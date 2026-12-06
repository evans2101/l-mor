'use client'

import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
const campaign = '/media/campaign.webp'
const campaignSmall = '/media/campaign-small.webp'
const campaignPortrait = '/media/campaign-portrait.webp'
const cottonDetail = '/media/cotton-detail.webp'
const atelier = '/media/atelier.webp'
import { productById } from '../data'
import { translateText as t, useLocale } from '../i18n'
import { ProductCard } from './Product'

const featuredProducts = [
  'oxford-shirt',
  'essential-tee',
  'daily-chino',
  'daily-jacket',
].map((id) => productById(id)!)
const looks = [
  {
    name: 'Akhir pekan',
    description:
      'Kerah terbuka dan denim lurus untuk hari yang berjalan pelan.',
    pieces: ['resort-shirt', 'straight-denim'],
  },
  {
    name: 'Dari pagi ke malam',
    description: 'Oxford yang rapi dengan chino berpotongan lurus.',
    pieces: ['oxford-shirt', 'daily-chino'],
  },
  {
    name: 'Satu lapis lagi',
    description: 'Kaos katun tebal di balik jaket utility yang longgar.',
    pieces: ['essential-tee', 'daily-jacket'],
  },
]

function CampaignImage({ hero = false }: { hero?: boolean }) {
  return (
    <picture className="campaign-picture">
      {hero && (
        <source
          media="(max-width: 700px)"
          srcSet={campaignPortrait}
          width="760"
          height="980"
        />
      )}
      <img
        className="campaign-image"
        src={campaign}
        srcSet={`${campaignSmall} 840w, ${campaign} 1536w`}
        sizes="100vw"
        width="1536"
        height="1024"
        alt={t('Editorial L’MOR dengan kemeja gading dan celana arang')}
        fetchPriority="high"
        loading="eager"
        decoding="async"
      />
    </picture>
  )
}

export function Home() {
  useLocale()
  return (
    <main className="home-page">
      <section className="hero" aria-labelledby="campaign-title">
        <CampaignImage hero />
        <div className="hero-content shell">
          <p className="eyebrow">{t('Koleksi L’MOR')}</p>
          <h1 id="campaign-title" lang="en">
            <span>The Everyday</span> <em>Edit.</em>
          </h1>
          <p className="hero-description">
            {t(
              'Siluet tegas, katun bertekstur, dan warna yang mudah dipadukan.',
            )}
          </p>
          <div className="hero-actions">
            <Link className="btn btn-ivory" href="/catalog">
              {t('Jelajahi koleksi')} <ArrowUpRight size={16} />
            </Link>
            <Link className="text-link" href="/lookbook">
              {t('Lihat lookbook')} <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <button
          className="hero-scroll text-link"
          onClick={() => {
            const featured = document.getElementById('featured')
            featured?.focus({ preventScroll: true })
            featured?.scrollIntoView({ block: 'start' })
          }}
        >
          {t('Lihat pilihan koleksi')} <ArrowRight size={14} />
        </button>
      </section>
      <div
        className="category-strip shell home-categories"
        aria-label={t('Kategori')}
        role="group"
      >
        <Link href="/kaos-premium">
          {t('Kaos premium')} <ArrowUpRight size={16} />
        </Link>
        <Link href="/kemeja">
          {t('Kemeja')} <ArrowUpRight size={16} />
        </Link>
        <Link href="/celana-kantor">
          {t('Celana kantor')} <ArrowUpRight size={16} />
        </Link>
        <Link href="/lookbook">
          {t('Padu padan')} <ArrowUpRight size={16} />
        </Link>
      </div>
      <section className="shell featured" id="featured" tabIndex={-1}>
        <div className="section-heading">
          <h2>{t('Pilihan koleksi')}</h2>
          <Link className="text-link" href="/catalog">
            {t('Semua koleksi')} <ArrowRight size={17} />
          </Link>
        </div>
        <div className="catalog-grid">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
      <section className="brand-editorial shell">
        <img
          src={cottonDetail}
          alt={t('Detail jahitan dan tekstur kemeja Oxford berwarna gading')}
          width="1120"
          height="747"
          loading="lazy"
          decoding="async"
        />
        <div>
          <p className="eyebrow">{t('Tentang L’MOR')}</p>
          <h2>{t('Dimulai dari bahan.')}</h2>
          <p>
            {t(
              'Katun Oxford yang bertekstur, twill dengan sedikit elastisitas, dan proporsi yang memberi ruang untuk bergerak.',
            )}
          </p>
          <Link className="text-link" href="/about">
            {t('Kenali L’MOR')} <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  )
}

export function Lookbook() {
  useLocale()
  return (
    <main className="shell editorial-page">
      <div className="breadcrumbs">
        <Link href="/">{t('Beranda')}</Link>
        <span aria-hidden="true">/</span>
        <span>{t('Lookbook')}</span>
      </div>
      <div className="page-heading">
        <h1>{t('Lookbook')}</h1>
        <p>{t('Tiga cara mengenakan The Everyday Edit.')}</p>
      </div>
      <div className="lookbook-hero">
        <CampaignImage />
      </div>
      <div className="looks">
        {looks.map((look) => (
          <section className="look" key={look.name}>
            <div>
              <h2>{t(look.name)}</h2>
              <p>{t(look.description)}</p>
            </div>
            <div className="look-pieces">
              {look.pieces.map((id) => (
                <ProductCard key={id} product={productById(id)!} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <Link className="btn btn-dark" href="/catalog">
        {t('Semua koleksi')} <ArrowRight size={17} />
      </Link>
    </main>
  )
}

export function About() {
  useLocale()
  return (
    <main className="shell editorial-page">
      <div className="breadcrumbs">
        <Link href="/">{t('Beranda')}</Link>
        <span aria-hidden="true">/</span>
        <span>{t('Tentang L’MOR')}</span>
      </div>
      <section className="about-layout">
        <div>
          <h1>{t('Tentang L’MOR')}</h1>
          <p className="about-lead">{t('Pakaian untuk ritme sehari-hari.')}</p>
          <p>
            {t(
              'L’MOR berangkat dari pakaian yang paling sering kita pilih: mudah dipadukan, enak dipakai, dan punya karakter sendiri.',
            )}
          </p>
          <p>
            {t(
              'Koleksi kami berfokus pada proporsi, tekstur, dan palet warna yang mudah dipakai lintas suasana.',
            )}
          </p>
          <Link className="btn btn-dark" href="/catalog">
            {t('Jelajahi koleksi')} <ArrowUpRight size={16} />
          </Link>
        </div>
        <figure>
          <img
            src={atelier}
            alt={t('Konsep kemasan amplop dan kemeja L’MOR')}
            width="960"
            height="640"
            decoding="async"
          />
          <figcaption>{t('Studi kemasan L’MOR')}</figcaption>
        </figure>
      </section>
    </main>
  )
}
