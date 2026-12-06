import { imageUrl, productById, products } from './data'

export const collections = {
  '/kaos-premium': {
    name: 'Kaos premium',
    title: 'Kaos Premium Harga Terjangkau',
    description:
      'Bandingkan kaos premium L’MOR: katun combed 240 gsm dengan potongan oversized dan washed cotton 220 gsm dengan potongan relaxed.',
    heading: 'Kaos premium harga terjangkau',
    products: ['essential-tee', 'washed-tee'],
    advice: [
      [
        'Pilih ketebalan yang sesuai',
        'Essential Oversized Tee memakai katun combed 240 gsm dengan jatuh kain yang lebih terstruktur. Everyday Washed Tee memakai washed cotton 220 gsm dengan tekstur yang lebih kasual.',
      ],
      [
        'Bandingkan potongan sebelum memilih ukuran',
        'Potongan oversized memberi ruang tambahan pada bahu dan badan. Jika ingin siluet lebih dekat ke tubuh, bandingkan panduan ukuran dengan kaos yang sudah terasa pas.',
      ],
    ],
  },
  '/kemeja': {
    name: 'Kemeja',
    title: 'Kemeja Pria dan Unisex | Oxford & Resort',
    description:
      'Jelajahi Studio Oxford Shirt berbahan katun oxford dan Weekend Resort Shirt berbahan linen cotton blend dari L’MOR.',
    heading: 'Kemeja untuk kerja dan akhir pekan',
    products: ['oxford-shirt', 'resort-shirt'],
    advice: [
      [
        'Oxford untuk tampilan lebih rapi',
        'Studio Oxford Shirt berpotongan regular. Kenakan dengan chino berpotongan lurus untuk busana smart casual.',
      ],
      [
        'Kerah terbuka untuk suasana santai',
        'Weekend Resort Shirt memiliki potongan boxy dan bahan campuran linen serta katun. Padukan dengan denim lurus atau celana warna netral.',
      ],
    ],
  },
  '/celana-kantor': {
    name: 'Celana kantor',
    title: 'Celana Kantor Pria & Padu Padan Smart Casual',
    description:
      'Temukan celana chino straight fit berbahan stretch twill dari L’MOR serta ide padu padan dengan kemeja oxford untuk ke kantor.',
    heading: 'Celana kantor untuk gaya smart casual',
    products: ['daily-chino'],
    advice: [
      [
        'Chino untuk kantor bergaya smart casual',
        'Daily Straight Chino memakai cotton stretch twill dengan potongan lurus. Padukan warna khaki atau navy dengan kemeja oxford dan sepatu yang sesuai aturan berpakaian di kantor.',
      ],
      [
        'Perhatikan pinggang dan panjang celana',
        'Ukur celana yang sudah terasa pas saat duduk dan berjalan. Untuk acara dengan aturan formal, cek apakah kantor mewajibkan celana bahan tailored.',
      ],
    ],
  },
} as const

export const programs = {
  '/join-reseller': {
    name: 'Join Reseller',
    title: 'Join Reseller L’MOR | Program Reseller Fashion',
    description:
      'Siapkan pendaftaran reseller L’MOR untuk menjual kembali koleksi kaos premium, kemeja, dan celana melalui toko online atau offline.',
    heading: 'Join reseller L’MOR',
    intro:
      'Untuk kamu yang ingin memilih stok pakaian sendiri dan menjual kembali koleksi L’MOR lewat toko, media sosial, atau marketplace.',
    advice: [
      [
        'Bagaimana cara kerja reseller L’MOR?',
        'Reseller umumnya membeli stok untuk dijual kembali dan menangani penjualan ke pelanggan melalui kanalnya sendiri. Cantumkan kanal dan produk yang diminati agar tim bisa memahami rencana kamu.',
      ],
      [
        'Berapa modal dan minimum pembeliannya?',
        'Harga mitra, minimum pembelian, dan ketentuan wilayah akan dikonfirmasi oleh tim L’MOR saat program dibuka.',
      ],
    ],
  },
  '/join-dropshipper': {
    name: 'Join Dropshipper',
    title: 'Join Dropshipper L’MOR | Program Dropship Fashion',
    description:
      'Siapkan pendaftaran dropshipper L’MOR dan ceritakan kanal penjualan online untuk koleksi kaos premium, kemeja, dan celana.',
    heading: 'Join dropshipper L’MOR',
    intro:
      'Untuk kamu yang ingin menjual koleksi L’MOR secara online tanpa menyimpan stok sendiri. Dalam model dropship, pemasok menangani pemenuhan pesanan.',
    advice: [
      [
        'Bagaimana cara kerja dropship L’MOR?',
        'Dropshipper memasarkan produk dan menerima pesanan melalui kanalnya sendiri. Ketentuan pemrosesan, pengiriman, dan retur akan dikonfirmasi oleh tim L’MOR sebelum program dimulai.',
      ],
      [
        'Apa yang perlu disiapkan untuk mendaftar?',
        'Siapkan nama, kota, dan kanal penjualan yang ingin digunakan. Kamu bisa menuliskan rencana kanal penjualan meski tokomu belum aktif.',
      ],
    ],
  },
} as const

export type CollectionPath = keyof typeof collections
export type ProgramPath = keyof typeof programs
export const collectionPaths = Object.keys(collections) as CollectionPath[]
export const programPaths = Object.keys(programs) as ProgramPath[]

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
export const publicPaths = [
  ...Object.keys(mainPages).filter((path) => path !== '/cart'),
  ...collectionPaths,
  ...programPaths,
  ...products.map((product) => `/product/${product.id}`),
]

export function getPageMeta(pathname: string) {
  const path = normalizePath(pathname)
  const collection = collections[path as CollectionPath]
  const program = programs[path as ProgramPath]
  const product = path.startsWith('/product/')
    ? productById(path.slice(9))
    : undefined
  const page = mainPages[path]
  const name =
    collection?.name ??
    program?.name ??
    product?.name ??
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
    image: product ? imageUrl(product) : undefined,
    indexable: publicPaths.includes(path),
  }
}
