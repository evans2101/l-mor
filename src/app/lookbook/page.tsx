import { Lookbook } from '../../components/Editorial'
import { metadataFor } from '../../seo'
import { JsonLd } from '../json-ld'

export const metadata = metadataFor('/lookbook')

export default function LookbookPage() {
  return (
    <>
      <JsonLd path="/lookbook" />
      <Lookbook />
    </>
  )
}
