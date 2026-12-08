import { apiURL } from '../../../server/api'

type Props = { params: Promise<{ segments: string[] }> }
async function proxy(request: Request, { params }: Props) {
  const { segments } = await params
  const [group, id] = segments
  const valid =
    (segments.length === 1 && ['health', 'admin-media'].includes(group)) ||
    (segments.length === 2 && group === 'shop' && /^[a-z-]+$/.test(id)) ||
    (segments.length === 2 && group === 'media' && /^[0-9a-f]{64}$/.test(id))
  if (!valid)
    return Response.json({ error: 'API tidak ditemukan.' }, { status: 404 })
  const url = apiURL('/api/' + segments.join('/'))
  url.search = new URL(request.url).search
  const headers = new Headers()
  for (const key of [
    'content-type',
    'origin',
    'sec-fetch-site',
    'cookie',
    'range',
  ]) {
    const value = request.headers.get(key)
    if (value) headers.set(key, value)
  }
  const init: RequestInit & { duplex?: 'half' } = {
    method: request.method,
    headers,
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
  }
  if (request.method === 'POST') {
    init.body = request.body
    init.duplex = 'half'
  }
  try {
    const response = await fetch(url, init)
    const result = new Headers()
    for (const key of [
      'content-type',
      'cache-control',
      'x-content-type-options',
      'content-security-policy',
      'content-range',
      'accept-ranges',
    ]) {
      const value = response.headers.get(key)
      if (value) result.set(key, value)
    }
    for (const cookie of response.headers.getSetCookie())
      result.append('set-cookie', cookie)
    return new Response(response.body, {
      status: response.status,
      headers: result,
    })
  } catch {
    return Response.json(
      { error: 'API L’MOR sedang tidak tersedia.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
export const GET = proxy
export const POST = proxy
