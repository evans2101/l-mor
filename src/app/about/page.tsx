import { About } from '../../components/Editorial'
import { metadataFor } from '../../seo'
import { JsonLd } from '../json-ld'

export const metadata = metadataFor('/about')

export default function AboutPage() {
  return (
    <>
      <JsonLd path="/about" />
      <About />
    </>
  )
}
