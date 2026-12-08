'use client'

import { useState, type ReactNode, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'

export async function send(action: string, body: unknown) {
  const response = await fetch(`/api/shop/${action}/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error ?? 'Permintaan gagal.')
  return data
}

export function ActionForm({
  action,
  label,
  payload,
  after,
  successMessage = 'Berhasil.',
  children,
}: {
  action: string
  label: string
  payload?: (data: FormData) => unknown
  successMessage?: string
  after?: (data: { role?: string; id?: string }) => void
  children?: ReactNode
}) {
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setMessage('')
    setFailed(false)
    try {
      const form = new FormData(event.currentTarget)
      const result = await send(
        action,
        payload ? payload(form) : Object.fromEntries(form),
      )
      if (['register', 'login', 'logout', 'checkout'].includes(action))
        window.dispatchEvent(new Event('lmor:basket'))
      after?.(result)
      router.refresh()
      setMessage(successMessage)
    } catch (error) {
      setFailed(true)
      setMessage(error instanceof Error ? error.message : 'Permintaan gagal.')
    } finally {
      setSaving(false)
    }
  }
  return (
    <form className="commerce-form" onSubmit={submit}>
      {children}
      <button className="btn btn-dark" disabled={saving}>
        {saving ? 'Memproses…' : label}
      </button>
      {message && <p role={failed ? 'alert' : 'status'}>{message}</p>}
    </form>
  )
}

export function AuthForm({ fromCart }: { fromCart: boolean }) {
  const [register, setRegister] = useState(false)
  const router = useRouter()
  return (
    <div className="commerce-panel account-form">
      <ActionForm
        key={String(register)}
        action={register ? 'register' : 'login'}
        label={register ? 'Daftar' : 'Masuk'}
        after={(data) =>
          router.push(
            data.role === 'superadmin'
              ? '/admin/'
              : fromCart
                ? '/cart/'
                : '/account/',
          )
        }
      >
        {register && (
          <label>
            Nama lengkap
            <input name="name" required maxLength={100} autoComplete="name" />
          </label>
        )}
        {register && (
          <label>
            Nomor HP
            <input
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              minLength={8}
              maxLength={24}
            />
          </label>
        )}
        <label>
          Email
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={register ? 14 : 1}
            autoComplete={register ? 'new-password' : 'current-password'}
          />
        </label>
        {!register && (
          <details>
            <summary>Masuk sebagai superadmin</summary>
            <label>
              Kode autentikator
              <input
                name="otp"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                autoComplete="one-time-code"
              />
            </label>
          </details>
        )}
      </ActionForm>
      <button
        type="button"
        className="text-link"
        onClick={() => setRegister(!register)}
      >
        {register ? 'Punya akun? Masuk' : 'Buat akun pelanggan'}
      </button>
    </div>
  )
}

export function Logout() {
  const router = useRouter()
  return (
    <ActionForm
      action="logout"
      label="Keluar"
      after={() => router.replace('/account/')}
    />
  )
}
