import { catalog } from '../../server/api'
import Catalog from '../../components/Catalog'
import { metadataFor } from '../../seo'
import { JsonLd } from '../json-ld'

export const metadata = metadataFor('/catalog')

export default async function CatalogPage() {
  return (
    <>
      <JsonLd path="/catalog" />
      <Catalog products={await catalog()} />
    </>
  )
}
