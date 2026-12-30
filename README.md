# KerenYesApp — Kasir & Pencatatan Harian UMKM

Aplikasi web mobile-first untuk operasional harian UMKM **Keren Yes Chicken (Cabang Pinang Ranti)**, dibangun berdasarkan 14 aset referensi UI Figma (`Kerenyes`).

## Tech Stack
- **Frontend:** React 19 + Vite + TypeScript
- **Styling & Ikon:** Tailwind CSS v4 + `lucide-react`
- **Routing & State:** React Router + React Context + Optimistic UI (`localStorage` fallback bila Supabase belum dihubungkan)
- **Backend / Database:** Supabase (PostgreSQL, RLS aktif, RPC atomik)

## Fitur Utama
1. **Beranda (`/`):** Ringkasan penjualan harian, sisa potongan ayam, pengeluaran, menu cepat gerai, serta popup **Ganti Hari** (`1b`) untuk memulai **Hari Baru** (`1c`) tanpa menghapus riwayat transaksi.
2. **Stok Awal (`/stok`):** Input pembelian ayam utuh dengan konversi otomatis `1 ekor = 9 potong` (Dada ×3, Paha Atas ×2, Paha Bawah ×2, Sayap ×2), daftar 9 bahan baku & kemasan, plus modal **Konfirmasi Stok Tersimpan** (`2b`).
3. **Kasir Cepat (`/kasir`):** Grid 9 menu dengan state kosong (`3a`) dan aktif (`3`), validasi stok real-time, pilihan metode pembayaran (`Tunai`, `QRIS`, `Transfer`), edit transaksi tersimpan, modal **Transaksi Tersimpan** (`3b` & mode ringkas `3c`), serta tombol **Cetak Struk**.
4. **Keuangan (`/keuangan`):** Rekap Harian, Mingguan, dan Bulanan, laba bersih (`Total Penjualan − Modal − Pengeluaran`), laba kotor, rincian modal & pengeluaran, menu terbeli, dan bottom sheet **Pilih Tanggal Rekap** (`4b`).
5. **Catat Pengeluaran (`/pengeluaran`):** Pilihan kategori (`Listrik`, `Bensin Motor`, `Tak Terduga`), nominal cepat, catatan, tanggal operasional, hapus catatan, dan popup **Pengeluaran Tersimpan** (`5b`).

## Menjalankan Lokal
```bash
npm install
npm run dev
```

Tanpa konfigurasi `.env.local`, aplikasi berjalan otomatis dalam mode **Tersimpan lokal** dengan data awal sesuai referensi Figma (`2026-12-02`: penjualan Rp 669.000, modal Rp 445.000, pengeluaran Rp 85.000, laba bersih Rp 139.000).

## Setup Supabase (PostgreSQL)
1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor** → salin & jalankan seluruh isi file [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
3. Salin `.env.example` menjadi `.env.local`, lalu isi:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
4. Restart `npm run dev`. Status di Beranda akan otomatis berubah menjadi **Tersinkron Supabase**.
