import { imageUrl, type Product } from './data'
import type { StoreContent } from './content'

const mainPages: Record<string, { name: string; description: string }> = {
  '/': {
    name: 'The Everyday Edit',
    description:
      'L’MOR menghadirkan kaos premium, kemeja, dan celana untuk gaya sehari-hari. Jelajahi koleksi serta program reseller dan dropshipper.',
  },
  '/catalog': {
    name: 'Koleksi Pakaian',
    description:
      'Lihat katalog L’MOR dan bandingkan bahan, potongan, warna, dan ukuran kaos, kemeja, jaket, serta celana.',
  },
  '/lookbook': {
    name: 'Lookbook',
    description:
      'Temukan padu padan kaos, kemeja oxford, jaket utility, denim, dan chino dari L’MOR.',
  },
  '/about': {
    name: 'Tentang L’MOR',
    description:
      'Kenali L’MOR, label pakaian sehari-hari dengan fokus pada proporsi, tekstur, dan warna.',
  },
  '/cart': {
    name: 'Shopping bag',
    description:
      'Lihat produk dan pilihan ukuran yang kamu simpan di shopping bag L’MOR.',
  },
}

export const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/'
export function getPageMeta(
  pathname: string,
  item?: Product,
  content?: StoreContent,
) {
  const path = normalizePath(pathname)
  const collection = content?.collections[path]
  const program = content?.programs[path]
  const product = item
  const page = mainPages[path]
  const name =
    collection?.name ??
    program?.name ??
    product?.name ??
    (path === '/about' ? content?.about.title : undefined) ??
    page?.name ??
    'Halaman tidak ditemukan'
  const heading = collection?.title ?? program?.title ?? name
  return {
    name,
    title: program ? program.title : `${heading} | L’MOR`,
    description:
      collection?.description ??
      program?.description ??
      (product &&
        `${product.name}. ${product.material}. ${product.description}`) ??
      page?.description ??
      'Jelajahi koleksi dan program kemitraan L’MOR.',
    image: product ? imageUrl(product) : content?.hero.image,
    indexable: Boolean(
      item || collection || program || (page && path !== '/cart'),
    ),
  }
}
