# Rencang RentCAR — Sistem Informasi Penyewaan Mobil Berbasis Web (Pekalongan)

Prototype fungsional **Sistem Informasi Penyewaan Mobil Berbasis Web Rencang RentCAR** untuk wilayah Pekalongan, Indonesia. Proyek ini dibangun selaras penuh dengan desain UI/UX native di Figma serta dokumen analisis dan perancangan sistem (BAB I, BAB II, dan BAB III).

- **Link File Figma (Native & Editable):** https://www.figma.com/design/7MmhPJ47Mtp1VbBrlo37Pk
- **Konsep Desain:** *Clean Modern & Friendly Automotive*
- **Teknologi:** HTML5, CSS3 (Custom Properties / CSS Variables sesuai Figma Tokens), Vanilla JavaScript (ES6+), dan `localStorage` persistence.

---

## 1. Struktur Direktori Proyek

```text
rencang-rentcar/
├── index.html                  # Landing Page (Hero, Quick Search, 6 Rekomendasi, Keunggulan, Cara Sewa, Tentang Kami)
├── login.html                  # Portal Login Pelanggan (/login) + Lupa Password + Validasi
├── register.html               # Halaman Registrasi Publik Pelanggan
├── catalog.html                # Pilih Armada (Seluruh 32 Kendaraan Resmi + Search, Filter, Slider, Sort)
├── detail.html                 # Detail Kendaraan (Spesifikasi, Pilihan MT/AT, Layanan, Cek Periode)
├── booking.html                # Formulir Pemesanan (Kalkulasi Otomatis + Deteksi Jadwal Anti-Bentrok)
├── payment.html                # Konfirmasi Pembayaran & Upload Bukti Transfer dengan Live Preview
├── login/
│   └── index.html              # Alias route /login untuk static web server
├── admin/
│   ├── login.html              # Portal Login Staf (/admin/login untuk Admin & Petugas/Pemilik, tanpa registrasi publik)
│   └── login/index.html        # Alias route /admin/login untuk static web server
├── dashboard/
│   ├── customer.html           # Customer Dashboard (Profil, Booking Aktif, Status Bayar, Riwayat & Detail Transaksi)
│   ├── admin.html              # Admin Dashboard (5 KPI, CRUD Kendaraan, Kelola Pelanggan, Kelola Harga & Tarif Sopir)
│   └── staff.html              # Operational Dashboard Petugas/Pemilik (5 KPI, Verifikasi Booking & Bayar, Handover, Return, Laporan)
├── css/
│   └── styles.css              # Stylesheet responsif (Desktop, Tablet, Mobile) selaras variabel warna & tipografi Figma
├── js/
│   ├── store.js                # Implementasi 5 Kelas Utama UML (User, Mobil, Pemesanan, Pembayaran, Pengembalian) + localStorage
│   ├── ui.js                   # Komponen bersama (Navbar dinamis, Footer, Kartu Armada, Guard RBAC, Toast)
│   ├── home.js                 # Logika pencarian cepat & rekomendasi armada di Landing Page
│   ├── auth.js                 # Logika autentikasi pelanggan, registrasi, lupa password, & routing role staf
│   ├── catalog.js              # Logika pencarian, filter kategori/kursi/transmisi, slider harga, & pengurutan 32 armada
│   ├── detail.js               # Logika pemilihan transmisi MT/AT, layanan, & cek ketersediaan periode
│   ├── booking.js              # Logika perhitungan harga bulanan otomatis & pencegahan jadwal bentrok
│   ├── payment.js              # Logika unggah bukti pembayaran (FileReader image preview)
│   ├── customer-dashboard.js   # Logika dashboard pelanggan & modal detail transaksi
│   ├── admin-dashboard.js      # Logika dashboard Admin (CRUD armada, pelanggan, konfigurasi harga & biaya sopir)
│   └── staff-dashboard.js      # Logika dashboard Petugas/Pemilik (verifikasi, serah terima, pengembalian, laporan periode)
├── assets/
│   ├── logo.svg                # Logo resmi Rencang RentCAR
│   └── vehicles/               # 32 foto kendaraan asli konsisten (car_01.jpg s/d car_32.jpg)
└── README.md                   # Dokumentasi instalasi, akun demo, dan panduan pengujian
```

---

## 2. Cara Instalasi dan Menjalankan Website

Aplikasi ini tidak memerlukan kompilasi *bundler* atau instalasi basis data eksternal karena menggunakan penyimpanan browser (`localStorage`) untuk kebutuhan prototype interaktif.

### Opsi A — Menggunakan Python Built-in HTTP Server (Direkomendasikan)
1. Buka terminal / PowerShell dan arahkan ke folder `rencang-rentcar`:
   ```powershell
   cd "g:\UAS ADPL\rencang-rentcar"
   ```
2. Jalankan server lokal:
   ```powershell
   python -m http.server 8080
   ```
