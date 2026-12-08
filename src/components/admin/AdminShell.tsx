'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, ChevronRight, Menu, X } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { Logout } from '../CommerceForms'
import { PaymentAlerts } from './Payments'
import { adminHref, navigation } from './navigation'

export function AdminShell({
  children,
  name,
  email,
}: {
  children: ReactNode
  name: string
  email: string
}) {
  const pathname = usePathname().replace(/\/+$/, '')
  const section =
    navigation.find(({ id }) => adminHref(id).slice(0, -1) === pathname) ??
    navigation[0]
  const mobile = useRef<HTMLDialogElement>(null)
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()

  function sidebar(close?: () => void) {
    return (
      <>
        <div className="admin-brand">
          <Link href="/admin/" onClick={close} aria-label="Ringkasan L’MOR">
            <strong>L’MOR</strong>
            <span>Commerce Studio</span>
          </Link>
          {close && (
            <button
              className="admin-icon"
              aria-label="Tutup menu"
              type="button"
              onClick={close}
            >
              <X size={20} />
            </button>
          )}
        </div>
        <nav className="admin-nav" aria-label="Modul superadmin">
          {navigation.map(({ id, label, icon: Icon }, i) => (
            <div key={id}>
              {i === 0 && <p>Workspace</p>}
              {id === 'konten' && <p>Pengelolaan</p>}
              <Link
                href={adminHref(id)}
                aria-current={section.id === id ? 'page' : undefined}
                onClick={close}
              >
                <Icon size={18} /> <span>{label}</span>
              </Link>
            </div>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <span aria-hidden="true">{initials}</span>
            <div>
              <strong>{name}</strong>
              <small title={email}>{email}</small>
            </div>
          </div>
          <Logout />
        </div>
      </>
    )
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">{sidebar()}</aside>
      <dialog
        className="admin-mobile-sidebar"
        ref={mobile}
        aria-label="Navigasi superadmin"
      >
        {sidebar(() => mobile.current?.close())}
      </dialog>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-breadcrumb">
            <button
              type="button"
              aria-label="Buka menu"
              className="admin-icon admin-mobile-menu"
              onClick={() => mobile.current?.showModal()}
            >
              <Menu size={22} />
            </button>
            <Link href="/admin/">Workspace</Link>
            <ChevronRight size={14} />
            <span>{section.label}</span>
          </div>
          <div className="admin-toolbar-actions">
            <PaymentAlerts />
            <Link className="admin-button admin-button-subtle" href="/">
              <span>Lihat toko</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </header>
        <main className="admin-main" id="admin-main" tabIndex={-1}>
          <a className="skip-link" href="#admin-main">
            Lewati ke konten
          </a>
          {children}
        </main>
      </div>
    </div>
  )
}
