import { Link, router } from '@inertiajs/react';

// TODO: Ganti URL di bawah dengan akun media sosial resmi ThreeDimensions
const SOCIAL_LINKS = [
    {
        id: 'instagram',
        label: 'Instagram',
        href: 'https://instagram.com',
        icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
            </svg>
        ),
    },
    {
        id: 'tiktok',
        label: 'TikTok',
        href: 'https://tiktok.com',
        icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                    d="M14.5 3.5v11.2a3.8 3.8 0 1 1-3-3.72M14.5 3.5c.6 2.5 2.4 4.2 5 4.5"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        ),
    },
    {
        id: 'youtube',
        label: 'YouTube',
        href: 'https://youtube.com',
        icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="2.5" y="5.5" width="19" height="13" rx="4" stroke="currentColor" strokeWidth="1.8" />
                <polygon points="10,9.5 15.5,12 10,14.5" fill="currentColor" />
            </svg>
        ),
    },
    {
        id: 'x',
        label: 'X (Twitter)',
        href: 'https://x.com',
        icon: (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                    d="M4 4l16 16M20 4L4 20"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                />
            </svg>
        ),
    },
];

const MARQUEE_ITEMS = {
    id: [
        'ThreeDimensions',
        'Blender (.blend)',
        'WebGL (.glb / .gltf)',
        '4K PBR Textures',
        'Royalty-Free Commercial',
        'FBX · OBJ · STL',
        'Tops & Jackets',
        'Interior Design',
        'Footwear & Gear',
    ],
    en: [
        'ThreeDimensions',
        'Blender (.blend)',
        'WebGL (.glb / .gltf)',
        '4K PBR Textures',
        'Royalty-Free Commercial',
        'FBX · OBJ · STL',
        'Tops & Jackets',
        'Interior Design',
        'Footwear & Gear',
    ],
};

