import { catalog, content } from '../../server/api'
import { canonicalUrl, publicOrigin } from '../../seo'

export const dynamic = 'force-dynamic'
export async function GET() {
  const origin = publicOrigin()
  let entries = ''
  if (origin) {
    const [products, { content: data }] = await Promise.all([
      catalog(),
      content(),
    ])
    const paths = [
      '/',
      '/catalog',
      '/lookbook',
      '/about',
      ...Object.keys(data.collections),
      ...Object.keys(data.programs),
      ...products.map((product) => `/product/${product.id}`),
    ]
    entries = paths
      .map((path) => `  <url><loc>${canonicalUrl(path, origin)}</loc></url>`)
      .join('\n')
  }
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
    {
      headers: { 'Content-Type': 'application/xml; charset=UTF-8' },
    },
  )
}
