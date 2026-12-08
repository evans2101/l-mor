'use client'

import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { type Product } from '../data'
import { translateText as t, useLocale } from '../i18n'
import { ProductCard } from './Product'

import type { StoreContent } from '../content'
import { CollectionLinks } from './Discovery'

function CampaignImage({
  media,
  hero = false,
}: {
  media: StoreContent['hero']
  hero?: boolean
}) {
  return (
    <picture className="campaign-picture">
      {hero && (
        <source
          media="(max-width: 700px)"
          srcSet={media.portraitImage}
          width="760"
          height="980"
        />
      )}
      <img
        className="campaign-image"
        src={media.image}
        srcSet={`${media.smallImage} 840w, ${media.image} 1536w`}
        sizes="100vw"
        width="1536"
        height="1024"
        alt={t(media.alt)}
        fetchPriority="high"
        loading="eager"
        decoding="async"
      />
    </picture>
  )
}

export function Home({
  products,
  content,
}: {
  products: Product[]
  content: StoreContent
}) {
  useLocale()
  const { hero, editorial } = content
  const title = t(hero.title).split(' ')
  const accent = title.pop()
  const featuredProducts = content.featured.flatMap((id) =>
    products.filter((product) => product.id === id),
  )
  return (
    <main className="home-page">
      <section className="hero" aria-labelledby="campaign-title">
        <CampaignImage media={hero} hero />
        <div className="hero-content shell">
          <p className="eyebrow">{t(hero.label)}</p>
          <h1 id="campaign-title">
            <span>{title.join(' ')}</span> <em>{accent}</em>
          </h1>
          <p className="hero-description">{t(hero.description)}</p>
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
      <div className="shell home-categories">
        <CollectionLinks />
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
          src={editorial.image}
          alt={t(editorial.alt)}
          width="1120"
          height="747"
          loading="lazy"
          decoding="async"
        />
        <div>
          <p className="eyebrow">{t('Tentang L’MOR')}</p>
          <h2>{t(editorial.title)}</h2>
          <p>{t(editorial.description)}</p>
          <Link className="text-link" href="/about">
            {t('Kenali L’MOR')} <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  )
}

export function Lookbook({
  products,
  content,
}: {
  products: Product[]
  content: StoreContent
}) {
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
        <p>{t(content.hero.title)}</p>
      </div>
      <div className="lookbook-hero">
        <CampaignImage media={content.hero} />
      </div>
      <div className="looks">
        {content.looks.map((look) => (
          <section className="look" key={look.name}>
            <div>
              <h2>{t(look.name)}</h2>
              <p>{t(look.description)}</p>
            </div>
            <div className="look-pieces">
              {look.pieces
                .flatMap((id) =>
                  products.filter((product) => product.id === id),
                )
                .map((product) => (
                  <ProductCard key={product.id} product={product} />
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

export function About({ about }: { about: StoreContent['about'] }) {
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
          <h1>{t(about.title)}</h1>
          <p className="about-lead">{t(about.tagline)}</p>
          {about.paragraphs.map((copy) => (
            <p key={copy}>{t(copy)}</p>
          ))}
          <Link className="btn btn-dark" href="/catalog">
            {t('Jelajahi koleksi')} <ArrowUpRight size={16} />
          </Link>
        </div>
        <figure>
          <img
            src={about.image}
            alt={t(about.alt)}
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
