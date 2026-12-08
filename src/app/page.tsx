import { catalog, content } from '../server/api'
import { Home } from '../components/Editorial'
import { metadataFor } from '../seo'
import { JsonLd } from './json-ld'

export async function generateMetadata() {
  return metadataFor('/', undefined, (await content()).content)
}
export default async function HomePage() {
  const [products, data] = await Promise.all([catalog(), content()])
  return (
    <>
      <JsonLd path="/" />
      <Home products={products} content={data.content} />
    </>
  )
}
