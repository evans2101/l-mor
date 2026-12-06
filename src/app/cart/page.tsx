import Cart from '../../components/Cart'
import { metadataFor } from '../../seo'
import { JsonLd } from '../json-ld'

export const metadata = metadataFor('/cart')

export default function CartPage() {
  return (
    <>
      <JsonLd path="/cart" />
      <Cart />
    </>
  )
}
