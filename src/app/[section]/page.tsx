import { notFound } from 'next/navigation'
import { CollectionLanding, ProgramLanding } from '../../components/Discovery'
import { collectionPaths, programPaths } from '../../discovery'
import { metadataFor } from '../../seo'
import { JsonLd } from '../json-ld'

type Props = { params: Promise<{ section: string }> }
export const dynamicParams = false
export function generateStaticParams() {
  return [...collectionPaths, ...programPaths].map((path) => ({
    section: path.slice(1),
  }))
}
export async function generateMetadata({ params }: Props) {
  return metadataFor('/' + (await params).section)
}

export default async function SectionPage({ params }: Props) {
  const path = '/' + (await params).section
  const collection = collectionPaths.find((value) => value === path)
  const program = programPaths.find((value) => value === path)
  const content = collection ? (
    <CollectionLanding path={collection} />
  ) : program ? (
    <ProgramLanding key={program} path={program} />
  ) : (
    notFound()
  )
  return (
    <>
      <JsonLd path={path} />
      {content}
    </>
  )
}
