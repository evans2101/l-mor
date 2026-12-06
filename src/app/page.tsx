import { Home } from '../components/Editorial'
import { metadataFor } from '../seo'
import { JsonLd } from './json-ld'

export const metadata = metadataFor('/')
export default function HomePage() {
  return (
    <>
      <JsonLd path="/" />
      <Home />
    </>
  )
}
