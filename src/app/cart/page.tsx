import Cart from '../../components/Cart'
import { viewer, savedAddresses, loyalty } from '../../server/api'
export const metadata = {
  title: 'Shopping Bag | L’MOR',
  robots: { index: false, follow: false },
}
export default async function CartPage() {
  const user = await viewer()
  if (user?.role !== 'enduser') return <Cart />
  const [addresses, points] = await Promise.all([savedAddresses(), loyalty()])
  return (
    <Cart
      user={user}
      addresses={addresses}
      balance={Math.max(0, points.balance)}
    />
  )
}
