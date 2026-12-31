import { Head, Link, router, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import Footer from '../Components/Footer';
import Navbar from '../Components/Navbar';
import { useLocale } from '../hooks/useLocale';
import { useTheme } from '../hooks/useTheme';

const FAQ_ITEMS = [
    {
        id: 'formats',
        category: 'downloads',
        qId: 'Format file 3D apa saja yang tersedia saat mengunduh aset?',
        aId: 'Setiap aset di ThreeDimensions disiapkan dalam format standar industri seperti .blend (Blender), .glb, .gltf, .fbx, .obj, dan .stl. Anda dapat mengunduh format tertentu secara terpisah (on-demand) atau mengunduh paket lengkap (.zip) beserta folder tekstur PBR dan dokumen lisensi.',
        qEn: 'Which 3D file formats are available when downloading an asset?',
        aEn: 'Assets on ThreeDimensions come in industry-standard formats including .blend, .glb, .gltf, .fbx, .obj, and .stl. You can download individual formats on demand or grab the full package (.zip) with PBR textures and license documents.',
    },
    {
        id: 'textures',
        category: 'downloads',
        qId: 'Di mana file tekstur PBR (BaseColor, Normal, ORM) setelah membeli atau mengunduh?',
        aId: 'Folder tekstur PBR disimpan terpisah agar halaman katalog tetap ringan. Setelah akses unduhan aktif (gratis maupun berbayar), tombol "Unduh Folder Tekstur (.zip)" dan "Unduh Semua Folder (.zip)" otomatis muncul di halaman unduh aset.',
        qEn: 'Where are the PBR texture maps (BaseColor, Normal, ORM) after checkout?',
        aEn: 'PBR texture folders are stored separately to keep browsing fast. Once download access is unlocked, "Download Texture Folder (.zip)" and "Download Full Package (.zip)" appear on your checkout/download page.',
    },
    {
        id: 'redownload',
        category: 'downloads',
        qId: 'Apakah aset yang sudah dibeli bisa diunduh ulang di lain waktu?',
        aId: 'Ya. Selama Anda masuk menggunakan akun yang sama saat transaksi, status pembelian Anda tersimpan permanen di database. Cukup buka kembali halaman aset terkait dan tombol unduh akan langsung aktif tanpa perlu membayar ulang.',
        qEn: 'Can I re-download a purchased asset later?',
        aEn: 'Yes. As long as you sign in with the same account, your purchase remains active and you can re-download any format from the asset page at no extra cost.',
    },
    {
        id: 'payment-methods',
        category: 'payment',
        qId: 'Metode pembayaran apa saja yang didukung?',
        aId: 'ThreeDimensions mendukung pembayaran otomatis melalui gateway ZannPay mencakup QRIS (GoPay, OVO, DANA, ShopeePay, Mobile Banking), E-Wallet, Virtual Account Bank (BCA, BRI, BNI, Mandiri, BSI, Permata, CIMB, Danamon), dan Gerai Retail (Alfamart & Indomaret).',
        qEn: 'Which payment methods are supported?',
        aEn: 'We support automated payments via ZannPay including QRIS, major E-Wallets, Virtual Accounts across Indonesian banks, and retail outlets (Alfamart & Indomaret).',
    },
    {
        id: 'payment-verify',
        category: 'payment',
        qId: 'Sudah bayar QRIS tapi status belum berubah menjadi Lunas?',
        aId: 'Pembayaran biasanya terverifikasi otomatis dalam beberapa detik melalui webhook ZannPay. Jika halaman belum diperbarui, tekan tombol "Refresh Status Pembayaran" pada halaman checkout. Bukti pembayaran resmi juga otomatis dikirim ke alamat email/Gmail Anda begitu status Lunas.',
        qEn: 'I already paid via QRIS, why is the status still pending?',
        aEn: 'Payments usually confirm automatically within seconds via ZannPay webhook. If the page has not updated yet, click "Refresh Payment Status" on the checkout page. A receipt email is also sent automatically once confirmed.',
    },
    {
        id: 'license-commercial',
        category: 'license',
        qId: 'Apakah aset boleh dipakai untuk proyek komersial, game, atau klien?',
        aId: 'Ya. Aset ThreeDimensions menggunakan lisensi Royalty-Free Commercial (detail lengkap tercantum pada dokumen lisensi resmi di dalam paket unduhan). Anda boleh memakainya untuk proyek personal, game, arsitektur, iklan, maupun klien, namun dilarang menjual ulang atau mendistribusikan file mentahnya sebagai aset 3D terpisah.',
        qEn: 'Can I use these 3D assets for commercial projects, games, or clients?',
        aEn: 'Yes. Assets include a Royalty-Free Commercial license (full terms are inside the license file bundled with your download). You may use them in games, renders, and client work, but reselling or redistributing the raw 3D files is prohibited.',
    },
    {
        id: 'google-account',
        category: 'account',
        qId: 'Bagaimana cara daftar dengan Google atau memulihkan kata sandi?',
        aId: 'Anda bisa mendaftar 1 klik lewat tombol Google di halaman Daftar lalu melengkapi nomor WhatsApp dan tanggal lahir. Jika lupa kata sandi, buka halaman Lupa Kata Sandi, masukkan email terdaftar, dan tautan reset akan langsung dikirim ke inbox email Anda.',
        qEn: 'How do I sign up with Google or recover my password?',
        aEn: 'Click Sign Up with Google and complete your phone number and birth date. To reset a forgotten password, use the Forgot Password page to receive a secure reset link via email.',
    },
];

export default function HelpFaq({ siteSettings = {}, pageContent = {} }) {
    const { auth } = usePage().props;
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLocale();
    const [activeCategory, setActiveCategory] = useState('all');
    const [query, setQuery] = useState('');
    const [openId, setOpenId] = useState('formats');

    const faqSource =
        Array.isArray(pageContent.faqs) && pageContent.faqs.length > 0
            ? pageContent.faqs.map((item, idx) => ({
                  id: item.id || `faq-${idx}`,
                  category: item.category || 'downloads',
                  qId: item.q_id || item.qId || '',
                  aId: item.a_id || item.aId || '',
                  qEn: item.q_en || item.qEn || item.q_id || '',
                  aEn: item.a_en || item.aEn || item.a_id || '',
              }))
            : FAQ_ITEMS;

    const heroBadge =
        lang === 'id'
            ? pageContent.badge_id || 'Pusat Bantuan & FAQ'
            : pageContent.badge_en || 'Help Center & FAQ';
    const heroTitle =
        lang === 'id'
            ? pageContent.title_id || 'Ada yang bisa kami bantu?'
            : pageContent.title_en || 'How can we help you?';
    const heroSubtitle =
        lang === 'id'
            ? pageContent.subtitle_id ||
              'Temukan jawaban cepat seputar format file 3D, tekstur PBR, pembayaran ZannPay, bukti transaksi Gmail, dan lisensi komersial.'
            : pageContent.subtitle_en ||
              'Find quick answers on 3D file formats, PBR textures, ZannPay payments, email receipts, and commercial licensing.';

    const categories = [
        { id: 'all', label: lang === 'id' ? 'Semua Topik' : 'All Topics' },
        {
            id: 'downloads',
            label: lang === 'id' ? 'Unduhan & Format 3D' : 'Downloads & 3D Formats',
        },
        {
            id: 'payment',
            label: lang === 'id' ? 'Pembayaran & ZannPay' : 'Payments & ZannPay',
        },
        {
            id: 'license',
            label: lang === 'id' ? 'Lisensi' : 'Licensing',
        },
        {
            id: 'account',
            label: lang === 'id' ? 'Akun & Keamanan' : 'Account & Security',
        },
    ];

    const filteredFaqs = useMemo(() => {
        const q = query.trim().toLowerCase();
        return faqSource.filter((item) => {
            if (activeCategory !== 'all' && item.category !== activeCategory) {
                return false;
            }
            if (!q) {
                return true;
            }
            const hay = `${item.qId} ${item.aId} ${item.qEn} ${item.aEn}`.toLowerCase();
            return hay.includes(q);
        });
    }, [faqSource, activeCategory, query]);

    const supportEmail = siteSettings.support_email || 'vizziocraft@gmail.com';
    const rawWa = String(siteSettings.support_whatsapp || '083114592416').trim();
    const digitsWa = rawWa.replace(/[^\d]/g, '');
    const waHrefNumber = digitsWa.startsWith('0')
        ? `62${digitsWa.slice(1)}`
        : digitsWa;

    return (
        <div className="flex min-h-dvh flex-col bg-white text-td-canvas transition-colors duration-300 dark:bg-td-canvas dark:text-td-ink">
            <Head title={lang === 'id' ? 'Bantuan & FAQ' : 'Help & FAQ'} />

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

            <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
                {/* Header */}
                <section className="rounded-3xl border border-[#DCE4F0] bg-[#F7FAFE] p-6 sm:p-10 lg:p-12 dark:border-td-surface dark:bg-td-recessed">
                    <div className="max-w-3xl">
                        <span className="inline-flex items-center rounded-full border border-[#DCE4F0] bg-white px-3 py-1 text-[11px] font-bold tracking-wider text-td-blue uppercase dark:border-td-steel/50 dark:bg-td-canvas dark:text-td-blue-bright">
                            {heroBadge}
                        </span>
                        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-td-canvas sm:text-4xl dark:text-td-ink">
                            {heroTitle}
                        </h1>
                        <p className="mt-2.5 text-sm leading-relaxed text-td-steel sm:text-base dark:text-td-text">
                            {heroSubtitle}
                        </p>

                        {/* Search Input (16px on mobile to prevent iOS/mobile auto-zoom) */}
                        <div className="mt-6 max-w-xl">
                            <div className="relative">
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-td-steel dark:text-td-text-soft"
                                >
                                    <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
                                        <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
                                        <path d="M13.8 13.8L17.5 17.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                    </svg>
                                </span>
                                <input
                                    type="text"
                                    inputMode="search"
                                    value={query}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setQuery(val);
                                        if (val.trim()) {
                                            setActiveCategory('all');
                                        }
                                    }}
                                    placeholder={
                                        lang === 'id'
                                            ? 'Cari pertanyaan (QRIS, tekstur, lisensi, format)...'
                                            : 'Search questions (QRIS, textures, license, formats)...'
                                    }
                                    aria-label={
                                        lang === 'id'
                                            ? 'Cari pertanyaan bantuan'
                                            : 'Search help questions'
                                    }
                                    className="h-12 w-full rounded-2xl border border-[#C5D3E6] bg-white pr-11 pl-11 text-base font-medium text-td-canvas placeholder:text-td-slate-mid focus:border-td-blue focus:ring-2 focus:ring-td-blue/15 focus:outline-none sm:text-sm dark:border-td-steel dark:bg-td-canvas dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-blue-bright dark:focus:ring-td-blue-bright/20"
                                />
                                {query && (
                                    <button
                                        type="button"
                                        onClick={() => setQuery('')}
                                        aria-label={
                                            lang === 'id'
                                                ? 'Hapus pencarian'
                                                : 'Clear search'
                                        }
                                        className="absolute top-1/2 right-3 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#EEF4FB] text-td-steel transition-colors hover:bg-[#DCE4F0] hover:text-td-canvas dark:bg-td-surface dark:text-td-text-soft dark:hover:text-td-ink"
                                    >
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                                            <path
                                                d="M6 6l12 12M18 6 6 18"
                                                stroke="currentColor"
                                                strokeWidth="2.2"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                    </button>
                                )}
                            </div>

                            {/* Quick Popular Search Chips + Live Result Count */}
                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                    {lang === 'id' ? 'Populer:' : 'Popular:'}
                                </span>
                                {(lang === 'id'
                                    ? ['QRIS', 'Tekstur PBR', 'Format', 'Lisensi', 'Google']
                                    : ['QRIS', 'PBR', 'Formats', 'License', 'Google']
                                ).map((chip) => {
                                    const activeChip =
                                        query.trim().toLowerCase() ===
                                        chip.toLowerCase();
                                    return (
                                        <button
                                            key={chip}
                                            type="button"
                                            onClick={() => {
                                                setActiveCategory('all');
                                                setQuery(activeChip ? '' : chip);
                                            }}
                                            className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                                activeChip
                                                    ? 'border-td-blue-bright bg-td-blue-bright text-td-canvas'
                                                    : 'border-[#DCE4F0] bg-white text-td-steel hover:border-td-blue hover:text-td-canvas dark:border-td-steel/50 dark:bg-td-canvas dark:text-td-text-soft dark:hover:border-td-blue-bright dark:hover:text-td-ink'
                                            }`}
                                        >
                                            {chip}
                                        </button>
                                    );
                                })}
                            </div>

                            {query.trim() !== '' && (
                                <p className="mt-2.5 text-xs font-medium text-td-steel dark:text-td-text-soft">
                                    {lang === 'id'
                                        ? `Menampilkan ${filteredFaqs.length} hasil untuk "${query.trim()}"`
                                        : `Showing ${filteredFaqs.length} results for "${query.trim()}"`}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Main Responsive Grid: FAQ List (left) + Contact & Quick Links (right) */}
                <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="space-y-5 lg:col-span-8">
                        {/* Category Pills */}
                        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                            {categories.map((cat) => {
                                const active = activeCategory === cat.id;
                                return (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => setActiveCategory(cat.id)}
                                        className={`h-9 shrink-0 cursor-pointer rounded-full border px-4 text-xs font-semibold whitespace-nowrap transition-colors ${
                                            active
                                                ? 'border-td-blue-bright bg-td-blue-bright text-td-canvas'
                                                : 'border-[#DCE4F0] bg-[#F7F9FC] text-td-steel hover:border-td-blue hover:text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-text dark:hover:border-td-blue-bright dark:hover:text-td-ink'
                                        }`}
                                    >
                                        {cat.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* FAQ Accordions */}
                        {filteredFaqs.length > 0 ? (
                            <div className="space-y-3">
                                {filteredFaqs.map((item, idx) => {
                                    const isOpen =
                                        query.trim() !== ''
                                            ? openId === item.id || idx === 0
                                            : openId === item.id;
                                    const question = lang === 'id' ? item.qId : item.qEn;
                                    const answer = lang === 'id' ? item.aId : item.aEn;
                                    return (
                                        <div
                                            key={item.id}
                                            className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white transition-colors dark:border-td-surface dark:bg-td-recessed"
                                        >
                                            <button
                                                type="button"
                                                aria-expanded={isOpen}
                                                onClick={() =>
                                                    setOpenId(isOpen ? '' : item.id)
                                                }
                                                className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                                            >
                                                <span className="text-sm font-bold text-td-canvas sm:text-[15px] dark:text-td-ink">
                                                    {question}
                                                </span>
                                                <span
                                                    aria-hidden="true"
                                                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#DCE4F0] bg-[#F7F9FC] text-td-steel transition-transform duration-200 dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft ${
                                                        isOpen ? 'rotate-180' : ''
                                                    }`}
                                                >
                                                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                                        <path
                                                            d="M4 6l4 4 4-4"
                                                            stroke="currentColor"
                                                            strokeWidth="1.8"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                    </svg>
                                                </span>
                                            </button>
                                            {isOpen && (
                                                <div className="border-t border-[#EDF2F8] px-5 pt-3 pb-4 text-xs leading-relaxed text-td-steel sm:text-sm dark:border-td-surface dark:text-td-text">
                                                    {answer}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-[#C5D3E6] bg-[#F7F9FC] px-6 py-12 text-center dark:border-td-steel dark:bg-td-recessed">
                                <p className="text-sm font-semibold text-td-canvas dark:text-td-ink">
                                    {lang === 'id'
                                        ? 'Tidak ada pertanyaan yang cocok.'
                                        : 'No matching questions found.'}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setQuery('');
                                        setActiveCategory('all');
                                    }}
                                    className="mt-3 inline-flex h-9 cursor-pointer items-center rounded-xl border border-[#DCE4F0] bg-white px-4 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                                >
                                    {lang === 'id' ? 'Reset Pencarian' : 'Reset Search'}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Right Sidebar: Support Card + Quick Links */}
                    <aside className="space-y-5 lg:col-span-4">
                        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                            <h2 className="font-display text-base font-bold text-td-canvas dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Masih Butuh Bantuan?'
                                    : 'Still Need Help?'}
                            </h2>
                            <p className="mt-1.5 text-xs leading-relaxed text-td-steel dark:text-td-text">
                                {lang === 'id'
                                    ? 'Jika mengalami kendala transaksi, invoice, atau file aset 3D, hubungi tim dukungan kami.'
                                    : 'Reach out to our support team for transaction, invoice, or 3D file assistance.'}
                            </p>

                            <div className="mt-4 space-y-2.5">
                                <a
                                    href={`mailto:${supportEmail}`}
                                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-td-blue-bright px-4 text-xs font-bold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                                >
                                    <span>Email: {supportEmail}</span>
                                </a>

                                {waHrefNumber && (
                                    <a
                                        href={`https://wa.me/${waHrefNumber}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-4 text-xs font-bold text-td-canvas transition-colors hover:border-td-blue dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                                    >
                                        <span>WhatsApp: {rawWa}</span>
                                    </a>
                                )}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-[#DCE4F0] bg-[#F7FAFE] p-5 dark:border-td-surface dark:bg-td-recessed/70">
                            <p className="text-xs font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                {lang === 'id' ? 'Tautan Cepat' : 'Quick Links'}
                            </p>
                            <div className="mt-3 flex flex-col gap-2 text-xs font-semibold">
                                <Link
                                    href="/"
                                    className="text-td-canvas hover:text-td-blue dark:text-td-ink dark:hover:text-td-blue-bright"
                                >
                                    &rarr; {lang === 'id' ? 'Jelajahi Katalog 3D' : 'Browse 3D Catalog'}
                                </Link>
                                <Link
                                    href="/tentang"
                                    className="text-td-canvas hover:text-td-blue dark:text-td-ink dark:hover:text-td-blue-bright"
                                >
                                    &rarr; {lang === 'id' ? 'Tentang ThreeDimensions' : 'About ThreeDimensions'}
                                </Link>
                                <Link
                                    href="/forgot-password"
                                    className="text-td-canvas hover:text-td-blue dark:text-td-ink dark:hover:text-td-blue-bright"
                                >
                                    &rarr; {lang === 'id' ? 'Reset Kata Sandi Akun' : 'Reset Account Password'}
                                </Link>
                            </div>
                        </div>
                    </aside>
                </div>
            </main>

            <Footer lang={lang} user={auth?.user} />
        </div>
    );
}
