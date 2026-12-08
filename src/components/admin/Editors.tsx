'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { sizes, type Product } from '../../data'
import type { Entry } from '../../server/api'
import { ActionForm } from '../CommerceForms'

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

export function ProductEditor({
  entry,
  media,
}: {
  entry?: Entry
  media: string[]
}) {
  const product = entry?.product ?? empty
  const [colors, setColors] = useState(product.colors)
  const [category, setCategory] = useState(product.category)
  const types =
    category === 'tops'
      ? ['tee', 'shirt', 'hoodie', 'jacket']
      : ['trousers', 'denim', 'cargo', 'shorts']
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
          <select
            name="category"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as Product['category'])
            }
          >
            <option value="tops">Atasan</option>
            <option value="bottoms">Bawahan</option>
          </select>
        </label>
        <label>
          Tipe
          <select
            key={category}
            name="type"
            defaultValue={
              types.includes(product.type) ? product.type : types[0]
            }
          >
            {types.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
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

export function StockEditor({ entry }: { entry: Entry }) {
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

export function Upload() {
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