export default function Footer({
    lang = 'id',
    user,
    onSelectTier,
    onSelectFormat,
    onSelectCategory,
}) {
    const marqueeItems = MARQUEE_ITEMS[lang] ?? MARQUEE_ITEMS.id;

    const scrollToSection = (id) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handleTierJump = (tier) => {
        if (onSelectTier) {
            onSelectTier(tier);
            scrollToSection('katalog-heading');
            return;
        }
        router.visit('/');
    };

    const handleBlenderJump = () => {
        if (onSelectFormat) {
            onSelectFormat('Blender Models');
            scrollToSection('format-katalog');
            return;
        }
        router.visit('/');
    };

    const handleCategoryJump = (category) => {
        if (onSelectCategory) {
            onSelectCategory(category);
            scrollToSection(category ? 'katalog-heading' : 'jelajah-kategori');
            return;
        }
        router.visit('/');
    };

    const handleBackToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="border-t border-[#DCE4F0] bg-[#F7F9FC] text-td-canvas transition-colors duration-300 dark:border-td-surface dark:bg-td-recessed dark:text-td-ink">
            {/* Seamless Infinite Scrolling Text Strip Connected to Footer */}
            <div
                aria-hidden="true"
                className="overflow-hidden border-b border-[#DCE4F0] bg-[#EEF4FB] py-2.5 select-none sm:py-3.5 dark:border-td-surface dark:bg-td-canvas/70"
            >
                <div className="animate-marquee-infinite flex w-max items-center hover:[animation-play-state:paused]">
                    {[0, 1].map((copy) => (
                        <div
                            key={copy}
                            className="flex shrink-0 items-center"
                        >
                            {marqueeItems.map((item, idx) => (
                                <span
                                    key={`${copy}-${idx}`}
                                    className="inline-flex items-center gap-5 pr-5 font-display text-xs font-semibold tracking-wide whitespace-nowrap text-td-canvas/85 sm:gap-6 sm:pr-6 sm:text-base dark:text-td-ink/85"
                                >
                                    <span>{item}</span>
                                    <span className="h-1.5 w-1.5 rounded-full bg-td-blue-bright" />
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            <div className="mx-auto max-w-[1480px] px-4 pt-8 pb-7 sm:px-6 sm:pt-14 sm:pb-8 lg:px-8">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
                    {/* Left Brand & Social Block */}
                    <div className="lg:col-span-5">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2.5 rounded-lg pr-2 text-td-canvas transition-colors hover:text-td-blue dark:text-td-ink dark:hover:text-td-blue-bright"
                        >
                            <svg
                                width="28"
                                height="28"
                                viewBox="0 0 28 28"
                                fill="none"
                                aria-hidden="true"
                                className="shrink-0 sm:h-[30px] sm:w-[30px]"
                            >
                                <polygon points="14,2 25,8.5 14,15 3,8.5" fill="#458DCC" />
                                <polygon
                                    points="3,8.5 14,15 14,26 3,19.5"
                                    fill="#272D39"
                                    stroke="#485365"
                                    strokeWidth="1.2"
                                />
                                <polygon points="25,8.5 14,15 14,26 25,19.5" fill="#3680C1" />
                            </svg>
                            <span className="font-display text-lg font-bold tracking-tight sm:text-xl">
                                ThreeDimensions
                            </span>
                        </Link>

                        <p className="mt-3 max-w-sm text-xs leading-relaxed text-td-steel sm:mt-4 sm:text-sm dark:text-td-text">
                            {lang === 'id'
                                ? 'Platform aset 3D Blender siap pakai untuk visualisasi arsitektur, desain produk, dan proyek digital interaktif.'
                                : 'Ready-to-use Blender 3D asset platform for architectural visualization, product design, and interactive digital projects.'}
                        </p>

                        {/* Social Media Links */}
                        <div className="mt-5 sm:mt-6">
                            <p className="text-[11px] font-semibold tracking-wider text-td-steel uppercase sm:text-xs dark:text-td-text-soft">
                                {lang === 'id' ? 'Ikuti Kami' : 'Follow Us'}
                            </p>
                            <ul className="mt-2.5 flex flex-wrap items-center gap-2 sm:mt-3 sm:gap-2.5">
                                {SOCIAL_LINKS.map((social) => (
                                    <li key={social.id}>
                                        <a
                                            href={social.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={social.label}
                                            title={social.label}
                                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE4F0] bg-white text-td-steel transition-all duration-200 hover:-translate-y-0.5 hover:border-td-blue hover:text-td-blue hover:shadow-xs active:translate-y-0 sm:h-11 sm:w-11 dark:border-td-steel/60 dark:bg-td-surface dark:text-td-text dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                                        >
                                            {social.icon}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Right Navigation Columns */}
                    <div className="grid grid-cols-2 gap-x-6 gap-y-7 border-t border-[#DCE4F0] pt-7 sm:grid-cols-3 sm:gap-8 lg:col-span-7 lg:border-t-0 lg:pt-0 dark:border-td-surface">
                        <div>
                            <h3 className="text-[11px] font-bold tracking-wider text-td-canvas uppercase sm:text-xs dark:text-td-ink">
                                {lang === 'id' ? 'Katalog' : 'Catalog'}
                            </h3>
                            <ul className="mt-3 space-y-1.5 sm:mt-4 sm:space-y-2">
                                <li>
                                    <button
                                        type="button"
                                        onClick={() => handleTierJump('all')}
                                        className="inline-flex min-h-9 cursor-pointer items-center text-xs font-medium text-td-steel transition-colors hover:text-td-blue sm:min-h-10 sm:text-sm dark:text-td-text dark:hover:text-td-blue-bright"
                                    >
                                        {lang === 'id'
                                            ? 'Semua Model'
                                            : 'All Models'}
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onClick={() => handleTierJump('free')}
                                        className="inline-flex min-h-9 cursor-pointer items-center text-xs font-medium text-td-steel transition-colors hover:text-td-blue sm:min-h-10 sm:text-sm dark:text-td-text dark:hover:text-td-blue-bright"
                                    >
                                        {lang === 'id'
                                            ? 'Model Gratis'
                                            : 'Free Models'}
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleTierJump('premium')
                                        }
                                        className="inline-flex min-h-9 cursor-pointer items-center text-xs font-medium text-td-steel transition-colors hover:text-td-blue sm:min-h-10 sm:text-sm dark:text-td-text dark:hover:text-td-blue-bright"
                                    >
                                        {lang === 'id'
                                            ? 'Model Premium'
                                            : 'Premium Models'}
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onClick={handleBlenderJump}
                                        className="inline-flex min-h-9 cursor-pointer items-center text-xs font-medium text-td-steel transition-colors hover:text-td-blue sm:min-h-10 sm:text-sm dark:text-td-text dark:hover:text-td-blue-bright"
                                    >
                                        Blender (.blend)
                                    </button>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="text-[11px] font-bold tracking-wider text-td-canvas uppercase sm:text-xs dark:text-td-ink">
                                {lang === 'id' ? 'Kategori' : 'Categories'}
                            </h3>
                            <ul className="mt-3 space-y-1.5 sm:mt-4 sm:space-y-2">
                                <li>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleCategoryJump('Sculpture')
                                        }
                                        className="inline-flex min-h-9 cursor-pointer items-center text-xs font-medium text-td-steel transition-colors hover:text-td-blue sm:min-h-10 sm:text-sm dark:text-td-text dark:hover:text-td-blue-bright"
                                    >
                                        Sculpture
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleCategoryJump('Character')
                                        }
                                        className="inline-flex min-h-9 cursor-pointer items-center text-xs font-medium text-td-steel transition-colors hover:text-td-blue sm:min-h-10 sm:text-sm dark:text-td-text dark:hover:text-td-blue-bright"
                                    >
                                        Character
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleCategoryJump('Interior design')
                                        }
                                        className="inline-flex min-h-9 cursor-pointer items-center text-xs font-medium text-td-steel transition-colors hover:text-td-blue sm:min-h-10 sm:text-sm dark:text-td-text dark:hover:text-td-blue-bright"
                                    >
                                        Interior design
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onClick={() => handleCategoryJump('')}
                                        className="inline-flex min-h-9 cursor-pointer items-center text-xs font-medium text-td-blue transition-colors hover:underline sm:min-h-10 sm:text-sm dark:text-td-blue-bright"
                                    >
                                        {lang === 'id'
                                            ? 'Lihat Semua'
                                            : 'View All'}
                                    </button>
                                </li>
                            </ul>
                        </div>

                        <div className="col-span-2 border-t border-[#DCE4F0] pt-6 sm:col-span-1 sm:border-t-0 sm:pt-0 dark:border-td-surface">
                            <h3 className="text-[11px] font-bold tracking-wider text-td-canvas uppercase sm:text-xs dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Studio & Bantuan'
                                    : 'Studio & Help'}
                            </h3>
                            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 sm:mt-4 sm:block sm:space-y-2">
                                <li>
                                    <Link
                                        href="/"
                                        className="inline-flex min-h-9 items-center text-xs font-medium text-td-steel transition-colors hover:text-td-blue sm:min-h-10 sm:text-sm dark:text-td-text dark:hover:text-td-blue-bright"
                                    >
                                        {lang === 'id'
                                            ? 'Katalog Aset 3D'
                                            : '3D Asset Catalog'}
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/tentang"
                                        className="inline-flex min-h-9 items-center text-xs font-medium text-td-steel transition-colors hover:text-td-blue sm:min-h-10 sm:text-sm dark:text-td-text dark:hover:text-td-blue-bright"
                                    >
                                        {lang === 'id'
                                            ? 'Tentang Kami'
                                            : 'About Us'}
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/bantuan"
                                        className="inline-flex min-h-9 items-center text-xs font-medium text-td-steel transition-colors hover:text-td-blue sm:min-h-10 sm:text-sm dark:text-td-text dark:hover:text-td-blue-bright"
                                    >
                                        {lang === 'id'
                                            ? 'Bantuan & FAQ'
                                            : 'Help & FAQ'}
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/syarat-ketentuan"
                                        className="inline-flex min-h-9 items-center text-xs font-medium text-td-steel/90 transition-colors hover:text-td-blue sm:min-h-10 sm:text-sm dark:text-td-text-soft dark:hover:text-td-blue-bright"
                                    >
                                        {lang === 'id'
                                            ? 'Syarat & Lisensi'
                                            : 'Terms & License'}
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/privasi"
                                        className="inline-flex min-h-9 items-center text-xs font-medium text-td-steel/90 transition-colors hover:text-td-blue sm:min-h-10 sm:text-sm dark:text-td-text-soft dark:hover:text-td-blue-bright"
                                    >
                                        {lang === 'id'
                                            ? 'Kebijakan Privasi'
                                            : 'Privacy Policy'}
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Copyright & Back to Top Bar */}
                <div className="mt-8 flex flex-col-reverse items-center justify-between gap-3.5 border-t border-[#DCE4F0] pt-6 sm:mt-10 sm:flex-row sm:gap-4 dark:border-td-surface">
                    <p className="text-center text-xs text-td-steel sm:text-left dark:text-td-text-soft">
                        &copy; {new Date().getFullYear()} ThreeDimensions.{' '}
                        {lang === 'id'
                            ? 'Seluruh hak cipta dilindungi.'
                            : 'All rights reserved.'}
                    </p>

                    <button
                        type="button"
                        onClick={handleBackToTop}
                        className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#C5D3E6] bg-white px-5 text-xs font-semibold text-td-canvas transition-all duration-200 hover:-translate-y-0.5 hover:border-td-blue sm:min-h-11 sm:w-auto dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                    >
                        <span>
                            {lang === 'id' ? 'Kembali ke Atas' : 'Back to Top'}
                        </span>
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 16 16"
                            fill="none"
                            aria-hidden="true"
                        >
                            <path
                                d="M8 12.5V3.5M4.5 7L8 3.5L11.5 7"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>
                </div>
            </div>
        </footer>
    );
}
