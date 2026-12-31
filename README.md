<div align="center">

<img src="public/images/readme-banner.svg" alt="ThreeDimensions Banner" width="100%" />

<br />
<br />

[![Laravel 13](https://img.shields.io/badge/Laravel-13.x-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![PHP 8.3+](https://img.shields.io/badge/PHP-8.3%2B-777BB4?style=for-the-badge&logo=php&logoColor=white)](https://www.php.net)
[![React 19](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![Inertia.js](https://img.shields.io/badge/Inertia.js-3.x-9553E9?style=for-the-badge&logo=inertia&logoColor=white)](https://inertiajs.com)
[![Three.js](https://img.shields.io/badge/Three.js-0.188-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite 8](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)

<p>
  <strong>Platform katalog &amp; marketplace aset 3D multi-format</strong> dengan pratinjau WebGL real-time, kompresi thumbnail WebP otomatis, manajemen folder tekstur PBR, pembayaran otomatis <strong>ZannPay</strong>, email bukti transaksi Gmail, serta panel <strong>Superadmin</strong> lengkap.
</p>

<p>
  <a href="#-fitur-utama">Fitur Utama</a> &bull;
  <a href="#-alur-pembeli--keamanan">Alur Pembeli</a> &bull;
  <a href="#-tech-stack">Tech Stack</a> &bull;
  <a href="#-instalasi-cepat">Instalasi</a> &bull;
  <a href="#-testing--kualitas">Testing</a> &bull;
  <a href="#-kontak--dukungan">Kontak</a>
</p>

</div>

---

> [!TIP]
> **Dark Mode First & Multi-Bahasa** — ThreeDimensions menggunakan tema gelap secara default dengan dukungan peralihan tema terang/gelap serta antarmuka dwibahasa (**Indonesia & English**), responsif dari mobile, laptop, hingga monitor lebar.

## ✨ Fitur Utama

| Modul | Deskripsi |
| :--- | :--- |
| 🎨 **Katalog & Live 3D Viewer** | Pratinjau interaktif `.glb` langsung di browser menggunakan **Three.js** (*Shaded*, *Wireframe*, *Clay*, kontrol kamera), filter kategori & format (`.blend`, `.glb`, `.gltf`, `.fbx`, `.obj`, `.stl`), pencarian cepat, dan thumbnail WebP terkompresi otomatis (≤ 150 KB). |
| 💳 **Checkout & Pembayaran ZannPay** | Mendukung **QRIS**, **E-Wallet** (GoPay, OVO, DANA, ShopeePay, LinkAja, KasPro), **Virtual Account** (BCA, BRI, BNI, Mandiri, BSI, Permata, CIMB, Danamon), dan **Gerai Retail** (Alfamart, Indomaret) dengan idempotensi `1 transaksi = 1 ID unik`. |
| 📦 **Aset Saya & Unduhan Aman** | Halaman `/pesanan` menyimpan seluruh aset berbayar maupun klaim gratis secara permanen di akun pembeli. File mentah disimpan di disk privat (`storage/app/private`) dan di-stream langsung ke browser beserta folder tekstur PBR (`.zip`), dokumen lisensi, dan paket lengkap. |
| 📧 **Bukti Pembayaran Gmail & Reset Password** | Pengiriman email otomatis berdesain modern saat transaksi lunas (`PaymentReceiptMail`) serta alur lengkap **Lupa Kata Sandi** & **Login Google OAuth 2.0** dengan halaman Lengkapi Profil. |
| 🛡️ **Dashboard Superadmin Terpadu** | Kelola Aset 3D (upload multi-file, upload folder tekstur PBR, studio 3D), Kategori, Promo, Pengguna, Transaksi & Tarik Dana ZannPay, Buku Keuangan (Masuk/Keluar), dan Pengaturan Sistem. |
| 🔍 **Fondasi SEO Otomatis** | Dynamic `/sitemap.xml` (termasuk `<image:image>`), dynamic `/robots.txt`, server-rendered Meta Description, Canonical, Open Graph, Twitter Card, serta Schema.org JSON-LD (`WebSite`, `Product`, `FAQPage`, `Organization`). |

---

## 🔄 Alur Pembeli & Keamanan

```mermaid
flowchart LR
    A[Masuk / Daftar<br/>Email atau Google OAuth] --> B[Jelajahi Katalog 3D<br/>Filter Kategori & Format]
    B --> C[Detail Aset 3D<br/>Live 3D Preview WebGL]
    C --> D{Gratis atau Berbayar?}
    D -- Gratis --> E[Unduh File / ZIP<br/>Otomatis Tercatat ke Akun]
    D -- Berbayar --> F[Checkout ZannPay<br/>QRIS / VA / E-Wallet / Retail]
    F --> G[Webhook / Verifikasi<br/>Status Lunas + Email Gmail]
    G --> H[Aset Saya /pesanan<br/>Unduh Ulang Kapan Saja]
    E --> H
```

> [!IMPORTANT]
> **Keamanan Berlapis** — Aplikasi dilengkapi `SecurityHeaders` (CSP, HSTS, X-Frame-Options), `SESSION_ENCRYPT=true`, rate limiting pada rute auth/checkout/download, validasi webhook ZannPay (jumlah & status), proteksi file `.glb` berbayar di disk privat, serta masa aktif sesi Superadmin otomatis 2 jam.

---

## 🧰 Tech Stack

| Lapisan | Teknologi |
| :--- | :--- |
| **Backend** | ![Laravel](https://img.shields.io/badge/Laravel_13-FF2D20?style=flat-square&logo=laravel&logoColor=white) ![PHP](https://img.shields.io/badge/PHP_8.3+-777BB4?style=flat-square&logo=php&logoColor=white) ![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white) |
| **Frontend** | ![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB) ![Inertia](https://img.shields.io/badge/Inertia.js_3-9553E9?style=flat-square&logo=inertia&logoColor=white) ![Tailwind](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) |
| **3D Engine & Build** | ![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white) ![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=flat-square&logo=vite&logoColor=white) |
| **Testing & Style** | ![PHPUnit](https://img.shields.io/badge/PHPUnit_12-36648B?style=flat-square&logo=php&logoColor=white) ![Laravel Pint](https://img.shields.io/badge/Laravel_Pint-FF2D20?style=flat-square&logo=laravel&logoColor=white) |

---

## 🚀 Instalasi Cepat

### 1. Clone & Install Dependensi

```bash
git clone https://github.com/Adiwijaya11/ThreeDimensions.git
cd ThreeDimensions

composer install
npm install
```

### 2. Konfigurasi Environment

```bash
cp .env.example .env
php artisan key:generate
```

Atur konfigurasi utama di `.env`:

```env
APP_NAME=ThreeDimensions
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_DATABASE=threedimensions
DB_USERNAME=root
DB_PASSWORD=

SESSION_ENCRYPT=true

# Opsional: ZannPay Gateway
ZANNPAY_MERCHANT=
ZANNPAY_SECRET_KEY=

# Opsional: Google OAuth 2.0
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI="${APP_URL}/auth/google/callback"

# Opsional: Gmail SMTP untuk Bukti Pembayaran & Reset Password
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_ENCRYPTION=tls
MAIL_USERNAME=
MAIL_PASSWORD=
```

### 3. Migrasi Database & Storage Link

```bash
php artisan migrate --seed
php artisan storage:link
```

### 4. Jalankan Server Pengembangan

```bash
npm run build
php artisan serve
```

> [!NOTE]
> Hasil build produksi (`public/build`) sudah disertakan di repositori ini sehingga siap langsung di-deploy ke shared hosting maupun VPS tanpa harus menjalankan `npm run build` ulang di server.

---

## 🧪 Testing & Kualitas

Jalankan rangkaian test PHPUnit dan formatter Laravel Pint:

```bash
php artisan test --compact
vendor/bin/pint --format agent
```

Cakupan pengujian mencakup:
- ✅ Autentikasi, Google OAuth, Reset Password & Proteksi Sesi (`AuthTest`, `SecurityHardeningTest`)
- ✅ Alur Pembeli, Checkout, Unduhan Gratis/Berbayar & Riwayat `/pesanan` (`BuyerFlowTest`, `ModelCheckoutTest`)
- ✅ Pengiriman Email Bukti Pembayaran (`PaymentReceiptEmailTest`)
- ✅ Dashboard Superadmin, Keuangan, Pembayaran, Pengaturan & Optimasi Thumbnail (`Superadmin*Test`, `ThumbnailOptimizationTest`)
- ✅ SEO `/sitemap.xml`, `/robots.txt`, JSON-LD & Halaman Publik (`ExampleTest`)

---

## 📬 Kontak & Dukungan

<div align="center">

[![Email](https://img.shields.io/badge/Email-vizziocraft%40gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:vizziocraft@gmail.com)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-083114592416-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://wa.me/6283114592416)

<sub>Dibangun dengan dedikasi untuk ekosistem kreator 3D — <strong>ThreeDimensions</strong></sub>

</div>
