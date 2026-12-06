import { structuredData } from '../seo'

export function JsonLd({ path }: { path: string }) {
  const data = structuredData(path)
  return (
    data && (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replace(/</g, '\\u003c'),
        }}
      />
    )
  )
}
