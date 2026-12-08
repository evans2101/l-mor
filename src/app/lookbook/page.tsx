import { catalog, content } from '../../server/api'
import { Lookbook } from '../../components/Editorial'
import { metadataFor } from '../../seo'
import { JsonLd } from '../json-ld'

export const metadata = metadataFor('/lookbook')

export default async function LookbookPage() {
  const [products, data] = await Promise.all([catalog(), content()])
  return (
    <>
      <JsonLd path="/lookbook" />
      <Lookbook products={products} content={data.content} />
    </>
  )
}
