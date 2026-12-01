# Sistem Informasi Terpadu SCM & CRM

Aplikasi web terintegrasi **Supply Chain Management (SCM)** dan **Customer Relationship Management (CRM)** untuk studi kasus distributor perangkat komputer & IT. Dibangun menggunakan **Laravel 13**, **Inertia.js**, **React 19**, **TypeScript**, dan **Tailwind CSS v4** untuk memenuhi penugasan mata kuliah Sistem Informasi.

- **Penyusun:** Achmad Ridho Fa'iz (`230411100197`) — Sistem Informasi, Universitas Trunojoyo Madura
- **Dosen Pengampu:** Kurniawan Permana
- **Repositori:** `https://github.com/rhindottire/SCM-CRM-Terpadu`

---

## Fitur Utama Sesuai Spesifikasi

1. **Pemisahan 4 Peran & *Quick Role Switcher*:**
   Aplikasi memisahkan alur kerja ke dalam 4 peran: **Admin Gudang**, **Pembelian (Purchasing)**, **Sales / CS**, dan **Pemilik (Owner)**. Untuk mempermudah demo dan pengujian, tersedia tombol **Ganti Peran** di header kanan atas tanpa perlu login ulang.
2. **Otomasi Permintaan Pengadaan Tanpa Tombol (*Zero-Click Replenishment*):**
   Setiap kali transaksi penjualan (`Sales Order`), koreksi stok manual, maupun perubahan batas minimum membuat `current_stock <= min_stock`, sistem otomatis menerbitkan **Purchase Request (PR)** (`PR-AUTO-...`) ke antrean Tim Pembelian dengan jumlah usulan `(min_stock × 2) - current_stock` (selama belum ada PR aktif untuk produk tersebut).
3. **Laporan Stok Dinamis Berdasarkan Tanggal (*Point-in-Time Reconciliation*):**
   Menghitung **Stok Awal**, **Total Masuk (+)**, **Total Keluar (-)**, **Stok Akhir**, serta valuasi aset secara akurat berdasarkan rentang tanggal `[start_date, end_date]`.
4. **Catatan Aktivitas Penting (*Audit Trail*):**
   Merekam secara kronologis seluruh aktivitas pengguna maupun aksi sistem otonom (perpindahan peran, pembuatan produk, mutasi stok, penerbitan PR otomatis, persetujuan PO, penerimaan barang, pesanan penjualan, dan pembaruan tiket keluhan).

---

## Prasyarat & Cara Menjalankan Aplikasi

### Prasyarat
- **PHP** `>= 8.3` (dengan ekstensi `pdo_sqlite` / `sqlite3`, `mbstring`, `openssl` aktif)
- **Composer** `2.x`
- **Node.js** & **npm**

### Langkah Instalasi Lokal
1. Masuk ke direktori proyek dan pasang seluruh dependensi:
   ```bash
   composer install
   npm install
   ```
2. Siapkan berkas environment `.env` dan file database SQLite:
   ```bash
   cp .env.example .env
   touch database/database.sqlite
   ```
   > **Catatan Konfigurasi `.env`:** Pastikan nilai `DB_DATABASE` pada `.env` mengarah ke lokasi file `database/database.sqlite` di mesin Anda (atau hapus/ubah path lama jika berasal dari komputer lain), lalu jalankan `php artisan key:generate` jika `APP_KEY` belum terisi.
3. Jalankan migrasi dan pengisian data awal (*seeder*):
   ```bash
   php artisan migrate:fresh --seed
   ```
4. Kompilasi aset frontend:
   ```bash
   npm run build
   ```
   *(Untuk mode pengembangan dengan hot-reload, gunakan `npm run dev` pada terminal terpisah.)*
5. Jalankan server Laravel:
   ```bash
   php artisan serve
   ```
6. Buka aplikasi melalui peramban di: `http://127.0.0.1:8000`

---

## Panduan Menggunakan Aplikasi

Saat pertama kali dibuka, aplikasi menampilkan peran default **Pemilik (Owner)** di halaman **Dashboard KPI** (`/dashboard`).

