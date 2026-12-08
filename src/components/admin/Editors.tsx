'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { sizes, type Product } from '../../data'
import type { Entry } from '../../server/api'
import { ActionForm } from '../CommerceForms'
import { IntegerField, integer } from './IntegerField'

const empty: Product = {
  id: '',
  name: '',
  category: 'tops',
  type: 'tee',
  price: 0,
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
  const [discountKind, setDiscountKind] = useState(product.discount?.kind ?? '')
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
            [...form].filter(
              ([name]) =>
                !['active', 'unitCost', 'discountValue'].includes(name),
            ),
          ),
          price: integer(form.get('price'), 1000, 100000000),
          unitCost: form.get('unitCost')
            ? integer(form.get('unitCost'), 0, 100000000)
            : null,
          discount: discountKind
            ? {
                kind: discountKind,
                value: integer(
                  form.get('discountValue'),
                  1,
                  discountKind === 'percent' ? 99 : 99999999,
                ),
              }
            : null,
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
          Harga normal (Rp)
          <IntegerField
            name="price"
            required
            defaultValue={entry?.product.price}
          />
        </label>
        <label>
          HPP per unit (Rp)
          <IntegerField
            name="unitCost"
            defaultValue={product.unitCost}
            placeholder="Belum ditentukan"
          />
        </label>
        <label>
          Jenis diskon
          <select
            value={discountKind}
            onChange={(event) =>
              setDiscountKind(event.target.value as typeof discountKind)
            }
          >
            <option value="">Tanpa diskon</option>
            <option value="percent">Persentase</option>
            <option value="fixed">Nominal</option>
          </select>
        </label>
        {discountKind && (
          <label>
            {discountKind === 'percent' ? 'Diskon (%)' : 'Potongan (Rp)'}
            <IntegerField
              key={discountKind}
              name="discountValue"
              required
              defaultValue={
                product.discount?.kind === discountKind
                  ? product.discount.value
                  : undefined
              }
            />
          </label>
        )}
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

export function StockEditor({
  entry,
  after,
}: {
  entry: Entry
  after: () => void
}) {
  const key = (color: number, size: string) => `stock-${color}-${size}`
  return (
    <ActionForm
      action="stock"
      label="Simpan perubahan stok"
      after={after}
      payload={(form) => {
        const changes = entry.stock.flatMap(
          ({ color, size, quantity: expected }) => {
            const quantity = integer(form.get(key(color, size)), 0, 1000000)
            return quantity === expected
              ? []
              : [{ color, size, expected, quantity }]
          },
        )
        if (!changes.length) throw new Error('Belum ada stok yang berubah.')
        return { id: entry.product.id, changes, reason: form.get('reason') }
      }}
    >
      <div className="admin-variant-matrix">
        <div className="admin-table-wrap">
          <table className="admin-table admin-stock-matrix">
            <thead>
              <tr>
                <th scope="col">Warna</th>
                {sizes.map((size) => (
                  <th key={size} scope="col">
                    {size}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {entry.product.colors.map((color, index) => (
                <tr key={color.name}>
                  <th scope="row">
                    <span
                      style={{ background: color.hex }}
                      className="admin-stock-swatch"
                    />
                    {color.name}
                  </th>
                  {sizes.map((size) => {
                    const variant = entry.stock.find(
                      (row) => row.color === index && row.size === size,
                    )
                    return (
                      <td key={size}>
                        {variant ? (
                          <IntegerField
                            name={key(index, size)}
                            required
                            aria-label={`Stok ${color.name}, ukuran ${size}`}
                            defaultValue={variant.quantity}
                          />
                        ) : (
                          '—'
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <label>
        Alasan penyesuaian
        <input name="reason" required minLength={5} maxLength={180} />
      </label>
    </ActionForm>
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
