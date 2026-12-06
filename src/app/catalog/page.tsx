import Catalog from '../../components/Catalog'
import { metadataFor } from '../../seo'
import { JsonLd } from '../json-ld'

export const metadata = metadataFor('/catalog')

export default function CatalogPage() {
  return (
    <>
      <JsonLd path="/catalog" />
      <Catalog />
    </>
  )
}
