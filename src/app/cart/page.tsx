import Cart from '../../components/Cart'
import { viewer } from '../../server/api'
export const metadata = {
  title: 'Shopping Bag | L’MOR',
  robots: { index: false, follow: false },
}
export default async function CartPage() {
  return <Cart signedIn={(await viewer())?.role === 'enduser'} />
}
