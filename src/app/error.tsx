'use client'

export default function StoreError({ reset }: { reset: () => void }) {
  return (
    <main className="shell commerce-page">
      <h1>Data belum bisa dimuat.</h1>
      <p>Coba lagi untuk memuat data terbaru dari L’MOR.</p>
      <button className="btn btn-dark" onClick={reset}>
        Muat ulang
      </button>
    </main>
  )
}
