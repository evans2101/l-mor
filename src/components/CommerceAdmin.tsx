'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { sizes, type Product } from '../data'
import type { Entry, Order, Audit, Partner } from '../server/api'
import type { ContentDocument } from '../content'
import { orderLabels } from '../shop'
import { ActionForm, Logout } from './CommerceForms'

const empty: Product = {
  id: '',
  name: '',
  category: 'tops',
  type: 'tee',
  price: 189000,
  image: 'tee-white',
  colors: [{ name: '', hex: '#eeeae2' }],
  fit: '',
  material: '',
  gender: 'unisex',
  description: '',
}

function ProductEditor({ entry, media }: { entry?: Entry; media: string[] }) {
  const product = entry?.product ?? empty
  const [colors, setColors] = useState(product.colors)
  function change(index: number, value: Partial<Product['colors'][number]>) {
    setColors((previous) =>
      previous.map((color, i) =>
        i === index ? { ...color, ...value } : color,
      ),
    )
  }
  return (
    <ActionForm
      action="product"
      label={entry ? 'Simpan produk' : 'Tambah produk'}
      payload={(form) => ({
        product: {
          ...Object.fromEntries(
            [...form].filter(([name]) => name !== 'active'),
          ),
          price: Number(form.get('price')),
          colors,
        },
        revision: entry?.revision ?? 0,
        active: form.has('active'),
      })}
    >
      <div className="commerce-fields">
        <label>
          Slug
          <input
            name="id"
            required
            readOnly={Boolean(entry)}
            defaultValue={product.id}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
          />
        </label>
        <label>
          Nama produk
          <input
            name="name"
            required
            maxLength={120}
            defaultValue={product.name}
          />
        </label>
        <label>
          Harga (Rp)
          <input
            name="price"
            type="number"
            min={1000}
            max={100000000}
            required
            defaultValue={product.price}
          />
        </label>
        <label>
          Foto
          <select name="image" defaultValue={product.image}>
            {media.map((m) => (
              <option key={m} value={m}>
                {m.startsWith('upload-') ? 'Unggahan ' + m.slice(7, 15) : m}
              </option>
            ))}
          </select>
        </label>
        <label>
          Kategori
          <select name="category" defaultValue={product.category}>
            <option value="tops">Atasan</option>
            <option value="bottoms">Bawahan</option>
          </select>
        </label>
        <label>
          Tipe
          <select name="type" defaultValue={product.type}>
            {[
              'tee',
              'shirt',
              'hoodie',
              'jacket',
              'trousers',
              'denim',
              'cargo',
              'shorts',
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Model
          <select name="gender" defaultValue={product.gender}>
            {['unisex', 'male', 'female'].map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <label>
          Potongan
          <input name="fit" required defaultValue={product.fit} />
        </label>
        <label>
          Bahan
          <input name="material" required defaultValue={product.material} />
        </label>
        <label>
          Label
          <input name="badge" defaultValue={product.badge} />
        </label>
      </div>
      <label>
        Deskripsi
        <textarea
          name="description"
          required
          rows={3}
          defaultValue={product.description}
        />
      </label>
      <fieldset>
        <legend>Warna</legend>
        {colors.map((color, index) => (
          <div className="commerce-actions" key={index}>
            <label>
              Nama warna{' '}
              <input
                value={color.name}
                readOnly={Boolean(entry?.product.colors[index])}
                required
                onChange={(e) => change(index, { name: e.target.value })}
              />
            </label>
            <label>
              Kode warna{' '}
              <input
                type="color"
                value={color.hex}
                onChange={(e) => change(index, { hex: e.target.value })}
              />
            </label>
            {index > 0 && !entry?.product.colors[index] && (
              <button
                type="button"
                className="text-link"
                onClick={() => setColors(colors.filter((_, i) => i !== index))}
              >
                Hapus
              </button>
            )}
          </div>
        ))}
        {colors.length < 10 && (
          <button
            type="button"
            className="text-link"
            onClick={() => setColors([...colors, { name: '', hex: '#eeeae2' }])}
          >
            Tambah warna
          </button>
        )}
      </fieldset>
      <label className="commerce-check">
        <input
          type="checkbox"
          name="active"
          defaultChecked={entry?.active ?? false}
        />{' '}
        Tampilkan di storefront
      </label>
    </ActionForm>
  )
}

function StockEditor({ entry }: { entry: Entry }) {
  const [color, setColor] = useState(0)
  const [size, setSize] = useState('M')
  const qty =
    entry.stock.find((row) => row.color === color && row.size === size)
      ?.quantity ?? 0
  return (
    <>
      <div className="commerce-fields">
        <label>
          Warna
          <select
            value={color}
            onChange={(e) => setColor(Number(e.target.value))}
          >
            {entry.product.colors.map((c, i) => (
              <option value={i} key={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Ukuran
          <select value={size} onChange={(e) => setSize(e.target.value)}>
            {sizes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <ActionForm
        key={`${color}:${size}:${qty}`}
        action="stock"
        label="Simpan stok"
        payload={(form) => ({
          id: entry.product.id,
          color,
          size,
          expected: qty,
          quantity: Number(form.get('quantity')),
          reason: form.get('reason'),
        })}
      >
        <label>
          Jumlah baru (stok saat ini {qty})
          <input
            type="number"
            name="quantity"
            min={0}
            max={1000000}
            required
            defaultValue={qty}
          />
        </label>
        <label>
          Alasan
          <input name="reason" required minLength={5} maxLength={180} />
        </label>
      </ActionForm>
    </>
  )
}

function Upload() {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const router = useRouter()
  return (
    <form
      className="commerce-form"
      onSubmit={async (event) => {
        event.preventDefault()
        if (busy) return
        const form = event.currentTarget
        const file = new FormData(form).get('photo')
        if (!(file instanceof File) || !file.size) return
        setBusy(true)
        try {
          const response = await fetch('/api/admin-media/', {
            method: 'POST',
            body: new FormData(form),
          })
          const data = await response.json()
          if (!response.ok)
            throw new Error(data.error ?? 'Foto gagal diunggah.')
          form.reset()
          setMessage('Foto tersedia dalam daftar pilihan produk.')
          router.refresh()
        } catch (e) {
          setMessage(e instanceof Error ? e.message : 'Foto gagal diunggah.')
        } finally {
          setBusy(false)
        }
      }}
    >
      <label>
        Foto (maks. 3 MB)
        <input
          type="file"
          name="photo"
          required
          accept="image/jpeg,image/png"
        />
      </label>
      <button className="btn btn-dark" disabled={busy}>
        Unggah foto
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}

export function CommerceAdmin({
  entries,
  media,
  orders,
  audit,
  partners,
  document,
}: {
  entries: Entry[]
  media: string[]
  orders: Order[]
  audit: Audit[]
  partners: Partner[]
  document: ContentDocument
}) {
  const [tab, setTab] = useState('Katalog')
  const [query, setQuery] = useState('')
  return (
    <>
      <Logout />
      <div className="commerce-actions">
        {['Katalog', 'Stok', 'Pesanan', 'Konten', 'Kemitraan', 'Audit'].map(
          (name) => (
            <button
              key={name}
              type="button"
              className={`btn ${tab === name ? 'btn-dark' : 'btn-outline'}`}
              aria-pressed={tab === name}
              onClick={() => setTab(name)}
            >
              {name}
            </button>
          ),
        )}
      </div>
      <section className="commerce-section">
        {tab === 'Katalog' && (
          <>
            <details className="commerce-panel">
              <summary>Unggah foto</summary>
              <Upload />
            </details>
            <details className="commerce-panel">
              <summary>Produk baru</summary>
              <ProductEditor media={media} />
            </details>
          </>
        )}
        {(tab === 'Katalog' || tab === 'Stok') && (
          <>
            <label className="commerce-form">
              Cari produk
              <input value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
            {entries
              .filter((e) =>
                e.product.name.toLowerCase().includes(query.toLowerCase()),
              )
              .map((e) => (
                <details key={e.product.id} className="commerce-panel">
                  <summary>
                    {e.product.name} · {e.active ? 'Aktif' : 'Arsip'}
                  </summary>
                  {tab === 'Katalog' ? (
                    <ProductEditor key={e.revision} entry={e} media={media} />
                  ) : (
                    <StockEditor entry={e} />
                  )}
                </details>
              ))}
          </>
        )}
        {tab === 'Pesanan' &&
          (orders.length ? (
            orders.map((o) => (
              <details className="commerce-panel" key={o.id}>
                <summary>
                  {o.id.slice(0, 8)} · {orderLabels[o.status]}
                </summary>
                <p>
                  {o.email} · {o.address.recipient} · {o.address.phone}
                </p>
                <p>
                  {o.address.street}, {o.address.city}, {o.address.postcode}
                </p>
                <ul>
                  {o.lines.map((line) => (
                    <li key={`${line.id}:${line.color}:${line.size}`}>
                      {line.name} · {line.colorName} · {line.size} ×{' '}
                      {line.quantity}
                    </li>
                  ))}
                </ul>
                {(o.status === 'pending' || o.status === 'confirmed') && (
                  <ActionForm
                    key={o.status}
                    action="order"
                    label="Ubah status"
                    payload={(form) => ({
                      id: o.id,
                      status: form.get('status'),
                    })}
                  >
                    <label>
                      Status
                      <select name="status">
                        {o.status === 'pending' ? (
                          <option value="confirmed">Konfirmasi</option>
                        ) : (
                          <option value="shipped">Kirim</option>
                        )}
                        <option value="cancelled">Batalkan</option>
                      </select>
                    </label>
                  </ActionForm>
                )}
              </details>
            ))
          ) : (
            <p>Belum ada pesanan.</p>
          ))}
        {tab === 'Konten' && (
          <div className="commerce-panel">
            <ActionForm
              key={document.revision}
              action="admin-content"
              label="Simpan konten"
              payload={(form) => ({
                revision: document.revision,
                content: JSON.parse(String(form.get('content'))),
              })}
            >
              <label>
                Konten storefront (JSON)
                <textarea
                  name="content"
                  rows={22}
                  spellCheck={false}
                  required
                  defaultValue={JSON.stringify(document.content, null, 2)}
                />
              </label>
            </ActionForm>
          </div>
        )}
        {tab === 'Kemitraan' &&
          (partners.length ? (
            partners.map((p) => (
              <details key={p.id} className="commerce-panel">
                <summary>
                  {p.name} · {p.program.slice(1)} ·{' '}
                  {
                    {
                      pending: 'Menunggu',
                      approved: 'Disetujui',
                      rejected: 'Ditolak',
                    }[p.status as 'pending' | 'approved' | 'rejected']
                  }
                </summary>
                <p>
                  {p.email} · {p.city}
                </p>
                <p>{p.channel}</p>
                {p.status === 'pending' && (
                  <ActionForm
                    action="partner-status"
                    label="Simpan keputusan"
                    payload={(form) => ({
                      id: p.id,
                      status: form.get('status'),
                    })}
                  >
                    <label>
                      Keputusan
                      <select name="status">
                        <option value="approved">Setujui</option>
                        <option value="rejected">Tolak</option>
                      </select>
                    </label>
                  </ActionForm>
                )}
              </details>
            ))
          ) : (
            <p>Belum ada pendaftaran.</p>
          ))}
        {tab === 'Audit' && (
          <ul className="commerce-panel">
            {audit.map((a) => (
              <li key={a.id}>
                {new Date(a.created).toISOString()} · {a.actor} · {a.action} ·{' '}
                {a.target}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
