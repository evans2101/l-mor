'use client'

import { useState } from 'react'
import { Braces, Image, Truck } from 'lucide-react'
import type { ContentDocument } from '../../content'
import { ActionForm } from '../CommerceForms'
import { IntegerField, integer } from './IntegerField'

const contentGroups = [
  {
    key: 'hero',
    label: 'Beranda',
    fields: [
      ['label', 'Label koleksi'],
      ['title', 'Judul kampanye'],
      ['description', 'Deskripsi kampanye'],
    ],
  },
  {
    key: 'editorial',
    label: 'Editorial',
    fields: [
      ['title', 'Judul editorial'],
      ['description', 'Deskripsi editorial'],
    ],
  },
  {
    key: 'about',
    label: 'Tentang L’MOR',
    fields: [
      ['title', 'Judul halaman'],
      ['tagline', 'Tagline'],
      ['paragraphs', 'Isi halaman'],
    ],
  },
] as const

export function ContentEditor({ document }: { document: ContentDocument }) {
  const [advanced, setAdvanced] = useState(false)
  const { content, revision } = document

  function readForm(form: FormData) {
    const next = structuredClone(content)
    const text = (key: string) => String(form.get(key) ?? '')
    for (const group of contentGroups) {
      for (const [field] of group.fields) {
        const value = text(`${group.key}.${field}`)
        if (field === 'paragraphs')
          next.about.paragraphs = value
            .split(/\n\s*\n/)
            .filter((part) => part.trim())
        else Object.assign(next[group.key], { [field]: value })
      }
    }
    next.shipping = {
      flat: integer(form.get('shipping.flat'), 0, 1000000),
      freeFrom: integer(form.get('shipping.freeFrom'), 1, 100000000),
    }
    return { revision, content: next }
  }

  return (
    <section className="admin-card admin-content-editor">
      <div className="admin-card-heading">
        <div>
          <h2>{advanced ? 'Editor dokumen' : 'Pengaturan storefront'}</h2>
          <p>
            {advanced
              ? 'Sunting dokumen lengkap, termasuk media, koleksi, lookbook, dan halaman mitra.'
              : 'Perubahan tersimpan langsung ke konten toko.'}
          </p>
        </div>
        <button
          type="button"
          className="admin-button"
          aria-pressed={advanced}
          onClick={() => setAdvanced(!advanced)}
        >
          {advanced ? <Image size={16} /> : <Braces size={16} />}
          {advanced ? 'Editor visual' : 'Editor JSON'}
        </button>
      </div>
      <ActionForm
        key={String(advanced)}
        action="admin-content"
        label="Simpan perubahan"
        successMessage="Konten toko tersimpan."
        payload={(form) => {
          if (!advanced) return readForm(form)
          try {
            return {
              revision,
              content: JSON.parse(String(form.get('content'))),
            }
          } catch {
            throw new Error('Format JSON belum valid.')
          }
        }}
      >
        {advanced ? (
          <label>
            Dokumen konten
            <textarea
              className="admin-json"
              name="content"
              spellCheck={false}
              rows={24}
              defaultValue={JSON.stringify(content, null, 2)}
              required
            />
          </label>
        ) : (
          <>
            <div className="admin-content-grid">
              {contentGroups.map((group) => (
                <fieldset key={group.key} className="admin-content-group">
                  <legend>{group.label}</legend>
                  {group.fields.map(([field, label]) => {
                    const value = (
                      content[group.key] as Record<string, string | string[]>
                    )[field]
                    const name = `${group.key}.${field}`
                    return (
                      <label key={name}>
                        {label}
                        {field === 'description' || field === 'paragraphs' ? (
                          <textarea
                            name={name}
                            rows={field === 'paragraphs' ? 5 : 3}
                            required
                            defaultValue={
                              Array.isArray(value) ? value.join('\n\n') : value
                            }
                          />
                        ) : (
                          <input
                            name={name}
                            required
                            maxLength={180}
                            defaultValue={String(value)}
                          />
                        )}
                      </label>
                    )
                  })}
                </fieldset>
              ))}
              <fieldset className="admin-content-group">
                <legend>
                  Ongkir <Truck size={15} />
                </legend>
                <label>
                  Tarif standar (Rp)
                  <input
                    type="number"
                    name="shipping.flat"
                    required
                    min={0}
                    max={1000000}
                    defaultValue={content.shipping.flat}
                  />
                </label>
                <label>
                  Minimum gratis ongkir (Rp)
                  <input
                    type="number"
                    name="shipping.freeFrom"
                    required
                    min={1}
                    max={100000000}
                    defaultValue={content.shipping.freeFrom}
                  />
                </label>
              </fieldset>
            </div>
          </>
        )}
      </ActionForm>
    </section>
  )
}
