'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowDownToLine, CalendarDays, CircleAlert, Plus } from 'lucide-react'
import type { FinanceReport } from '../../server/api'
import { ActionForm } from '../CommerceForms'
import { IntegerField, integer } from './IntegerField'
import { Sheet } from './Modules'
import { Empty, Table, Tag, dateLabel, number, rupiah } from './ui'

const categories = {
  logistics: 'Logistik dan pemenuhan',
  platform: 'Biaya kanal dan pembayaran',
  marketing: 'Pemasaran',
  payroll: 'Gaji dan tenaga kerja',
  rent: 'Sewa dan utilitas',
  supplies: 'Perlengkapan',
  tax: 'Pajak tercatat',
  other: 'Biaya lain',
}
const percent = new Intl.NumberFormat('id-ID', {
  style: 'percent',
  maximumFractionDigits: 1,
})
const date = (value: string) => dateLabel(Date.parse(value))
const amount = (value: number | null) =>
  value === null ? '—' : rupiah.format(value)
const label = (category: string) =>
  categories[category as keyof typeof categories] ?? category
const today = () =>
  new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10)
type Popup =
  { kind: 'expense'; requestId: string } | { kind: 'cost' | 'void'; id: string }

function metrics(report: FinanceReport) {
  return [
    ['Penjualan produk bruto', report.grossSales],
    ['Potongan harga', -report.discounts],
    ['Penjualan produk bersih', report.netSales],
    ['Harga pokok penjualan', report.missingCosts ? null : -report.knownCost],
    ['Laba kotor', report.grossProfit],
    ['Ongkir diterima', report.shipping],
    ['Biaya tercatat', -report.expenseTotal],
    ['Laba / rugi bersih', report.netProfit],
  ] as const
}
function exportReport(report: FinanceReport) {
  const lines = [
    ['Periode mulai', report.from],
    ['Periode akhir', report.to],
    ['Pos', 'Rupiah'],
    ...metrics(report).map(([name, value]) => [name, value ?? '']),
    ['Jumlah pesanan', report.orders],
    ['Pesanan tanpa HPP', report.missingCosts],
    [],
    ['Tanggal', 'Penjualan produk', 'Ongkir diterima', 'Biaya'],
    ...report.days.map((day) => [
      day.date,
      day.productSales,
      day.shipping,
      day.expenses,
    ]),
  ].map((line) => line.join(';'))
  const url = URL.createObjectURL(
    new Blob(['\uFEFF' + lines.join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = `lmor-finance-${report.from}-${report.to}.csv`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Finance({
  report,
  invalidPeriod,
}: {
  report: FinanceReport
  invalidPeriod: boolean
}) {
  const router = useRouter()
  const [popup, setPopup] = useState<Popup | null>(null)
  const [notice, setNotice] = useState('')
  const [dateError, setDateError] = useState(
    invalidPeriod ? 'Periode tidak valid. Periode berjalan ditampilkan.' : '',
  )
  const net = report.netProfit
  const stock = report.missingCosts
  const categoryTotals = Object.entries(report.byCategory).sort(
    (a, b) => b[1] - a[1],
  )
  const close = () => setPopup(null)
  const saved = (message: string) => {
    close()
    setNotice(message)
  }

  return (
    <>
      <section className="admin-card admin-finance-period">
        <form
          className="admin-toolbar"
          onSubmit={(event) => {
            event.preventDefault()
            const values = new FormData(event.currentTarget)
            const from = String(values.get('from')),
              to = String(values.get('to'))
            const days = (Date.parse(to) - Date.parse(from)) / 86400000
            if (!Number.isFinite(days) || days < 0 || days > 365) {
              setDateError('Pilih rentang tanggal hingga 366 hari.')
              return
            }
            setDateError('')
            router.push('/admin/finance/?' + new URLSearchParams({ from, to }))
          }}
        >
          <span className="admin-metric-icon">
            <CalendarDays size={18} />
          </span>
          <label>
            Mulai{' '}
            <input
              name="from"
              type="date"
              defaultValue={report.from}
              min="2000-01-01"
              max="9999-12-31"
              required
            />
          </label>
          <label>
            Sampai{' '}
            <input
              name="to"
              type="date"
              defaultValue={report.to}
              min="2000-01-01"
              max="9999-12-31"
              required
            />
          </label>
          <button className="admin-button" type="submit">
            Terapkan
          </button>
          <div className="admin-toolbar-actions">
            <button
              className="admin-button"
              type="button"
              onClick={() => exportReport(report)}
            >
              <ArrowDownToLine size={16} /> Unduh CSV
            </button>
            <button
              className="admin-button admin-button-primary"
              type="button"
              onClick={() =>
                setPopup({ kind: 'expense', requestId: crypto.randomUUID() })
              }
            >
              <Plus size={17} /> Catat biaya
            </button>
          </div>
        </form>
        {dateError && (
          <p role="alert" className="admin-finance-status">
            {dateError}
          </p>
        )}
      </section>
      {notice && (
        <p role="status" className="admin-finance-status">
          {notice}
        </p>
      )}
      <div className="admin-metrics admin-finance-metrics">
        <div className="admin-metric">
          <span>Penjualan produk bersih</span>
          <strong>{amount(report.netSales)}</strong>
          <small>
            {number.format(report.orders)} pesanan terkonfirmasi atau dikirim
          </small>
        </div>
        <div className="admin-metric">
          <span>Laba kotor</span>
          <strong>{amount(report.grossProfit)}</strong>
          <small>
            {stock
              ? 'HPP belum lengkap'
              : report.netSales > 0
                ? `Margin kotor ${percent.format((report.grossProfit ?? 0) / report.netSales)}`
                : 'Belum ada penjualan'}
          </small>
        </div>
        <div className="admin-metric">
          <span>Biaya tercatat</span>
          <strong>{amount(report.expenseTotal)}</strong>
          <small>Biaya aktif dalam periode</small>
        </div>
        <div className="admin-metric admin-finance-net">
          <span>Laba / rugi bersih</span>
          <strong>{amount(net)}</strong>
          <small>
            <Tag
              tone={
                net === null
                  ? 'warning'
                  : net < 0
                    ? 'danger'
                    : net > 0
                      ? 'success'
                      : 'neutral'
              }
            >
              {net === null
                ? 'HPP belum lengkap'
                : net < 0
                  ? 'Rugi'
                  : net > 0
                    ? 'Untung'
                    : 'Impas'}
            </Tag>
          </small>
        </div>
      </div>
      {stock > 0 && (
        <div className="admin-finance-warning">
          <CircleAlert size={19} />
          <span>
            <strong>{number.format(stock)} pesanan belum punya HPP.</strong>{' '}
            Lengkapi HPP di bawah agar laba kotor dan bersih bisa dihitung.
          </span>
        </div>
      )}
      <div className="admin-overview-grid admin-finance-grid">
        <section className="admin-card">
          <div className="admin-card-heading">
            <div>
              <h2>Laporan laba rugi</h2>
              <p>
                {date(report.from)} – {date(report.to)} · WIB
              </p>
            </div>
          </div>
          <Table headers={[{ text: 'Pos' }, { text: 'Nilai' }]}>
            {metrics(report).map(([name, value], index) => (
              <tr
                key={name}
                className={index === 7 ? 'admin-finance-total' : undefined}
              >
                <th scope="row">{name}</th>
                <td>{amount(value)}</td>
              </tr>
            ))}
          </Table>
          <div className="admin-table-foot">
            Laporan memakai tanggal konfirmasi pesanan. Pesanan lama tanpa
            tanggal konfirmasi memakai tanggal order. Pesanan menunggu dan
            dibatalkan dikecualikan.
            {report.legacyOrders > 0 &&
              ` ${number.format(report.legacyOrders)} pesanan lama tidak memiliki rincian harga awal atau tanggal konfirmasi lengkap.`}
          </div>
        </section>
        <section className="admin-card">
          <div className="admin-card-heading">
            <div>
              <h2>Biaya per kategori</h2>
              <p>
                Termasuk biaya logistik, pembayaran, atau pajak yang dicatat.
              </p>
            </div>
          </div>
          {categoryTotals.length ? (
            <div className="admin-expense-breakdown">
              {categoryTotals.map(([kind, total]) => (
                <div key={kind}>
                  <div>
                    <strong>{label(kind)}</strong>
                    <span>{amount(total)}</span>
                  </div>
                  <div className="admin-finance-bar" aria-hidden="true">
                    <span
                      style={{
                        width: `${(total / report.expenseTotal) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Empty title="Belum ada biaya tercatat" />
          )}
        </section>
      </div>
      <section className="admin-card admin-finance-panel">
        <div className="admin-card-heading">
          <div>
            <h2>Pergerakan harian</h2>
            <p>
              Penjualan produk, ongkir diterima, dan biaya berdasarkan tanggal.
            </p>
          </div>
        </div>
        {report.days.length ? (
          <div className="admin-ledger-scroll">
            <Table
              headers={[
                { text: 'Tanggal' },
                { text: 'Penjualan produk' },
                { text: 'Ongkir diterima' },
                { text: 'Biaya' },
              ]}
            >
              {[...report.days].reverse().map((day) => (
                <tr key={day.date}>
                  <td>{date(day.date)}</td>
                  <td>{amount(day.productSales)}</td>
                  <td>{amount(day.shipping)}</td>
                  <td>{amount(day.expenses)}</td>
                </tr>
              ))}
            </Table>
          </div>
        ) : (
          <Empty title="Belum ada transaksi pada periode ini" />
        )}
      </section>
      {stock > 0 && (
        <section className="admin-card admin-finance-panel">
          <div className="admin-card-heading">
            <div>
              <h2>Lengkapi HPP pesanan</h2>
              <p>
                Masukkan total biaya produk dari catatan pembelian atau produksi
                pesanan tersebut.
              </p>
            </div>
          </div>
          <div className="admin-ledger-scroll">
            <Table
              headers={[
                { text: 'Pesanan' },
                { text: 'Tanggal' },
                { text: 'Penjualan produk' },
                { text: 'Aksi' },
              ]}
            >
              {report.missing.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>#{item.id.slice(0, 8).toUpperCase()}</strong>
                  </td>
                  <td>{date(item.date)}</td>
                  <td>{amount(item.productSales)}</td>
                  <td>
                    <button
                      className="admin-text-button"
                      type="button"
                      onClick={() => setPopup({ kind: 'cost', id: item.id })}
                    >
                      Isi HPP
                    </button>
                  </td>
                </tr>
              ))}
            </Table>
          </div>
          {stock > report.missing.length && (
            <div className="admin-table-foot">
              Menampilkan {number.format(report.missing.length)} dari{' '}
              {number.format(stock)} pesanan.
            </div>
          )}
        </section>
      )}
      <section className="admin-card admin-finance-panel">
        <div className="admin-card-heading">
          <div>
            <h2>Jurnal biaya</h2>
            <p>Pencatatan dan pembatalan biaya tersimpan di audit.</p>
          </div>
        </div>
        {report.expenses.length ? (
          <div className="admin-ledger-scroll">
            <Table
              headers={[
                { text: 'Keterangan' },
                { text: 'Tanggal' },
                { text: 'Jumlah' },
                { text: 'Aksi' },
              ]}
            >
              {report.expenses.map((expense) => (
                <tr key={expense.id}>
                  <td>
                    <strong>{expense.description}</strong>
                    <small>{label(expense.category)}</small>
                  </td>
                  <td>{date(expense.date)}</td>
                  <td>{amount(expense.amount)}</td>
                  <td>
                    {expense.voidReason ? (
                      <>
                        <Tag tone="neutral">Dibatalkan</Tag>
                        <small>{expense.voidReason}</small>
                      </>
                    ) : (
                      <button
                        className="admin-text-button"
                        type="button"
                        onClick={() =>
                          setPopup({ kind: 'void', id: expense.id })
                        }
                      >
                        Batalkan
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </Table>
          </div>
        ) : (
          <Empty title="Belum ada catatan biaya" />
        )}
        {report.expenseCount > report.expenses.length && (
          <div className="admin-table-foot">
            Menampilkan {number.format(report.expenses.length)} dari{' '}
            {number.format(report.expenseCount)} catatan. Gunakan filter tanggal
            untuk mempersempit daftar.
          </div>
        )}
      </section>
      {popup?.kind === 'expense' && (
        <Sheet title="Catat biaya" close={close}>
          <ActionForm
            action="finance-expense"
            label="Simpan biaya"
            after={() => saved('Biaya berhasil dicatat.')}
            payload={(form) => ({
              id: popup.requestId,
              date: form.get('date'),
              category: form.get('category'),
              description: form.get('description'),
              amount: integer(form.get('amount'), 1, 1000000000000),
            })}
          >
            <label>
              Tanggal transaksi
              <input
                name="date"
                type="date"
                defaultValue={today()}
                required
                min="2000-01-01"
                max="9999-12-31"
              />
            </label>
            <label>
              Kategori
              <select name="category">
                {Object.entries(categories).map(([key, value]) => (
                  <option value={key} key={key}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Keterangan
              <input
                name="description"
                required
                minLength={3}
                maxLength={240}
              />
            </label>
            <label>
              Jumlah (Rp)
              <IntegerField name="amount" required />
            </label>
          </ActionForm>
        </Sheet>
      )}
      {popup && popup.kind !== 'expense' && (
        <Sheet
          title={popup.kind === 'cost' ? 'Isi HPP pesanan' : 'Batalkan biaya'}
          close={close}
        >
          <ActionForm
            action={
              popup.kind === 'cost' ? 'finance-order-cost' : 'finance-void'
            }
            label={popup.kind === 'cost' ? 'Simpan HPP' : 'Batalkan biaya'}
            after={() =>
              saved(
                popup.kind === 'cost'
                  ? 'HPP pesanan tersimpan.'
                  : 'Biaya dibatalkan.',
              )
            }
            payload={(form) => ({
              id: popup.id,
              reason: form.get('reason'),
              ...(popup.kind === 'cost'
                ? { amount: integer(form.get('amount'), 0, 100000000000) }
                : {}),
            })}
          >
            {popup.kind === 'cost' && (
              <label>
                Total HPP pesanan (Rp)
                <IntegerField name="amount" required />
              </label>
            )}
            <label>
              Alasan
              <textarea
                name="reason"
                rows={3}
                minLength={5}
                maxLength={240}
                required
              />
            </label>
          </ActionForm>
        </Sheet>
      )}
    </>
  )
}
