# BersihKilat POS — Kasir & Manajemen Laundry UMKM

Aplikasi web prototipe **POS (Kasir) & Manajemen Laundry UMKM** berbasis React, TypeScript, Tailwind CSS, dan Lucide Icons. Dirancang *mobile-first* dengan penyimpanan `localStorage` di browser sehingga dapat langsung dijalankan dan dibagikan sebagai aplikasi statis tanpa memerlukan server backend atau API key.

## Fitur Utama

- **Multi-Outlet Switcher**: Beralih cepat antara `Outlet 1 - Pusat` dan `Outlet 2 - Cabang`.
- **Tab Kasir (3 Langkah Cepat)**: Cari pelanggan lama atau input baru, pilih layanan preset (mendukung berat desimal kg / satuan pcs), nomor rak, catatan khusus, serta pembayaran Lunas / DP / Bayar Nanti.
- **Nota Digital 58mm & WhatsApp 1-Klik**: Preview struk thermal 58mm, kirim nota langsung ke WhatsApp pelanggan (`08xxx` otomatis diubah ke `628xxx`), dan simulasi cetak Bluetooth.
- **Tab Pesanan**: Pencarian nota, filter cepat (`Semua`, `Belum Lunas`, `Proses`, `Siap Diambil`, `Selesai`), ubah status bertahap, tombol **Kabari Selesai (WA)**, pelunasan transaksi, serta pembatalan nota terkunci PIN Owner.
- **Tab Laporan & Anti-Fraud (PIN Owner)**: Terkunci PIN 4 digit (default demo: `1234`). Menampilkan omzet hari ini, rincian Tunai vs QRIS/Transfer, piutang, pengeluaran operasional, estimasi laba bersih, dan Log Aktivitas.
- **Tab Pengaturan**: Kelola daftar layanan & harga preset, ubah PIN Owner, dan **Reset Data Demo**.

---

## Menjalankan di Komputer Lokal

Pastikan sudah menginstal [Node.js](https://nodejs.org/) (versi 18 atau lebih baru):

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.

---

## Cara Upload ke GitHub

1. Buat repository baru di [GitHub](https://github.com/new) (misalnya: `bersihkilat-pos-laundry`), jangan centang *Initialize with README*.
2. Jalankan perintah berikut di folder project:

```bash
git init
git add .
git commit -m "Initial commit: BersihKilat POS Laundry"
git branch -M main
git remote add origin https://github.com/USERNAME_KAMU/bersihkilat-pos-laundry.git
git push -u origin main
```

---

## Cara Publish Agar Bisa Diakses Teman

### Opsi 1: GitHub Pages (Otomatis & Gratis)

Project ini sudah dilengkapi workflow `.github/workflows/deploy.yml`:

1. Setelah kode di-push ke GitHub, buka repository kamu di browser.
2. Masuk ke menu **Settings** → **Pages**.
3. Pada bagian **Build and deployment** → **Source**, pilih **GitHub Actions**.
4. Tunggu sekitar 1–2 menit hingga proses build di tab **Actions** selesai (centang hijau).
5. Link publik akan muncul di halaman **Settings → Pages** (format: `https://USERNAME_KAMU.github.io/bersihkilat-pos-laundry/`) dan langsung bisa dibuka teman lewat HP maupun laptop!

### Opsi 2: Vercel / Netlify (Alternatif Instan)

1. Daftar/login di [Vercel](https://vercel.com) atau [Netlify](https://www.netlify.com) menggunakan akun GitHub.
2. Klik **Add New Project** → pilih repository `bersihkilat-pos-laundry`.
3. Biarkan pengaturan default (`Build command: npm run build`, `Output directory: dist`) lalu klik **Deploy**.
4. Dalam ~1 menit link `https://...vercel.app` siap dibagikan.

> **Catatan Data**: Karena aplikasi demo ini menggunakan `localStorage` browser, setiap teman yang membuka link akan langsung mendapatkan data demo awal yang tersimpan di perangkat/browser masing-masing.
