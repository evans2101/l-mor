import { catalog, content } from '../../server/api'
import { notFound } from 'next/navigation'
import { CollectionLanding, ProgramLanding } from '../../components/Discovery'
import { metadataFor } from '../../seo'
import { JsonLd } from '../json-ld'

type Props = { params: Promise<{ section: string }> }
export async function generateMetadata({ params }: Props) {
  const path = '/' + (await params).section
  return metadataFor(path, undefined, (await content()).content)
}
export default async function SectionPage({ params }: Props) {
  const path = '/' + (await params).section
  const { content: data } = await content()
  if (!data.collections[path] && !data.programs[path]) notFound()
  return (
    <>
      <JsonLd path={path} />
      {data.collections[path] ? (
        <CollectionLanding path={path} products={await catalog()} />
      ) : (
        <ProgramLanding key={path} path={path} />
      )}
    </>
  )
}
