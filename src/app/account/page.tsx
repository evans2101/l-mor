import Link from 'next/link'
import { AuthForm, Logout } from '../../components/CommerceForms'
import { viewer, accountOrders } from '../../server/api'
import { orderLabels } from '../../shop'

export const metadata = {
  title: 'Akun | L’MOR',
  robots: { index: false, follow: false },
}
const money = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})
export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>
}) {
  const user = await viewer()
  const params = await searchParams
  const orders = user?.role === 'enduser' ? await accountOrders() : []
  return (
    <main className="shell commerce-page">
      <div className="page-heading">
        <h1>Akun L’MOR.</h1>
        {user && (
          <p>
            {user.name} · {user.email}
          </p>
        )}
      </div>
      {!user ? (
        <AuthForm fromCart={params.from === 'cart'} />
      ) : (
        <>
          {user.role === 'superadmin' ? (
            <Link href="/admin/" className="btn btn-dark">
              Dashboard Superadmin
            </Link>
          ) : (
            <section className="commerce-section">
              <h2>Pesanan saya</h2>
              {orders.length ? (
                orders.map((order) => (
                  <details key={order.id} className="commerce-panel">
                    <summary>
                      {order.id.slice(0, 8)} · {orderLabels[order.status]} ·{' '}
                      {money.format(order.total)}
                    </summary>
                    <ul>
                      {order.lines.map((item) => (
                        <li key={`${item.id}:${item.color}:${item.size}`}>
                          {item.name}, {item.colorName}, {item.size} ×{' '}
                          {item.quantity}
                        </li>
                      ))}
                    </ul>
                  </details>
                ))
              ) : (
                <p>Belum ada pesanan.</p>
              )}
            </section>
          )}
          <Logout />
        </>
      )}
    </main>
  )
}