### 1. Mengganti Peran (*Quick Role Switcher*)
Di bilah atas kanan terdapat kontrol **Ganti Peran** berisi empat pilihan:
- **`Admin Gudang`** — Membuka menu **SCM — Gudang (Inventory)**, **Dashboard KPI**, **Laporan Stok Dinamis**, dan **Catatan Aktivitas**.
- **`Pembelian`** — Membuka menu **SCM — Pembelian (Procurement)**, **Dashboard KPI**, **Laporan Stok Dinamis**, dan **Catatan Aktivitas**.
- **`Sales / CS`** — Membuka menu **CRM — Sales & Support**, **Dashboard KPI**, **Laporan Stok Dinamis**, dan **Catatan Aktivitas**.
- **`Pemilik`** — Membuka akses penuh ke seluruh modul SCM, CRM, Analitik, dan Audit.

Setiap pergantian peran otomatis dicatat ke dalam **Catatan Aktivitas**.

---

### 2. Panduan Modul Admin Gudang (`SCM — Gudang`)

1. **Barang & Min-Stok (`/warehouse/products`)**
   - Gunakan filter **Kategori** atau **Status Stok** (`Semua`, `Kritis`, `Aman`) untuk memantau persediaan. Produk dengan `current_stock <= min_stock` ditandai sebagai stok kritis.
   - Klik tombol tambah produk untuk mendaftarkan barang baru (SKU, nama, kategori, satuan, harga beli, harga jual, batas stok minimum, stok awal, dan pemasok utama).
   - Klik edit pada produk untuk memperbarui data atau menaikkan/menurunkan batas `min_stock`. Jika `stok awal = 0` atau perubahan `min_stock` menyebabkan `current_stock <= min_stock`, sistem otomatis membuat PR pengadaan.

2. **Mutasi & Koreksi (`/warehouse/mutations`)**
   - Menampilkan riwayat mutasi keluar/masuk beserta nomor referensi (`INIT-...`, `SO-...`, `PO-...`, `ADJ-...`), stok sebelum, dan stok sesudah.
   - Gunakan form **Koreksi / Penyesuaian Stok** untuk menyesuaikan jumlah stok fisik hasil *stock opname* beserta alasan wajib. Jika stok turun ke `<= min_stock`, PR otomatis terbit.

3. **Penerimaan Barang PO (`/warehouse/receipts`)**
   - Menampilkan daftar **Purchase Order (PO)** yang telah disetujui Tim Pembelian (status `disetujui`) maupun yang sudah diterima (`diterima`).
   - Klik tombol terima barang pada PO berstatus `disetujui` saat barang fisik tiba di gudang. Sistem akan otomatis menambah `current_stock`, mencatat mutasi masuk (`in`), mengubah status PO menjadi `diterima`, dan menutup PR terkait menjadi `selesai`.

---

### 3. Panduan Modul Tim Pembelian (`SCM — Pembelian`)

1. **Permintaan Otomatis (`/purchasing/requests`)**
   - Menampilkan daftar *Purchase Request* (`PR-AUTO-...`) yang diterbitkan otomatis oleh sistem ketika stok produk menembus batas minimum.
   - Klik tombol persetujuan pada PR berstatus `menunggu_persetujuan`, pilih pemasok, sesuaikan kuantitas dan harga beli satuan jika perlu, lalu simpan untuk menerbitkan **Purchase Order (PO)** resmi berstatus `disetujui` (tanggal estimasi tiba dihitung otomatis dari `lead_time_days` pemasok).

2. **Pesanan Pembelian (PO) (`/purchasing/orders`)**
   - Memantau seluruh PO yang telah diterbitkan, rincian item, total nilai pembelian, estimasi tanggal kirim, dan status penerimaan gudang.

3. **Master Pemasok (`/purchasing/suppliers`)**
   - Melihat daftar pemasok rekanan serta menambah pemasok baru (kode pemasok, nama perusahaan, kontak PIC, telepon, email, alamat, *lead time* pengiriman dalam hari, dan status `aktif` / `nonaktif`).

---

### 4. Panduan Modul Sales & Customer Service (`CRM — Sales & Support`)

1. **Master Pelanggan (`/sales/customers`)**
   - Melihat daftar pelanggan beserta jumlah pesanan dan tiket keluhan masing-masing.
   - Menambahkan pelanggan baru dengan kategori segmen: `retail`, `corporate`, `reseller`, atau `vip`.

2. **Pesanan Penjualan (SO) (`/sales/orders`)**
   - Membuat transaksi penjualan baru dengan memilih pelanggan, metode pembayaran, dan satu atau lebih produk beserta kuantitasnya.
   - Sistem memvalidasi ketersediaan stok terlebih dahulu. Saat pesanan disimpan, stok produk otomatis terpotong (mutasi `out`); apabila sisa stok menyentuh `<= min_stock`, sistem langsung menerbitkan PR pengadaan baru ke Tim Pembelian tanpa tombol tambahan.

