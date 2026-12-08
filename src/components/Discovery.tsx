'use client'

import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { type Product } from '../data'
import { useContent } from '../content'
import { translateText as t, useLocale } from '../i18n'
import { ProductCard } from './Product'
import { ActionForm } from './CommerceForms'

export function CollectionLinks({ exclude }: { exclude?: string }) {
  useLocale()
  const collections = useContent()?.collections ?? {}
  return (
    <div className="category-strip" role="group" aria-label={t('Kategori')}>
      {Object.keys(collections)
        .filter((path) => path !== exclude)
        .map((path) => (
          <Link key={path} href={path}>
            {t(collections[path].name)} <ArrowUpRight size={16} />
          </Link>
        ))}
    </div>
  )
}

function Breadcrumb({ name }: { name: string }) {
  return (
    <div className="breadcrumbs">
      <Link href="/">{t('Beranda')}</Link>
      <span aria-hidden="true">/</span>
      <span>{t(name)}</span>
    </div>
  )
}

export function CollectionLanding({
  path,
  products,
}: {
  path: string
  products: Product[]
}) {
  useLocale()
  const page = useContent()?.collections[path]
  if (!page) return null
  return (
    <main className="shell editorial-page discovery-page">
      <Breadcrumb name={page.name} />
      <div className="page-heading">
        <h1>{t(page.heading)}</h1>
        <p>{t(page.description)}</p>
      </div>
      <div className="catalog-grid">
        {products
          .filter(
            (product) =>
              page.products?.includes(product.id) || product.type === page.type,
          )
          .map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
      </div>
      <div className="discovery-guide">
        {page.advice.map(([heading, copy]) => (
          <section key={heading}>
            <h2>{t(heading)}</h2>
            <p>{t(copy)}</p>
          </section>
        ))}
      </div>
      <CollectionLinks exclude={path} />
      <Link className="btn btn-dark" href="/catalog">
        {t('Semua koleksi')} <ArrowRight size={16} />
      </Link>
    </main>
  )
}

export function ProgramLanding({ path }: { path: string }) {
  useLocale()
  const programs = useContent()?.programs ?? {}
  const program = programs[path]
  if (!program) return null
  const others = Object.entries(programs).filter(([key]) => key !== path)

  return (
    <main className="shell editorial-page discovery-page">
      <Breadcrumb name={program.name} />
      <div className="page-heading">
        <p className="eyebrow">{t('Program kemitraan')}</p>
        <h1>{t(program.heading)}</h1>
        <p>{t(program.intro ?? program.description)}</p>
      </div>
      <div className="program-layout">
        <section aria-labelledby="program-questions">
          <h2 id="program-questions">{t('Pertanyaan umum')}</h2>
          {program.advice.map(([heading, copy]) => (
            <details key={heading} open>
              <summary>{t(heading)}</summary>
              <p>{t(copy)}</p>
            </details>
          ))}
          {others.map(([key, entry]) => (
            <Link key={key} className="text-link" href={key}>
              {t(entry.name)} <ArrowRight size={16} />
            </Link>
          ))}
        </section>
        <section className="program-form">
          <h2>Daftar {t(program.name)}</h2>
          <ActionForm
            action="partner"
            label="Kirim pendaftaran"
            successMessage="Pendaftaran terkirim dan menunggu tinjauan tim L’MOR."
            payload={(form) => ({ ...Object.fromEntries(form), program: path })}
          >
            <label>
              {t('Nama lengkap')}{' '}
              <input name="name" autoComplete="name" required maxLength={100} />
            </label>
            <label>
              Email{' '}
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
            <label>
              {t('Kota')}{' '}
              <input
                name="city"
                autoComplete="address-level2"
                required
                maxLength={80}
              />
            </label>
            <label>
              {t('Kanal jualan')}{' '}
              <textarea name="channel" rows={3} required maxLength={300} />
            </label>
          </ActionForm>
        </section>
      </div>
      <div className="program-collections">
        <h2>{t('Koleksi untuk mitra')}</h2>
        <CollectionLinks />
      </div>
    </main>
  )
}
