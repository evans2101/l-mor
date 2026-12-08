'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Bell } from 'lucide-react'
import { number } from '../../price'

export function PaymentAlerts() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    const refresh = async () => {
      try {
        const result = await fetch('/api/shop/admin-payment-alerts/', {
          cache: 'no-store',
          signal: controller.signal,
        })
        if (result.ok) setCount((await result.json()).submitted)
      } catch {
        // Keep the last count when the network is unavailable.
      }
    }
    void refresh()
    const timer = window.setInterval(refresh, 15000)
    window.addEventListener('focus', refresh)
    return () => {
      controller.abort()
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [])
  return (
    <Link
      href="/admin/pesanan/?payment=submitted"
      className="admin-button"
      aria-label={`Pembayaran perlu diverifikasi, ${number.format(count)} pesanan`}
    >
      <Bell size={18} />
      {count > 0 && (
        <span className="admin-tag admin-tag-warning">
          {number.format(count)}
        </span>
      )}
    </Link>
  )
}

export function PaymentQRSettings() {
  const [state, setState] = useState({ message: '', error: false })
  const [saving, setSaving] = useState(false)
  const [version, setVersion] = useState(0)
  const [missing, setMissing] = useState(false)
  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (saving) return
    setSaving(true)
    setState({ message: '', error: false })
    try {
      const res = await fetch('/api/admin-media/?purpose=payment', {
        method: 'POST',
        body: new FormData(form),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Gagal menyimpan QR.')
      }
      setMissing(false)
      setVersion(version + 1)
      setState({
        message: 'QR pembayaran tersimpan untuk pesanan baru.',
        error: false,
      })
      form.reset()
    } catch (error) {
      setState({
        message: error instanceof Error ? error.message : 'Gagal menyimpan QR.',
        error: true,
      })
    } finally {
      setSaving(false)
    }
  }
  return (
    <details className="admin-card admin-payment-settings">
      <summary>Pengaturan QR pembayaran</summary>
      <div className="admin-payment-settings-body">
        {!missing ? (
          <img
            alt="QR pembayaran L’MOR yang aktif"
            width="160"
            height="160"
            src={`/api/shop/payment-qr/?version=${version}`}
            onError={() => setMissing(true)}
          />
        ) : (
          <p>Belum ada QR pembayaran aktif.</p>
        )}
        <form onSubmit={upload} className="commerce-form">
          <label>
            Unggah gambar QR (PNG/JPEG)
            <input
              name="photo"
              type="file"
              accept="image/png,image/jpeg"
              required
            />
          </label>
          <button type="submit" className="btn btn-dark" disabled={saving}>
            {saving ? 'Menyimpan…' : 'Aktifkan QR'}
          </button>
          {state.message && (
            <p role={state.error ? 'alert' : 'status'}>{state.message}</p>
          )}
        </form>
      </div>
    </details>
  )
}
