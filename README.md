# L’MOR

Storefront editorial berbasis Next.js App Router. Katalog, halaman produk, lookbook, dan halaman kemitraan diprarender menjadi HTML. Favorit dan shopping bag tersimpan di browser.

## Localhost dan GitHub

Gunakan Node.js 22.12+ dan akun GitHub yang memiliki akses tulis ke `evans2101/l-mor`.

```sh
npm install --no-package-lock
npm run sync:setup
npm run dev:sync
```

Buka http://localhost:5173. Untuk port lain gunakan `npm run dev:sync -- --port 5174`. Fast Refresh menampilkan perubahan yang disimpan di folder kerja. Setelah setup di setiap clone, setiap commit lokal dipush ke cabang yang sama di origin. Saat server sinkronisasi berjalan, ia memeriksa GitHub setiap 20 detik. Pembaruan fast-forward ditarik jika working tree bersih. Server dimulai ulang saat dependensi berubah. Jika riwayat bercabang, Git meminta merge biasa.

## Build dan SEO

```sh
npm test
npm run build
```

Build menghasilkan `out/`. Sajikan folder ini di root domain melalui hosting yang mendukung index direktori dan `404.html`. Tetapkan `SITE_URL` ke origin HTTPS resmi L’MOR untuk mengaktifkan canonical, Open Graph, JSON-LD, dan daftar URL sitemap. Build tanpa domain menandai halaman sebagai `noindex`. Checkout tetap demo dan dikecualikan dari sitemap.

Set `NEXT_PUBLIC_PARTNER_WHATSAPP` ke nomor WhatsApp resmi dalam format kode negara tanpa tanda plus. Nilai lama `VITE_PARTNER_WHATSAPP` perlu dipindahkan ke variabel baru. Form reseller dan dropshipper menawarkan draf untuk diunduh ketika nomor belum dikonfigurasi.

Foto produk WebP ada di `public/media/`. Riset 20.000 keyword dapat dibuat ulang dengan `python3 scripts/generate-keywords-20000.py`. Atribusi aset ada di [THIRD_PARTY_ASSETS.md](./THIRD_PARTY_ASSETS.md).
