import type { Product } from '../data'
import { headers } from 'next/headers'
import { content } from '../server/api'
import { publicOrigin, structuredData } from '../seo'

export async function JsonLd({
  path,
  product,
}: {
  path: string
  product?: Product
}) {
  if (!publicOrigin()) return null
  const data = structuredData(path, product, (await content()).content)
  return (
    data && (
      <script
        type="application/ld+json"
        nonce={(await headers()).get('x-lmor-nonce') ?? undefined}
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replace(/</g, '\\u003c'),
        }}
      />
    )
  )
}
