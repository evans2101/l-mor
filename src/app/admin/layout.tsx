import { notFound, redirect } from 'next/navigation'
import type { ReactNode } from 'react'
import { viewer } from '../../server/api'
import { AdminShell } from '../../components/admin/AdminShell'
import './admin.css'

export const metadata = {
  title: 'Dashboard | L’MOR',
  robots: { index: false, follow: false },
}

export default async function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  const user = await viewer()
  if (!user) redirect('/account/')
  if (user.role !== 'superadmin') notFound()
  return (
    <AdminShell name={user.name} email={user.email}>
      {children}
    </AdminShell>
  )
}
