import { Head, Link, router, usePage } from '@inertiajs/react';
import Footer from '../Components/Footer';
import Navbar from '../Components/Navbar';
import { useLocale } from '../hooks/useLocale';
import { useTheme } from '../hooks/useTheme';

export default function TermsOfService({ siteSettings = {}, pageContent = {} }) {
    const { auth } = usePage().props;
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLocale();

    const siteName = siteSettings.site_name || 'ThreeDimensions';
    const defaultLicense =
        siteSettings.default_license || 'Royalty-Free Commercial';
    const supportEmail = siteSettings.support_email || 'vizziocraft@gmail.com';

    const heroBadge =
        lang === 'id'
            ? pageContent.badge_id || 'Ketentuan & Lisensi'
            : pageContent.badge_en || 'Terms & Licensing';
    const heroTitle =
        lang === 'id'
            ? pageContent.title_id || 'Syarat & Ketentuan'
            : pageContent.title_en || 'Terms of Service';
    const heroSubtitle =
        lang === 'id'
            ? pageContent.subtitle_id ||
              `Aturan penggunaan layanan dan lisensi komersial aset 3D di ${siteName}.`
            : pageContent.subtitle_en ||
              `Rules of service and commercial 3D asset licensing on ${siteName}.`;

    const sections =
        Array.isArray(pageContent.sections) && pageContent.sections.length > 0
            ? pageContent.sections.map((sec) => ({
                  title: lang === 'id' ? sec.title_id : sec.title_en || sec.title_id,
                  body: lang === 'id' ? sec.body_id : sec.body_en || sec.body_id,
              }))
            : lang === 'id'
            ? [
                  {
                      title: '1. Penggunaan Platform & Akun',
                      body: `Dengan mengakses dan membuat akun di ${siteName}, Anda menyetujui untuk memberikan informasi pendaftaran yang akurat dan menjaga kerahasiaan kredensial akun Anda. Seluruh aktivitas transaksi dan unduhan yang dilakukan melalui akun Anda merupakan tanggung jawab pemilik akun.`,
                  },
                  {
                      title: `2. Lisensi Aset 3D (${defaultLicense})`,
                      body: 'Setiap aset 3D yang diunduh (baik gratis maupun berbayar) diberikan dengan hak pakai non-eksklusif Royalty-Free Commercial. Anda diperbolehkan menggunakan model 3D beserta tekstur PBR-nya untuk proyek personal, game, animasi, visualisasi arsitektur, iklan, maupun proyek klien tanpa batas jumlah tayang.',
                  },
                  {
                      title: '3. Batasan & Larangan',
                      body: 'Anda dilarang menjual ulang, membagikan ulang, atau mengunggah kembali file mentah aset 3D (.blend, .glb, .fbx, .obj, .stl, maupun peta tekstur PBR) ke marketplace lain, situs berbagi file, atau paket aset terpisah baik secara gratis maupun berbayar.',
                  },
                  {
                      title: '4. Pembayaran, Akses & Kebijakan Refund',
                      body: 'Pembayaran diproses otomatis melalui ZannPay. Setelah status transaksi terverifikasi Lunas, akses unduhan langsung terbuka secara permanen pada akun Anda (/pesanan) dan bukti pembayaran dikirim ke email terdaftar. Karena produk bersifat digital dan dapat langsung diunduh, transaksi yang telah lunas tidak dapat dibatalkan kecuali terjadi kendala file rusak yang tidak dapat diperbaiki oleh tim kami.',
                  },
                  {
                      title: '5. Perubahan Layanan & Kontak',
                      body: `${siteName} berhak memperbarui katalog, harga, maupun ketentuan ini sewaktu-waktu untuk peningkatan layanan. Jika Anda membutuhkan lisensi khusus atau bantuan lebih lanjut, hubungi ${supportEmail}.`,
                  },
              ]
            : [
                  {
                      title: '1. Platform & Account Usage',
                      body: `By accessing and registering on ${siteName}, you agree to provide accurate account information and keep your login credentials secure. You are responsible for all purchases and downloads performed under your account.`,
                  },
                  {
                      title: `2. 3D Asset License (${defaultLicense})`,
                      body: 'Every downloaded 3D asset (free or paid) is granted under a non-exclusive Royalty-Free Commercial license. You may use the 3D models and PBR textures in personal projects, games, animations, architectural visualizations, commercials, and client work.',
                  },
                  {
                      title: '3. Prohibited Uses',
                      body: 'You may not resell, redistribute, or re-upload the raw 3D asset files (.blend, .glb, .fbx, .obj, .stl, or PBR texture maps) to other marketplaces, file-sharing sites, or standalone asset packs.',
                  },
                  {
                      title: '4. Payments, Access & Refunds',
                      body: 'Payments are processed automatically via ZannPay. Once confirmed as Paid, download access unlocks permanently in My Assets (/pesanan) and a receipt is emailed to you. Because digital files are delivered immediately, completed payments are non-refundable unless a defective file cannot be resolved by our support team.',
                  },
                  {
                      title: '5. Updates & Contact',
                      body: `${siteName} may update catalog items, pricing, or these terms as the platform evolves. For custom licensing or questions, contact ${supportEmail}.`,
                  },
              ];

    return (
        <div className="flex min-h-dvh flex-col bg-white text-td-canvas transition-colors duration-300 dark:bg-td-canvas dark:text-td-ink">
            <Head
                title={
                    lang === 'id'
                        ? 'Syarat & Ketentuan'
                        : 'Terms of Service'
                }
            />

            <Navbar
                tierFilter="all"
                onSelectTier={() => router.visit('/')}
                user={auth?.user}
                theme={theme}
                onToggleTheme={toggleTheme}
                lang={lang}
                setLang={setLang}
                alwaysSolid
            />

            <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
                <section className="rounded-3xl border border-[#DCE4F0] bg-[#F7FAFE] p-6 sm:p-10 dark:border-td-surface dark:bg-td-recessed">
                    <span className="inline-flex items-center rounded-full border border-[#DCE4F0] bg-white px-3 py-1 text-[11px] font-bold tracking-wider text-td-blue uppercase dark:border-td-steel/50 dark:bg-td-canvas dark:text-td-blue-bright">
                        {heroBadge}
                    </span>
                    <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-td-canvas sm:text-4xl dark:text-td-ink">
                        {heroTitle}
                    </h1>
                    <p className="mt-2 text-xs text-td-steel sm:text-sm dark:text-td-text-soft">
                        {heroSubtitle}
                    </p>
                </section>

                <div className="mt-8 space-y-4">
                    {sections.map((sec) => (
                        <article
                            key={sec.title}
                            className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed"
                        >
                            <h2 className="font-display text-base font-bold text-td-canvas sm:text-lg dark:text-td-ink">
                                {sec.title}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-td-steel dark:text-td-text">
                                {sec.body}
                            </p>
                        </article>
                    ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Link
                        href="/privasi"
                        className="inline-flex h-10 items-center rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-4 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-ink"
                    >
                        {lang === 'id'
                            ? 'Baca Kebijakan Privasi'
                            : 'Read Privacy Policy'}
                    </Link>
                    <Link
                        href="/bantuan"
                        className="inline-flex h-10 items-center rounded-xl bg-td-blue-bright px-4 text-xs font-bold text-td-canvas hover:bg-[#5BA3E0]"
                    >
                        {lang === 'id' ? 'Pusat Bantuan & FAQ' : 'Help & FAQ'}
                    </Link>
                </div>
            </main>

            <Footer lang={lang} user={auth?.user} />
        </div>
    );
}
