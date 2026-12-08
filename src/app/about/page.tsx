import { content } from '../../server/api'
import { About } from '../../components/Editorial'
import { metadataFor } from '../../seo'
import { JsonLd } from '../json-ld'

export async function generateMetadata() {
  return metadataFor('/about', undefined, (await content()).content)
}

export default async function AboutPage() {
  return (
    <>
      <JsonLd path="/about" />
      <About about={(await content()).content.about} />
    </>
  )
}
