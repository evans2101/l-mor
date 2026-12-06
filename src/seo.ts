import type { Metadata } from 'next'
import { collections, getPageMeta, type CollectionPath } from './discovery'

export function publicOrigin() {
  const value = process.env.SITE_URL?.trim()
  if (!value) return undefined
  const url = new URL(value)
  if (
    url.protocol !== 'https:' ||
    !url.hostname.includes('.') ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash ||
    /^(localhost|127\.|0\.)/.test(url.hostname)
  ) {
    throw new Error(
      'SITE_URL harus berupa origin HTTPS publik tanpa path atau kredensial.',
    )
  }
  return url.origin
}

export function canonicalUrl(path: string, origin: string) {
  return new URL(path === '/' ? '/' : path.replace(/\/+$/, '') + '/', origin)
    .href
}

export function metadataFor(path: string): Metadata {
  const page = getPageMeta(path)
  const origin = publicOrigin()
  const index = Boolean(origin && page.indexable)
  const url = origin && canonicalUrl(path, origin)
  const image = page.image ?? '/media/campaign.webp'
  return {
    title: page.title,
    description: page.description,
    robots: { index, follow: true },
    alternates: url ? { canonical: url } : undefined,
    openGraph:
      url && index
        ? {
            title: page.title,
            description: page.description,
            url,
            type: 'website',
            locale: 'id_ID',
            siteName: 'L’MOR',
            images: [new URL(image, origin).href],
          }
        : undefined,
    twitter:
      url && index
        ? {
            card: 'summary_large_image',
            title: page.title,
            description: page.description,
            images: [new URL(image, origin).href],
          }
        : undefined,
  }
}

export function structuredData(path: string) {
  const origin = publicOrigin()
  const page = getPageMeta(path)
  if (!origin || !page.indexable) return undefined
  const url = canonicalUrl(path, origin)
  const base = { '@context': 'https://schema.org' }
  if (path === '/')
    return {
      ...base,
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${origin}/#organization`,
          name: 'L’MOR',
          url,
        },
        {
          '@type': 'WebSite',
          name: 'L’MOR',
          url,
          inLanguage: 'id',
          publisher: { '@id': `${origin}/#organization` },
        },
      ],
    }
  const collection = collections[path as CollectionPath]
  const breadcrumb = [['Beranda', '/']]
  if (path.startsWith('/product/')) breadcrumb.push(['Koleksi', '/catalog'])
  breadcrumb.push([page.name, path])
  return {
    ...base,
    '@graph': [
      {
        '@type': collection ? 'CollectionPage' : 'WebPage',
        name: page.name,
        url,
        description: page.description,
        inLanguage: 'id',
        ...(collection
          ? {
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: collection.products.map((id, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  url: canonicalUrl(`/product/${id}`, origin),
                })),
              },
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumb.map(([name, href], i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name,
          item: canonicalUrl(href, origin),
        })),
      },
    ],
  }
}