3. Buka browser modern (Chrome, Edge, atau Firefox) dan akses:
   - Halaman Utama: `http://localhost:8080`
   - Login Pelanggan: `http://localhost:8080/login` (atau `http://localhost:8080/login.html`)
   - Login Staf (Admin & Petugas/Pemilik): `http://localhost:8080/admin/login` (atau `http://localhost:8080/admin/login.html`)

### Opsi B — Menggunakan VS Code Live Server / Buka Langsung
- Klik kanan pada `index.html` lalu pilih **Open with Live Server**, atau buka `index.html` secara langsung di browser.

> **Tips Pengujian:** Pada *Admin Dashboard*, tersedia tombol **`↺ Reset Data Demo`** di kanan atas untuk mengembalikan seluruh data ke kondisi awal (32 armada resmi & transaksi contoh) kapan saja.

---

## 3. Akun Demo Prototype (3 Role Resmi)

> **Catatan Penting:** Akun di bawah ini merupakan kredensial simulasi sisi klien (`localStorage`) untuk keperluan pengujian prototype akademik, **bukan** mekanisme keamanan autentikasi produksi.

| Role Pengguna | Halaman Login | Email / Username | Password | Hak Akses Utama |
| :--- | :--- | :--- | :--- | :--- |
| **1. Pelanggan** (*Maulana Yusuf*) | `/login.html` | `maulana.yusuf@pelanggan.id` atau `maulana` | `Pelanggan123!` | Melihat 32 armada, booking bulanan, unggah bukti bayar, pantau status & riwayat di *Customer Dashboard*. |
| **2. Admin** (*Keane Dylan Fashshal Khair*) | `/admin/login.html` | `admin@rencangrentcar.id` atau `admin` | `Admin123!` | Mengelola master kendaraan (CRUD), kategori, spesifikasi, status ketersediaan, data pelanggan, harga sewa bulanan, & tarif sopir. |
| **3. Petugas/Pemilik** (*Guntur Budi Pratama*) | `/admin/login.html` | `petugas@rencangrentcar.id` atau `petugas` | `Petugas123!` | Memverifikasi pemesanan & bukti pembayaran, mencatat penyerahan (*handover*) & pengembalian kendaraan, memperbarui status mobil, & melihat laporan transaksi per periode. |

---

## 4. Aturan Bisnis & Rumus Perhitungan Harga

- Seluruh harga pada katalog adalah **harga sewa bulanan** (durasi minimal **1 bulan**, tidak melayani sewa harian).
- Dua pilihan layanan penyewaan:
  - **Lepas Kunci:** Mengikuti harga sewa bulanan kendaraan di katalog (`Rp0` biaya sopir).
  - **Dengan Sopir:** Ditambah biaya layanan sopir default **`Rp3.000.000 / bulan`** (dapat dikonfigurasi oleh Admin pada menu *Kelola Harga & Sopir*).
- **Rumus Total Pembayaran:**
  $$\text{Total} = (\text{Harga Mobil Bulanan} + \text{Biaya Sopir Bulanan}) \times \text{Durasi Bulan}$$

---

## 5. Konsistensi Struktur 5 Kelas Utama UML (BAB III)

1. **`User`** (`id_user`, `nama`, `email`, `password`, `role` + atribut kontak pelanggan; metode `registrasi`, `login`, `logout`)
2. **`Mobil`** (`id_mobil`, `nama_mobil`, `jenis`, `spesifikasi`, `harga_sewa`, `status`; metode `tambahMobil`, `ubahMobil`, `hapusMobil`, `cekKetersediaan`)
3. **`Pemesanan`** (`id_pemesanan`, `tanggal_mulai`, `tanggal_selesai`, `jenis_layanan`, `total_biaya`, `status_pemesanan`; metode `buatPemesanan`, `hitungBiaya`, `ubahStatusPemesanan`)
4. **`Pembayaran`** (`id_pembayaran`, `tanggal_pembayaran`, `jumlah`, `bukti_pembayaran`, `status_pembayaran`; metode `unggahBukti`, `verifikasiPembayaran`)
5. **`Pengembalian`** (`id_pengembalian`, `tanggal_pengembalian`, `kondisi_mobil`, `status_pengembalian`; metode `catatPengembalian` & pembaruan `Mobil.status`)

---

## 6. Batasan Prototype (Fitur Simulasi vs Produksi)

- **Penyimpanan Data (`localStorage`):** Perubahan data kendaraan, akun baru, booking, unggahan bukti bayar, dan verifikasi tersimpan secara persisten di browser pengguna lokal (belum terhubung ke server backend PHP/Node.js maupun basis data MySQL terpusat).
- **Autentikasi & Keamanan:** Pembatasan akses berbasis role (*Role-Based Access Control*) dan sesi login berjalan di sisi klien untuk mendemonstrasikan alur sistem; implementasi produksi memerlukan *password hashing* (misal bcrypt) dan validasi token/session di sisi server.
- **Pembayaran & Pemulihan Password:** Proses pembayaran menggunakan unggah gambar bukti transfer manual tanpa integrasi *payment gateway* otomatis, dan fitur *Lupa Password* menyimulasikan pengiriman instruksi pemulihan ke email pelanggan.
