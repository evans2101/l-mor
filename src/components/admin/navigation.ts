import {
  ClipboardList,
  FileText,
  LayoutGrid,
  Package,
  ScrollText,
  Shirt,
  UsersRound,
  Wallet,
} from 'lucide-react'

export const navigation = [
  {
    id: '',
    label: 'Ringkasan',
    icon: LayoutGrid,
    description: 'Pantau aktivitas utama toko L’MOR.',
  },
  {
    id: 'katalog',
    label: 'Katalog',
    icon: Shirt,
    description: 'Kelola produk, harga, foto, dan publikasi di toko.',
  },
  {
    id: 'inventaris',
    label: 'Inventaris',
    icon: Package,
    description: 'Pantau dan sesuaikan stok setiap warna dan ukuran.',
  },
  {
    id: 'pesanan',
    label: 'Pesanan',
    icon: ClipboardList,
    description: 'Tinjau pesanan pelanggan dan perbarui status pemenuhan.',
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: Wallet,
    description: 'Pantau penjualan, harga pokok, biaya, dan laba rugi toko.',
  },
  {
    id: 'konten',
    label: 'Konten',
    icon: FileText,
    description: 'Kelola konten dan pengaturan yang tampil di toko.',
  },
  {
    id: 'kemitraan',
    label: 'Kemitraan',
    icon: UsersRound,
    description: 'Tinjau pendaftaran reseller dan dropshipper.',
  },
  {
    id: 'audit',
    label: 'Audit',
    icon: ScrollText,
    description: 'Lacak perubahan operasional yang dilakukan superadmin.',
  },
] as const

export type Section = (typeof navigation)[number]['id']
export const adminHref = (id: Section) => (id ? `/admin/${id}/` : '/admin/')
