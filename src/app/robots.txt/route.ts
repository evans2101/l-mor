import { publicOrigin } from '../../seo'

export const dynamic = 'force-dynamic'
export function GET() {
  const origin = publicOrigin()
  return new Response(
    `User-agent: *\nAllow: /\n${origin ? `Sitemap: ${origin}/sitemap.xml\n` : ''}`,
    { headers: { 'Content-Type': 'text/plain; charset=UTF-8' } },
  )
}
