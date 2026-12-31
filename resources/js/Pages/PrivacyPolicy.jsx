import { Head, Link, router, usePage } from '@inertiajs/react';
import Footer from '../Components/Footer';
import Navbar from '../Components/Navbar';
import { useLocale } from '../hooks/useLocale';
import { useTheme } from '../hooks/useTheme';

export default function PrivacyPolicy({ siteSettings = {}, pageContent = {} }) {
    const { auth } = usePage().props;
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLocale();

    const siteName = siteSettings.site_name || 'ThreeDimensions';
    const supportEmail = siteSettings.support_email || 'vizziocraft@gmail.com';
    const supportWa = siteSettings.support_whatsapp || '083114592416';

    const heroBadge =
        lang === 'id'
            ? pageContent.badge_id || 'Dokumen Legal'
            : pageContent.badge_en || 'Legal Document';
    const heroTitle =
        lang === 'id'
            ? pageContent.title_id || 'Kebijakan Privasi'
            : pageContent.title_en || 'Privacy Policy';
    const heroSubtitle =
        lang === 'id'
            ? pageContent.subtitle_id ||
              `Berlaku untuk seluruh layanan dan platform ${siteName}.`
            : pageContent.subtitle_en ||
              `Applies to all services and pages on ${siteName}.`;

    const sections =
        Array.isArray(pageContent.sections) && pageContent.sections.length > 0
            ? pageContent.sections.map((sec) => ({
                  title: lang === 'id' ? sec.title_id : sec.title_en || sec.title_id,
                  body: lang === 'id' ? sec.body_id : sec.body_en || sec.body_id,
              }))
            : lang === 'id'
            ? [
                  {
                      title: '1. Informasi yang Kami Kumpulkan',
                      body: `Saat Anda mendaftar, masuk menggunakan email maupun Google OAuth, atau melakukan transaksi di ${siteName}, kami mengumpulkan informasi yang diperlukan seperti nama lengkap, alamat email, nomor WhatsApp/telepon, tanggal lahir, serta riwayat transaksi dan unduhan aset 3D Anda.`,
                  },
                  {
                      title: '2. Penggunaan Informasi',
                      body: 'Data Anda digunakan untuk memverifikasi identitas akun, memproses pembayaran melalui gateway ZannPay, mengirimkan bukti pembayaran serta tautan reset kata sandi ke email Anda, dan menjaga agar seluruh aset 3D yang sudah Anda beli atau klaim tetap tersimpan di halaman Aset Saya (/pesanan).',
                  },
                  {
                      title: '3. Login Google (Google OAuth 2.0)',
                      body: `Jika Anda memilih masuk atau mendaftar melalui akun Google, ${siteName} hanya meminta akses informasi profil dasar (nama dan alamat email) untuk pembuatan dan autentikasi akun. Kami tidak pernah membaca email pribadi, kontak, maupun mengakses file Google Drive Anda.`,
                  },
                  {
                      title: '4. Pembayaran & Keamanan Data',
                      body: 'Transaksi pembayaran diproses secara aman melalui mitra gateway pembayaran ZannPay. Kami tidak menyimpan PIN e-wallet maupun nomor kartu pembayaran Anda di server kami. Sesi login dienkripsi, kata sandi di-hash dengan standar modern, dan file aset berbayar disimpan di direktori privat yang terproteksi.',
                  },
                  {
                      title: '5. Cookie & Preferensi Lokal',
                      body: 'Kami menggunakan cookie sesi terenkripsi untuk menjaga status login dan keamanan CSRF, serta penyimpanan lokal browser (localStorage) semata untuk menyimpan preferensi tampilan (tema gelap/terang, bahasa ID/EN) dan keranjang belanja.',
                  },
                  {
                      title: '6. Hak Pengguna & Penghapusan Data',
                      body: `Anda dapat memperbarui informasi profil kapan saja melalui halaman Pengaturan Profil (/profil). Jika Anda ingin meminta penghapusan akun atau memiliki pertanyaan terkait privasi data, silakan hubungi kami melalui email ${supportEmail} atau WhatsApp ${supportWa}.`,
                  },
              ]
            : [
                  {
                      title: '1. Information We Collect',
                      body: `When you register, sign in via email or Google OAuth, or purchase assets on ${siteName}, we collect necessary account details including your name, email address, phone/WhatsApp number, date of birth, and your 3D asset order and download history.`,
                  },
                  {
                      title: '2. How We Use Information',
                      body: 'We use your data to authenticate your account, process payments through ZannPay, send payment receipts and password reset links to your email, and keep your purchased or claimed 3D assets permanently accessible in My Assets (/pesanan).',
                  },
                  {
                      title: '3. Google Sign-In (OAuth 2.0)',
                      body: `When signing in with Google, ${siteName} only requests basic profile information (name and email address) for authentication. We never access your private emails, contacts, or Google Drive files.`,
                  },
                  {
                      title: '4. Payments & Security',
                      body: 'Payments are processed securely via ZannPay. We do not store e-wallet PINs or card details on our servers. Sessions are encrypted, passwords are securely hashed, and paid 3D files are stored in protected private storage.',
                  },
                  {
                      title: '5. Cookies & Local Preferences',
                      body: 'We use encrypted session cookies for authentication and CSRF protection, plus browser localStorage solely for theme, language preference, and shopping cart items.',
                  },
                  {
                      title: '6. Your Rights & Contact',
                      body: `You may update your profile details anytime via Account Settings (/profil). For account deletion or privacy inquiries, contact ${supportEmail} or WhatsApp ${supportWa}.`,
                  },
              ];

    return (
        <div className="flex min-h-dvh flex-col bg-white text-td-canvas transition-colors duration-300 dark:bg-td-canvas dark:text-td-ink">
            <Head
                title={
                    lang === 'id' ? 'Kebijakan Privasi' : 'Privacy Policy'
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
                        href="/syarat-ketentuan"
                        className="inline-flex h-10 items-center rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-4 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-ink"
                    >
                        {lang === 'id'
                            ? 'Baca Syarat & Ketentuan'
                            : 'Read Terms of Service'}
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
