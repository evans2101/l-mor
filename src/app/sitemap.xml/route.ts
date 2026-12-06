import { publicPaths } from '../../discovery'
import { canonicalUrl, publicOrigin } from '../../seo'

export const dynamic = 'force-static'
export function GET() {
  const origin = publicOrigin()
  const entries = origin
    ? publicPaths
        .map((path) => `  <url><loc>${canonicalUrl(path, origin)}</loc></url>`)
        .join('\n')
    : ''
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=UTF-8' },
  })
}
