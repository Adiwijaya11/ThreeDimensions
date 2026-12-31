<?php

namespace App\Support;

use App\Models\PaymentSetting;
use Illuminate\Support\Facades\Schema;

class PageContentStore
{
    public const CONTENT_KEY = 'page_contents';

    /**
     * @return array<string, mixed>
     */
    public static function defaults(): array
    {
        return [
            'about' => [
                'badge_id' => 'Tentang ThreeDimensions',
                'badge_en' => 'About ThreeDimensions',
                'title_id' => 'Marketplace & Studio Aset 3D Multi-Format yang Siap Produksi',
                'title_en' => 'Production-Ready Multi-Format 3D Asset Marketplace & Studio',
                'subtitle_id' => 'ThreeDimensions hadir untuk membantu kreator, developer game, studio arsitektur, dan desainer mendapatkan aset 3D berkualitas dengan struktur folder rapi, tekstur PBR lengkap, serta pratinjau WebGL langsung di browser.',
                'subtitle_en' => 'ThreeDimensions helps creators, game developers, architects, and designers access curated 3D assets with clean folder structures, PBR textures, and real-time WebGL previews.',
                'pillars' => [
                    [
                        'title_id' => 'Multi-Format Standar Industri',
                        'body_id' => 'Setiap aset dikemas rapi dalam format .blend, .glb, .gltf, .fbx, .obj, hingga .stl agar langsung kompatibel dengan Blender, Unreal Engine, Unity, maupun pipeline web.',
                        'title_en' => 'Industry-Standard Multi-Format',
                        'body_en' => 'Assets are packaged cleanly in .blend, .glb, .gltf, .fbx, .obj, and .stl for seamless import into Blender, Unreal Engine, Unity, and web pipelines.',
                    ],
                    [
                        'title_id' => 'Tekstur PBR & Lisensi Terstruktur',
                        'body_id' => 'Folder tekstur PBR dan dokumen lisensi disimpan terpisah dan otomatis dikemas menjadi arsip .zip per folder saat Anda mengunduh paket lengkap.',
                        'title_en' => 'Structured PBR & Licensing',
                        'body_en' => 'PBR texture folders and license documents are neatly separated and bundled into clean folder-structured .zip downloads.',
                    ],
                    [
                        'title_id' => 'Ringan & Transaksi Otomatis',
                        'body_id' => 'Thumbnail dioptimalkan otomatis ke WebP ringan, sedangkan transaksi terintegrasi ZannPay dan konfirmasi email Gmail secara instan.',
                        'title_en' => 'Fast & Automated Checkout',
                        'body_en' => 'Thumbnails are automatically compressed to lightweight WebP, paired with instant ZannPay checkout and automated email receipts.',
                    ],
                ],
            ],
            'help' => [
                'badge_id' => 'Pusat Bantuan & FAQ',
                'badge_en' => 'Help Center & FAQ',
                'title_id' => 'Ada yang bisa kami bantu?',
                'title_en' => 'How can we help you?',
                'subtitle_id' => 'Temukan jawaban cepat seputar format file 3D, tekstur PBR, pembayaran ZannPay, bukti transaksi Gmail, dan lisensi komersial.',
                'subtitle_en' => 'Find quick answers on 3D file formats, PBR textures, ZannPay payments, email receipts, and commercial licensing.',
                'faqs' => [
                    [
                        'id' => 'formats',
                        'category' => 'downloads',
                        'q_id' => 'Format file 3D apa saja yang tersedia saat mengunduh aset?',
                        'a_id' => 'Setiap aset di ThreeDimensions disiapkan dalam format standar industri seperti .blend (Blender), .glb, .gltf, .fbx, .obj, dan .stl. Anda dapat mengunduh format tertentu secara terpisah (on-demand) atau mengunduh paket lengkap (.zip) beserta folder tekstur PBR dan dokumen lisensi.',
                        'q_en' => 'Which 3D file formats are available when downloading an asset?',
                        'a_en' => 'Assets on ThreeDimensions come in industry-standard formats including .blend, .glb, .gltf, .fbx, .obj, and .stl. You can download individual formats on demand or grab the full package (.zip) with PBR textures and license documents.',
                    ],
                    [
                        'id' => 'textures',
                        'category' => 'downloads',
                        'q_id' => 'Di mana file tekstur PBR (BaseColor, Normal, ORM) setelah membeli atau mengunduh?',
                        'a_id' => 'Folder tekstur PBR disimpan terpisah agar halaman katalog tetap ringan. Setelah akses unduhan aktif (gratis maupun berbayar), tombol "Unduh Folder Tekstur (.zip)" dan "Unduh Semua Folder (.zip)" otomatis muncul di halaman unduh aset.',
                        'q_en' => 'Where are the PBR texture maps (BaseColor, Normal, ORM) after checkout?',
                        'a_en' => 'PBR texture folders are stored separately to keep browsing fast. Once download access is unlocked, "Download Texture Folder (.zip)" and "Download Full Package (.zip)" appear on your checkout/download page.',
                    ],
                    [
                        'id' => 'redownload',
                        'category' => 'downloads',
                        'q_id' => 'Apakah aset yang sudah dibeli bisa diunduh ulang di lain waktu?',
                        'a_id' => 'Ya. Selama Anda masuk menggunakan akun yang sama saat transaksi, status pembelian Anda tersimpan permanen di database. Cukup buka kembali halaman Aset Saya (/pesanan) atau halaman aset terkait untuk mengunduh ulang tanpa biaya tambahan.',
                        'q_en' => 'Can I re-download a purchased asset later?',
                        'a_en' => 'Yes. As long as you sign in with the same account, your purchase remains active in My Assets (/pesanan) and you can re-download any format at no extra cost.',
                    ],
                    [
                        'id' => 'payment-methods',
                        'category' => 'payment',
                        'q_id' => 'Metode pembayaran apa saja yang didukung?',
                        'a_id' => 'ThreeDimensions mendukung pembayaran otomatis melalui gateway ZannPay mencakup QRIS (GoPay, OVO, DANA, ShopeePay, Mobile Banking), E-Wallet, Virtual Account Bank (BCA, BRI, BNI, Mandiri, BSI, Permata, CIMB, Danamon), dan Gerai Retail (Alfamart & Indomaret).',
                        'q_en' => 'Which payment methods are supported?',
                        'a_en' => 'We support automated payments via ZannPay including QRIS, major E-Wallets, Virtual Accounts across Indonesian banks, and retail outlets (Alfamart & Indomaret).',
                    ],
                    [
                        'id' => 'payment-verify',
                        'category' => 'payment',
                        'q_id' => 'Sudah bayar QRIS tapi status belum berubah menjadi Lunas?',
                        'a_id' => 'Pembayaran biasanya terverifikasi otomatis dalam beberapa detik melalui webhook ZannPay. Jika halaman belum diperbarui, tekan tombol "Refresh Status Pembayaran" pada halaman checkout. Bukti pembayaran resmi juga otomatis dikirim ke alamat email/Gmail Anda begitu status Lunas.',
                        'q_en' => 'I already paid via QRIS, why is the status still pending?',
                        'a_en' => 'Payments usually confirm automatically within seconds via ZannPay webhook. If the page has not updated yet, click "Refresh Payment Status" on the checkout page. A receipt email is also sent automatically once confirmed.',
                    ],
                    [
                        'id' => 'license-commercial',
                        'category' => 'license',
                        'q_id' => 'Apakah aset boleh dipakai untuk proyek komersial, game, atau klien?',
                        'a_id' => 'Ya. Aset ThreeDimensions menggunakan lisensi Royalty-Free Commercial (detail lengkap tercantum pada dokumen lisensi resmi di dalam paket unduhan). Anda boleh memakainya untuk proyek personal, game, arsitektur, iklan, maupun klien, namun dilarang menjual ulang atau mendistribusikan file mentahnya sebagai aset 3D terpisah.',
                        'q_en' => 'Can I use these 3D assets for commercial projects, games, or clients?',
                        'a_en' => 'Yes. Assets include a Royalty-Free Commercial license (full terms are inside the license file bundled with your download). You may use them in games, renders, and client work, but reselling or redistributing the raw 3D files is prohibited.',
                    ],
                    [
                        'id' => 'google-account',
                        'category' => 'account',
                        'q_id' => 'Bagaimana cara daftar dengan Google atau memulihkan kata sandi?',
                        'a_id' => 'Anda bisa mendaftar 1 klik lewat tombol Google di halaman Daftar lalu melengkapi nomor WhatsApp dan tanggal lahir. Jika lupa kata sandi, buka halaman Lupa Kata Sandi, masukkan email terdaftar, dan tautan reset akan langsung dikirim ke inbox email Anda.',
                        'q_en' => 'How do I sign up with Google or recover my password?',
                        'a_en' => 'Click Sign Up with Google and complete your phone number and birth date. To reset a forgotten password, use the Forgot Password page to receive a secure reset link via email.',
                    ],
                ],
            ],
            'terms' => [
                'badge_id' => 'Ketentuan & Lisensi',
                'badge_en' => 'Terms & Licensing',
                'title_id' => 'Syarat & Ketentuan',
                'title_en' => 'Terms of Service',
                'subtitle_id' => 'Aturan penggunaan layanan dan lisensi komersial aset 3D di ThreeDimensions.',
                'subtitle_en' => 'Rules of service and commercial 3D asset licensing on ThreeDimensions.',
                'sections' => [
                    [
                        'title_id' => '1. Penggunaan Platform & Akun',
                        'body_id' => 'Dengan mengakses dan membuat akun di ThreeDimensions, Anda menyetujui untuk memberikan informasi pendaftaran yang akurat dan menjaga kerahasiaan kredensial akun Anda. Seluruh aktivitas transaksi dan unduhan yang dilakukan melalui akun Anda merupakan tanggung jawab pemilik akun.',
                        'title_en' => '1. Platform & Account Usage',
                        'body_en' => 'By accessing and registering on ThreeDimensions, you agree to provide accurate account information and keep your login credentials secure. You are responsible for all purchases and downloads performed under your account.',
                    ],
                    [
                        'title_id' => '2. Lisensi Aset 3D (Royalty-Free Commercial)',
                        'body_id' => 'Setiap aset 3D yang diunduh (baik gratis maupun berbayar) diberikan dengan hak pakai non-eksklusif Royalty-Free Commercial. Anda diperbolehkan menggunakan model 3D beserta tekstur PBR-nya untuk proyek personal, game, animasi, visualisasi arsitektur, iklan, maupun proyek klien tanpa batas jumlah tayang.',
                        'title_en' => '2. 3D Asset License (Royalty-Free Commercial)',
                        'body_en' => 'Every downloaded 3D asset (free or paid) is granted under a non-exclusive Royalty-Free Commercial license. You may use the 3D models and PBR textures in personal projects, games, animations, architectural visualizations, commercials, and client work.',
                    ],
                    [
                        'title_id' => '3. Batasan & Larangan',
                        'body_id' => 'Anda dilarang menjual ulang, membagikan ulang, atau mengunggah kembali file mentah aset 3D (.blend, .glb, .fbx, .obj, .stl, maupun peta tekstur PBR) ke marketplace lain, situs berbagi file, atau paket aset terpisah baik secara gratis maupun berbayar.',
                        'title_en' => '3. Prohibited Uses',
                        'body_en' => 'You may not resell, redistribute, or re-upload the raw 3D asset files (.blend, .glb, .fbx, .obj, .stl, or PBR texture maps) to other marketplaces, file-sharing sites, or standalone asset packs.',
                    ],
                    [
                        'title_id' => '4. Pembayaran, Akses & Kebijakan Refund',
                        'body_id' => 'Pembayaran diproses otomatis melalui ZannPay. Setelah status transaksi terverifikasi Lunas, akses unduhan langsung terbuka secara permanen pada akun Anda (/pesanan) dan bukti pembayaran dikirim ke email terdaftar. Karena produk bersifat digital dan dapat langsung diunduh, transaksi yang telah lunas tidak dapat dibatalkan kecuali terjadi kendala file rusak yang tidak dapat diperbaiki oleh tim kami.',
                        'title_en' => '4. Payments, Access & Refunds',
                        'body_en' => 'Payments are processed automatically via ZannPay. Once confirmed as Paid, download access unlocks permanently in My Assets (/pesanan) and a receipt is emailed to you. Because digital files are delivered immediately, completed payments are non-refundable unless a defective file cannot be resolved by our support team.',
                    ],
                ],
            ],
            'privacy' => [
                'badge_id' => 'Dokumen Legal',
                'badge_en' => 'Legal Document',
                'title_id' => 'Kebijakan Privasi',
                'title_en' => 'Privacy Policy',
                'subtitle_id' => 'Berlaku untuk seluruh layanan dan platform ThreeDimensions.',
                'subtitle_en' => 'Applies to all services and pages on ThreeDimensions.',
                'sections' => [
                    [
                        'title_id' => '1. Informasi yang Kami Kumpulkan',
                        'body_id' => 'Saat Anda mendaftar, masuk menggunakan email maupun Google OAuth, atau melakukan transaksi di ThreeDimensions, kami mengumpulkan informasi yang diperlukan seperti nama lengkap, alamat email, nomor WhatsApp/telepon, tanggal lahir, serta riwayat transaksi dan unduhan aset 3D Anda.',
                        'title_en' => '1. Information We Collect',
                        'body_en' => 'When you register, sign in via email or Google OAuth, or purchase assets on ThreeDimensions, we collect necessary account details including your name, email address, phone/WhatsApp number, date of birth, and your 3D asset order and download history.',
                    ],
                    [
                        'title_id' => '2. Penggunaan Informasi',
                        'body_id' => 'Data Anda digunakan untuk memverifikasi identitas akun, memproses pembayaran melalui gateway ZannPay, mengirimkan bukti pembayaran serta tautan reset kata sandi ke email Anda, dan menjaga agar seluruh aset 3D yang sudah Anda beli atau klaim tetap tersimpan di halaman Aset Saya (/pesanan).',
                        'title_en' => '2. How We Use Information',
                        'body_en' => 'We use your data to authenticate your account, process payments through ZannPay, send payment receipts and password reset links to your email, and keep your purchased or claimed 3D assets permanently accessible in My Assets (/pesanan).',
                    ],
                    [
                        'title_id' => '3. Login Google (Google OAuth 2.0)',
                        'body_id' => 'Jika Anda memilih masuk atau mendaftar melalui akun Google, ThreeDimensions hanya meminta akses informasi profil dasar (nama dan alamat email) untuk pembuatan dan autentikasi akun. Kami tidak pernah membaca email pribadi, kontak, maupun mengakses file Google Drive Anda.',
                        'title_en' => '3. Google Sign-In (OAuth 2.0)',
                        'body_en' => 'When signing in with Google, ThreeDimensions only requests basic profile information (name and email address) for authentication. We never access your private emails, contacts, or Google Drive files.',
                    ],
                    [
                        'title_id' => '4. Pembayaran & Keamanan Data',
                        'body_id' => 'Transaksi pembayaran diproses secara aman melalui mitra gateway pembayaran ZannPay. Kami tidak menyimpan PIN e-wallet maupun nomor kartu pembayaran Anda di server kami. Sesi login dienkripsi, kata sandi di-hash dengan standar modern, dan file aset berbayar disimpan di direktori privat yang terproteksi.',
                        'title_en' => '4. Payments & Security',
                        'body_en' => 'Payments are processed securely via ZannPay. We do not store e-wallet PINs or card details on our servers. Sessions are encrypted, passwords are securely hashed, and paid 3D files are stored in protected private storage.',
                    ],
                    [
                        'title_id' => '5. Cookie & Preferensi Lokal',
                        'body_id' => 'Kami menggunakan cookie sesi terenkripsi untuk menjaga status login dan keamanan CSRF, serta penyimpanan lokal browser (localStorage) semata untuk menyimpan preferensi tampilan (tema gelap/terang, bahasa ID/EN) dan keranjang belanja.',
                        'title_en' => '5. Cookies & Local Preferences',
                        'body_en' => 'We use encrypted session cookies for authentication and CSRF protection, plus browser localStorage solely for theme, language preference, and shopping cart items.',
                    ],
                ],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function load(): array
    {
        $defaults = self::defaults();
        if (! Schema::hasTable('payment_settings')) {
            return $defaults;
        }

        $row = PaymentSetting::query()->where('content_key', self::CONTENT_KEY)->first();
        if (! $row) {
            return $defaults;
        }

        $decoded = json_decode((string) $row->value_json, true);
        if (! is_array($decoded)) {
            return $defaults;
        }

        foreach (['about', 'help', 'terms', 'privacy'] as $key) {
            if (! is_array($decoded[$key] ?? null)) {
                continue;
            }
            $saved = $decoded[$key];
            foreach (['badge_id', 'badge_en', 'title_id', 'title_en', 'subtitle_id', 'subtitle_en'] as $field) {
                if (isset($saved[$field]) && is_string($saved[$field]) && trim($saved[$field]) !== '') {
                    $defaults[$key][$field] = trim($saved[$field]);
                }
            }
            if ($key === 'about' && is_array($saved['pillars'] ?? null) && count($saved['pillars']) > 0) {
                $defaults['about']['pillars'] = array_values($saved['pillars']);
            }
            if ($key === 'help' && is_array($saved['faqs'] ?? null)) {
                $defaults['help']['faqs'] = array_values($saved['faqs']);
            }
            if (in_array($key, ['terms', 'privacy'], true) && is_array($saved['sections'] ?? null)) {
                $defaults[$key]['sections'] = array_values($saved['sections']);
            }
        }

        return $defaults;
    }

    /**
     * @param  array<string, mixed>  $pages
     */
    public static function save(array $pages): void
    {
        PaymentSetting::query()->updateOrCreate(
            ['content_key' => self::CONTENT_KEY],
            ['value_json' => json_encode($pages, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?: '{}'],
        );
    }
}