3. **Tiket Keluhan CS (`/crm/tickets`)**
   - Mencatat keluhan atau pertanyaan purnajual pelanggan dengan tingkat prioritas `rendah`, `sedang`, `tinggi`, atau `darurat`.
   - Memfilter tiket berdasarkan status (`all`, `open`, `in_progress`, `resolved`, `closed`) serta memperbarui progres status dan catatan penyelesaian (`resolution_notes`).

---

### 5. Panduan Modul Pemilik & Analitik (`Utama` & `Analitik & Audit`)

1. **Dashboard KPI (`/dashboard`)**
   - Menyajikan metrik ringkas: total produk, jumlah produk stok kritis, total valuasi inventaris (berdasarkan `cost_price`), total pesanan & omzet penjualan, **Customer Retention Rate** (persentase pelanggan bertransaksi `>= 2` kali dari seluruh pelanggan yang pernah memesan), tiket CS aktif/selesai, daftar PR menunggu persetujuan, dan log aktivitas terbaru.

2. **Laporan Stok Dinamis (`/reports/stock`)**
   - Pilih rentang tanggal (`start_date` dan `end_date`), produk tertentu, atau kategori untuk melihat rekonsiliasi pergerakan stok (*Stok Awal*, *Masuk*, *Keluar*, *Stok Akhir*, dan *Valuasi*) pada periode tersebut.

3. **Catatan Aktivitas (`/activity-logs`)**
   - Menampilkan riwayat audit trail lintas modul dan mendukung filter per modul (`Semua`, `Sistem`, `SCM-Gudang`, `SCM-Pembelian`, `CRM-Sales`, `CRM-Support`).

---

## Skenario Demo Cepat (*End-to-End*)

Untuk menguji integrasi penuh SCM & CRM dalam satu alur:

1. **Picu Pengadaan Otomatis dari CRM (`Sales / CS`)**
   Beralih ke peran **`Sales / CS`**, buka **Pesanan Penjualan (SO)**, lalu buat pesanan untuk produk **Laptop ASUS Zenbook 14 OLED** (stok awal `12`, minimum `5`) sebanyak **`8` unit** (sisa menjadi `4 <= 5`).
2. **Verifikasi Otomasi di Pembelian (`Pembelian`)**
   Beralih ke peran **`Pembelian`**, buka **Permintaan Otomatis**. Akan muncul PR baru berstatus `menunggu_persetujuan` dengan usulan otomatis `(5 × 2) - 4 = 6 unit` (selain 3 PR bawaan seeder). Klik setujui untuk menerbitkan **PO**.
3. **Terima Barang di Gudang (`Admin Gudang`)**
   Beralih ke peran **`Admin Gudang`**, buka **Penerimaan Barang PO**, lalu konfirmasi penerimaan PO tersebut. Stok produk di **Barang & Min-Stok** otomatis bertambah kembali.
4. **Cek Rekonsiliasi & Audit (`Pemilik`)**
   Beralih ke peran **`Pemilik`**, buka **Laporan Stok Dinamis** untuk melihat mutasi masuk/keluar pada rentang tanggal hari ini, lalu periksa **Catatan Aktivitas** untuk melihat seluruh rekam jejak transaksi.

---

## Data Awal (*Seeder*)

Perintah `php artisan migrate:fresh --seed` otomatis mengisi data realistis untuk langsung diuji:
- **4 Akun Peran:** Admin Gudang, Pembelian, Sales & CS, dan Pemilik.
- **5 Pemasok & 5 Pelanggan** lintas segmen (`corporate`, `reseller`, `retail`, `vip`).
- **6 Produk IT** (3 di antaranya sengaja disetel di bawah stok minimum oleh transaksi historis sehingga langsung menghasilkan **3 Permintaan Pengadaan Otomatis** siap proses).
- **2 Pesanan Penjualan Historis**, mutasi stok 14 hari terakhir, **3 Tiket Keluhan CS**, serta **4 Catatan Aktivitas** awal.

---

## Pengujian Otomatis

Jalankan *feature & integration test suite* dengan perintah:
```bash
php artisan test --testdox
```
Seluruh **5 pengujian (42 assertion)** mencakup rendering seluruh halaman utama, pemicu *zero-click auto replenishment*, persetujuan PR menjadi PO dan penerimaan gudang, rekonsiliasi laporan stok *point-in-time*, serta *role switcher*.
