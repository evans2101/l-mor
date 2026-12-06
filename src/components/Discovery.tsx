'use client'

import { useState, type FormEvent } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { productById } from '../data'
import {
  collectionPaths,
  collections,
  programPaths,
  programs,
  type CollectionPath,
  type ProgramPath,
} from '../discovery'
import { translateText as t, useLocale } from '../i18n'
import { ProductCard } from './Product'

const whatsapp = process.env.NEXT_PUBLIC_PARTNER_WHATSAPP?.trim() ?? ''
const canSend = /^[1-9]\d{7,14}$/.test(whatsapp)

export function CollectionLinks({ exclude }: { exclude?: CollectionPath }) {
  useLocale()
  return (
    <div className="category-strip" role="group" aria-label={t('Kategori')}>
      {collectionPaths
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

export function CollectionLanding({ path }: { path: CollectionPath }) {
  useLocale()
  const page = collections[path]
  return (
    <main className="shell editorial-page discovery-page">
      <Breadcrumb name={page.name} />
      <div className="page-heading">
        <h1>{t(page.heading)}</h1>
        <p>{t(page.description)}</p>
      </div>
      <div className="catalog-grid">
        {page.products.map((id) => (
          <ProductCard key={id} product={productById(id)!} />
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
      {path === '/celana-kantor' && (
        <Link className="text-link" href="/product/oxford-shirt">
          {t('Padukan dengan Studio Oxford Shirt')} <ArrowRight size={16} />
        </Link>
      )}
      <CollectionLinks exclude={path} />
      <Link className="btn btn-dark" href="/catalog">
        {t('Semua koleksi')} <ArrowRight size={16} />
      </Link>
    </main>
  )
}

export function ProgramLanding({ path }: { path: ProgramPath }) {
  useLocale()
  const program = programs[path]
  const other = programPaths.find((item) => item !== path)!
  const [draft, setDraft] = useState<string | null>(null)

  function prepareApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const values = ['name', 'city', 'channel'].map((key) =>
      String(fields.get(key) ?? '').trim(),
    )
    if (values.some((value) => !value)) {
      const field = event.currentTarget.elements.namedItem('channel')
      if (field instanceof HTMLTextAreaElement) {
        field.setCustomValidity(t('Isi kanal jualan yang ingin kamu gunakan.'))
        field.reportValidity()
      }
      return
    }
    const message = [
      t(program.heading),
      '',
      `${t('Nama lengkap')}: ${values[0]}`,
      `${t('Kota')}: ${values[1]}`,
      `${t('Kanal jualan')}: ${values[2]}`,
    ].join('\n')
    setDraft(message)
  }

  function downloadDraft() {
    if (!draft) return
    const url = URL.createObjectURL(
      new Blob([draft], { type: 'text/plain;charset=utf-8' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = `lmor-${path.slice(1)}.txt`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <main className="shell editorial-page discovery-page">
      <Breadcrumb name={program.name} />
      <div className="page-heading">
        <p className="eyebrow">{t('Program kemitraan')}</p>
        <h1>{t(program.heading)}</h1>
        <p>{t(program.intro)}</p>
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
          <Link className="text-link" href={other}>
            {t(programs[other].name)} <ArrowRight size={16} />
          </Link>
        </section>
        <form
          className="program-form"
          onSubmit={prepareApplication}
          onChange={() => setDraft(null)}
        >
          <h2>{t('Siapkan pendaftaran')}</h2>
          <p>
            {t(
              canSend
                ? 'Periksa data sebelum membuka WhatsApp untuk menghubungi tim L’MOR.'
                : 'Kanal pendaftaran resmi belum aktif di situs ini. Kamu bisa mengunduh draf untuk disimpan.',
            )}
          </p>
          <label>
            {t('Nama lengkap')}
            <input
              name="name"
              autoComplete="name"
              required
              pattern=".*\S.*"
              maxLength={100}
            />
          </label>
          <label>
            {t('Kota')}
            <input
              name="city"
              autoComplete="address-level2"
              required
              pattern=".*\S.*"
              maxLength={80}
            />
          </label>
          <label>
            {t('Kanal jualan')}
            <textarea
              name="channel"
              rows={3}
              required
              maxLength={300}
              onInput={(event) => event.currentTarget.setCustomValidity('')}
              placeholder={t('Contoh: Instagram, marketplace, atau toko fisik')}
            />
          </label>
          <button className="btn btn-dark" type="submit">
            {t('Siapkan draf')} <ArrowRight size={16} />
          </button>
          {draft && (
            <div className="program-draft">
              <p role="status">{t('Draf sudah siap dan belum dikirim.')}</p>
              {canSend ? (
                <a
                  className="text-link"
                  href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(draft)}`}
                >
                  {t('Buka WhatsApp')} <ArrowUpRight size={16} />
                </a>
              ) : (
                <button
                  className="text-link"
                  type="button"
                  onClick={downloadDraft}
                >
                  {t('Unduh draf pendaftaran')}
                </button>
              )}
            </div>
          )}
        </form>
      </div>
      <div className="program-collections">
        <h2>{t('Koleksi untuk mitra')}</h2>
        <CollectionLinks />
      </div>
    </main>
  )
}
