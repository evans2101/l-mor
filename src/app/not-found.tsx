import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="shell empty-state">
      <h1>Halaman tidak ditemukan.</h1>
      <Link className="btn btn-dark" href="/">
        Kembali ke beranda
      </Link>
    </main>
  )
}
