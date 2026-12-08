# L’MOR Commerce

Storefront Next.js dengan [API Go dan PostgreSQL](https://github.com/evans2101/l-mor-be). Katalog, stok, harga, hero, lookbook, ongkir, program kemitraan, favorit, keranjang, dan pesanan dibaca dari API. Data awal disimpan dalam PostgreSQL saat pemasangan pertama.

## Docker Desktop

Jalankan `npm run docker:up` dari direktori frontend. Skrip mengambil checkout backend jika belum tersedia. Gunakan `LMOR_BACKEND_CONTEXT` jika checkout backend berada di lokasi lain.

- Storefront — http://localhost:5183/
- Akun — http://localhost:5183/account/
- Dashboard — http://localhost:5183/admin/
- Health — http://localhost:5183/api/health/

Bootstrap menyimpan kredensial lokal pada `.runtime/docker.env` dengan izin 0600. Superadmin masuk dengan email, password, dan kode TOTP dari autentikator (SHA-1, enam digit, interval 30 detik). Gunakan `LMOR_ADMIN_TOTP` untuk menyiapkan autentikator. Bagian Konten di dashboard menerima dokumen JSON yang dapat disunting. Pendaftaran reseller dan dropshipper masuk ke bagian Kemitraan dan diproses oleh superadmin.

Pada checkout GitHub yang bersih, `npm run sync:setup` mengaktifkan push setelah commit frontend. `npm run docker:sync` menarik pembaruan fast-forward dari kedua repo dan membangun ulang Compose saat ada commit baru.

PostgreSQL memakai volume `postgres-data`. Backup database dan `LMOR_DATA_KEY` bersama-sama. Database SQLite lama berada di volume terpisah dan belum diimpor. Checkout memakai konfirmasi pembayaran manual.

Publikasikan di HTTPS dengan `APP_ORIGIN` yang sama dengan origin toko. Tetapkan `SITE_URL` di runtime frontend untuk canonical, sitemap dan metadata publik. Tetapkan `LMOR_API_URL` dengan origin internal API jika memakai runtime terpisah. Atribusi foto ada di [THIRD_PARTY_ASSETS.md](./THIRD_PARTY_ASSETS.md).
