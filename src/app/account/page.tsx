import Link from 'next/link'
import { AuthForm, Logout } from '../../components/CommerceForms'
import {
  CustomerAccount,
  type CustomerTab,
} from '../../components/CustomerAccount'
import {
  viewer,
  accountOrders,
  savedAddresses,
  loyalty,
} from '../../server/api'
import './account.css'

export const metadata = {
  title: 'Akun | L’MOR',
  robots: { index: false, follow: false },
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; tab?: string; order?: string }>
}) {
  const [user, params] = await Promise.all([viewer(), searchParams])
  if (user?.role === 'enduser') {
    const tab: CustomerTab =
      params.tab === 'pesanan' ||
      params.tab === 'alamat' ||
      params.tab === 'poin' ||
      params.tab === 'profil'
        ? params.tab
        : 'ringkasan'
    const [orders, addresses, points] = await Promise.all([
      tab === 'ringkasan' || tab === 'pesanan' ? accountOrders() : [],
      tab === 'alamat' ? savedAddresses() : [],
      tab === 'ringkasan' || tab === 'poin'
        ? loyalty()
        : { balance: 0, entries: [] },
    ])
    return (
      <CustomerAccount
        key={`${tab}:${params.order ?? ''}`}
        user={user}
        tab={tab}
        orders={orders}
        addresses={addresses}
        loyalty={points}
        selectedOrder={params.order}
      />
    )
  }
  return (
    <main className="shell commerce-page">
      <div className="page-heading">
        <h1>Akun L’MOR.</h1>
      </div>
      {user ? (
        <>
          <Link href="/admin/" className="btn btn-dark">
            Dashboard Superadmin
          </Link>
          <Logout />
        </>
      ) : (
        <AuthForm fromCart={params.from === 'cart'} />
      )}
    </main>
  )
}
