import { redirect, notFound } from 'next/navigation'
import { CommerceAdmin } from '../../components/CommerceAdmin'
import {
  viewer,
  adminCatalog,
  adminOrders,
  adminMedia,
  adminAudit,
  adminPartners,
  content,
} from '../../server/api'

export const metadata = {
  title: 'Dashboard | L’MOR',
  robots: { index: false, follow: false },
}
export default async function AdminPage() {
  const user = await viewer()
  if (!user) redirect('/account/')
  if (user.role !== 'superadmin') notFound()
  const [entries, media, orders, audit, partners, document] = await Promise.all(
    [
      adminCatalog(),
      adminMedia(),
      adminOrders(),
      adminAudit(),
      adminPartners(),
      content(),
    ],
  )
  return (
    <main className="shell commerce-page">
      <div className="page-heading">
        <h1>Dashboard.</h1>
        <p>Superadmin L’MOR</p>
      </div>
      <CommerceAdmin
        {...{ entries, media, orders, audit, partners, document }}
      />
    </main>
  )
}
