import { Head, Link, router, usePage } from '@inertiajs/react';
import Footer from '../Components/Footer';
import Navbar from '../Components/Navbar';
import { useLocale } from '../hooks/useLocale';
import { useTheme } from '../hooks/useTheme';

const SUPPORTED_FORMATS = [
    { ext: '.BLEND', descId: 'File proyek native Blender siap render & edit', descEn: 'Native Blender project file ready to edit' },
    { ext: '.GLB', descId: 'Binary 3D ringan untuk web, AR, dan preview', descEn: 'Compact binary 3D for web, AR & preview' },
    { ext: '.GLTF', descId: 'Struktur scene modern standar Khronos', descEn: 'Modern Khronos standard 3D scene' },
    { ext: '.FBX', descId: 'Kompatibel dengan Unreal Engine, Unity & Maya', descEn: 'Compatible with Unreal Engine, Unity & Maya' },
    { ext: '.OBJ', descId: 'Format mesh universal lintas software 3D', descEn: 'Universal mesh interchange format' },
    { ext: '.STL', descId: 'Siap cetak 3D (3D printing) & prototyping', descEn: 'Ready for 3D printing & prototyping' },
];

export default function About({
    siteSettings = {},
    pageContent = {},
    stats = { assets: 0, downloads: 0, categories: 0 },
}) {
    const { auth } = usePage().props;
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLocale();

    const siteName = siteSettings.site_name || 'ThreeDimensions';
    const tagline =
        siteSettings.site_tagline ||
        'Marketplace & Studio Aset 3D Multi-Format';
    const heroBadge =
        lang === 'id'
            ? pageContent.badge_id || 'Tentang Kami'
            : pageContent.badge_en || 'About Us';
    const heroTitle =
        lang === 'id'
            ? pageContent.title_id || `${siteName} — ${tagline}`
            : pageContent.title_en || `${siteName} — ${tagline}`;
    const heroSubtitle =
        lang === 'id'
            ? pageContent.subtitle_id ||
              'ThreeDimensions dibangun untuk desainer, developer game, arsitek, dan kreator 3D yang membutuhkan aset 3D berkualitas produksi dengan topologi bersih, tekstur PBR lengkap, serta unduhan multi-format yang cepat dan aman.'
            : pageContent.subtitle_en ||
              'ThreeDimensions is built for designers, game developers, architects, and 3D creators who need production-ready 3D assets with clean topology, complete PBR textures, and fast multi-format delivery.';
    const pillarsList =
        Array.isArray(pageContent.pillars) && pageContent.pillars.length > 0
            ? pageContent.pillars.map((p) => ({
                  title: lang === 'id' ? p.title_id : p.title_en || p.title_id,
                  copy: lang === 'id' ? p.body_id : p.body_en || p.body_id,
              }))
            : [
                  {
                      title:
                          lang === 'id'
                              ? 'Multi-Format Siap Pakai'
                              : 'Production Multi-Format',
                      copy:
                          lang === 'id'
                              ? 'Satu produk menyediakan hingga 6 format 3D (.blend, .glb, .gltf, .fbx, .obj, .stl) yang bisa diunduh satuan maupun sekaligus dalam satu arsip ZIP.'
                              : 'Each asset ships in up to 6 3D formats downloadable individually or bundled in a single ZIP archive.',
                  },
                  {
                      title:
                          lang === 'id'
                              ? 'Tekstur PBR & Topologi Rapi'
                              : 'PBR Textures & Clean Mesh',
                      copy:
                          lang === 'id'
                              ? 'Dilengkapi map BaseColor, Normal, dan ORM yang tersusun rapi per folder sehingga langsung siap dipakai di Blender, Unreal Engine, maupun Unity.'
                              : 'Includes organized BaseColor, Normal, and ORM maps ready for Blender, Unreal Engine, and Unity.',
                  },
                  {
                      title:
                          lang === 'id'
                              ? 'Cepat, Aman & Lisensi Jelas'
                              : 'Fast, Secure & Clear Licensing',
                      copy:
                          lang === 'id'
                              ? 'Unduhan on-demand berbasis streaming hemat bandwidth, transaksi otomatis via ZannPay dengan bukti email resmi, dan lisensi komersial bebas royalti.'
                              : 'Streaming on-demand delivery, automated ZannPay checkout with email receipts, and clear royalty-free commercial licensing.',
                  },
              ];

    return (
        <div className="flex min-h-dvh flex-col bg-white text-td-canvas transition-colors duration-300 dark:bg-td-canvas dark:text-td-ink">
            <Head title={lang === 'id' ? `Tentang ${siteName}` : `About ${siteName}`} />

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
                {/* Hero Banner */}
                <section className="rounded-3xl border border-[#DCE4F0] bg-[#F7FAFE] p-6 sm:p-10 lg:p-14 dark:border-td-surface dark:bg-td-recessed">
                    <div className="max-w-3xl">
                        <span className="inline-flex items-center rounded-full border border-[#DCE4F0] bg-white px-3 py-1 text-[11px] font-bold tracking-wider text-td-blue uppercase dark:border-td-steel/50 dark:bg-td-canvas dark:text-td-blue-bright">
                            {heroBadge}
                        </span>
                        <h1 className="mt-4 font-display text-2xl leading-tight font-bold tracking-tight text-td-canvas sm:text-4xl lg:text-[42px] dark:text-td-ink">
                            {heroTitle}
                        </h1>
                        <p className="mt-4 text-sm leading-relaxed text-td-steel sm:text-base dark:text-td-text">
                            {heroSubtitle}
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <Link
                                href="/"
                                className="inline-flex h-11 items-center justify-center rounded-xl bg-td-blue-bright px-6 text-sm font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                            >
                                {lang === 'id' ? 'Jelajahi Katalog' : 'Explore Catalog'}
                            </Link>
                            <Link
                                href="/bantuan"
                                className="inline-flex h-11 items-center justify-center rounded-xl border border-[#C5D3E6] bg-white px-5 text-sm font-semibold text-td-canvas transition-colors hover:border-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-ink dark:hover:border-td-blue-bright"
                            >
                                {lang === 'id' ? 'Bantuan & FAQ' : 'Help & FAQ'}
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Live Stats Strip */}
                <section className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {[
                        {
                            value: String(stats.assets ?? 0),
                            label: lang === 'id' ? 'Aset 3D Terpublikasi' : 'Published 3D Assets',
                        },
                        {
                            value: String(stats.categories ?? 0),
                            label: lang === 'id' ? 'Kategori Aktif' : 'Active Categories',
                        },
                        {
                            value: '6+',
                            label: lang === 'id' ? 'Format 3D Standar' : 'Standard 3D Formats',
                        },
                        {
                            value: String(stats.downloads ?? 0),
                            label: lang === 'id' ? 'Total Unduhan' : 'Total Downloads',
                        },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed"
                        >
                            <p className="font-display text-2xl font-bold text-td-canvas sm:text-3xl dark:text-td-ink">
                                {stat.value}
                            </p>
                            <p className="mt-1 text-xs font-medium text-td-steel dark:text-td-text-soft">
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </section>

                {/* Core Pillars */}
                <section className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
                    {pillarsList.map((pillar) => (
                        <div
                            key={pillar.title}
                            className="rounded-2xl border border-[#DCE4F0] bg-white p-6 dark:border-td-surface dark:bg-td-recessed"
                        >
                            <h2 className="font-display text-base font-bold text-td-canvas sm:text-lg dark:text-td-ink">
                                {pillar.title}
                            </h2>
                            <p className="mt-2 text-xs leading-relaxed text-td-steel sm:text-sm dark:text-td-text">
                                {pillar.copy}
                            </p>
                        </div>
                    ))}
                </section>

                {/* Supported Formats Grid */}
                <section className="mt-10 rounded-2xl border border-[#DCE4F0] bg-white p-6 sm:p-8 dark:border-td-surface dark:bg-td-recessed">
                    <h2 className="font-display text-lg font-bold text-td-canvas sm:text-xl dark:text-td-ink">
                        {lang === 'id'
                            ? 'Format & Pipeline yang Didukung'
                            : 'Supported Formats & Pipeline'}
                    </h2>
                    <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                        {SUPPORTED_FORMATS.map((fmt) => (
                            <div
                                key={fmt.ext}
                                className="rounded-xl border border-[#EDF2F8] bg-[#F8FAFD] p-4 dark:border-td-surface dark:bg-td-canvas/60"
                            >
                                <span className="inline-block rounded-md bg-[#EEF5FC] px-2.5 py-1 font-mono text-xs font-bold text-td-blue dark:bg-td-surface dark:text-td-blue-bright">
                                    {fmt.ext}
                                </span>
                                <p className="mt-2 text-xs leading-relaxed text-td-steel dark:text-td-text-soft">
                                    {lang === 'id' ? fmt.descId : fmt.descEn}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            <Footer lang={lang} user={auth?.user} />
        </div>
    );
}
