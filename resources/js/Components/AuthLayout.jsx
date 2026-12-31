import { Link } from '@inertiajs/react';
import { useState } from 'react';
import HeroSplitBackdrop from './HeroSplitBackdrop';
import { useTheme } from '../hooks/useTheme';

function ThemeIcon({ theme }) {
    if (theme === 'dark') {
        return (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="2" />
                <path
                    d="M12 2.5V5M12 19V21.5M4.9 4.9L6.7 6.7M17.3 17.3L19.1 19.1M2.5 12H5M19 12H21.5M4.9 19.1L6.7 17.3M17.3 6.7L19.1 4.9"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
            </svg>
        );
    }

    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.8 6.8 0 0 0 11 11Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function BrandCubeIcon({ size = 28 }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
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
    );
}

export default function AuthLayout({
    title,
    subtitle,
    sideHeading,
    sideCopy,
    activeTab = 'login',
    children,
}) {
    const { theme, toggleTheme } = useTheme();
    const [rippleKey, setRippleKey] = useState(0);

    const handleThemeClick = (event) => {
        setRippleKey((k) => k + 1);
        toggleTheme(event);
    };

    const showAuthTabs = activeTab === 'login' || activeTab === 'register';

    return (
        <div className="font-poppins grid min-h-dvh grid-cols-1 bg-white text-td-canvas transition-colors duration-300 sm:bg-[#F7F9FC] dark:bg-td-canvas dark:text-td-ink lg:h-dvh lg:grid-cols-12 lg:overflow-hidden">
            {/* Desktop Left Split-Render Showcase Panel */}
            <aside className="relative hidden overflow-hidden bg-td-blue dark:bg-td-recessed lg:col-span-5 lg:flex lg:h-dvh lg:flex-col lg:justify-between lg:p-10 xl:col-span-6 xl:p-12">
                <HeroSplitBackdrop />

                <div className="relative z-10 flex items-center">
                    <Link
                        href="/"
                        className="inline-flex min-h-11 items-center gap-3 rounded-lg pr-2 text-white transition-opacity hover:opacity-90"
                    >
                        <BrandCubeIcon size={32} />
                        <span className="font-poppins text-xl font-bold tracking-tight">
                            ThreeDimensions
                        </span>
                    </Link>
                </div>

                <div className="relative z-10 max-w-md">
                    <h2 className="font-poppins text-3xl leading-[1.18] font-bold tracking-tight text-white xl:text-4xl">
                        {sideHeading}
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-white/90 sm:text-base">
                        {sideCopy}
                    </p>
                </div>

                <div className="relative z-10 border-t border-white/25 pt-5 text-xs text-white/80">
                    ThreeDimensions &middot; Katalog Aset 3D Multi-Format
                </div>
            </aside>

            {/* Right / Main Form Panel */}
            <main className="flex min-w-0 flex-col lg:col-span-7 lg:h-dvh lg:overflow-hidden lg:px-10 lg:py-6 xl:col-span-6">
                {/* Mobile & Tablet Edge-to-Edge Architectural Header */}
                <div className="relative overflow-hidden bg-td-blue px-4 pt-3 pb-11 text-white dark:bg-td-recessed sm:px-8 sm:pb-12 lg:hidden">
                    <HeroSplitBackdrop />

                    <div className="relative z-10 flex items-center justify-between gap-2">
                        <Link
                            href="/"
                            aria-label="Kembali ke Beranda"
                            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-td-canvas/35 px-2.5 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-td-canvas/55 active:scale-95"
                        >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <path
                                    d="M10 3.5L5.5 8L10 12.5"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            <span className="hidden sm:inline">Beranda</span>
                        </Link>

                        <Link
                            href="/"
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-white"
                        >
                            <BrandCubeIcon size={24} />
                            <span className="text-base font-bold tracking-tight">
                                ThreeDimensions
                            </span>
                        </Link>

                        <button
                            type="button"
                            onClick={handleThemeClick}
                            aria-label={
                                theme === 'dark'
                                    ? 'Aktifkan mode terang'
                                    : 'Aktifkan mode gelap'
                            }
                            title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
                            className="relative inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-td-canvas/35 px-2.5 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-td-canvas/55 active:scale-95"
                        >
                            {rippleKey > 0 && (
                                <span
                                    key={rippleKey}
                                    aria-hidden="true"
                                    className="animate-theme-ripple pointer-events-none absolute top-1/2 left-1/2 h-9 w-9 rounded-full border border-white/60 bg-white/20"
                                />
                            )}
                            <ThemeIcon theme={theme} />
                        </button>
                    </div>

                    {/* Title & Subtitle inside the Mobile Blue Header */}
                    <div className="relative z-10 mx-auto mt-5 max-w-[460px]">
                        <h1 className="font-poppins text-2xl leading-tight font-bold tracking-tight text-white sm:text-[1.75rem]">
                            {title}
                        </h1>
                        <p className="mt-1.5 text-xs leading-relaxed text-white/90 sm:text-sm">
                            {subtitle}
                        </p>
                    </div>
                </div>

                {/* Desktop Top Navigation & Theme Toggle */}
                <div className="hidden shrink-0 items-center justify-between pb-2 lg:flex">
                    <Link
                        href="/"
                        className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#DCE4F0] bg-white px-3.5 text-xs font-semibold text-td-canvas shadow-xs transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                    >
                        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path
                                d="M10 3.5L5.5 8L10 12.5"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                        <span>Batal &amp; Kembali ke Beranda</span>
                    </Link>

                    <button
                        type="button"
                        onClick={handleThemeClick}
                        aria-label={
                            theme === 'dark'
                                ? 'Aktifkan mode terang'
                                : 'Aktifkan mode gelap'
                        }
                        title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
                        className="relative inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#C5D3E6] bg-white px-3.5 text-xs font-semibold text-td-canvas shadow-xs transition-colors hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                    >
                        {rippleKey > 0 && (
                            <span
                                key={rippleKey}
                                aria-hidden="true"
                                className="animate-theme-ripple pointer-events-none absolute top-1/2 left-1/2 h-9 w-9 rounded-full border border-td-blue-bright/70 bg-td-blue-bright/20"
                            />
                        )}
                        <ThemeIcon theme={theme} />
                        <span>{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
                    </button>
                </div>

                {/* Scrollable Form Area on Desktop Monitor (page itself stays locked) */}
                <div className="td-form-scroll relative z-20 -mt-6 flex flex-1 flex-col rounded-t-3xl bg-white px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:mx-auto sm:my-auto sm:mt-[-2rem] sm:w-full sm:max-w-[480px] sm:flex-initial sm:rounded-2xl sm:border sm:border-[#DCE4F0] sm:p-8 sm:shadow-md dark:bg-td-canvas sm:dark:border-td-surface sm:dark:bg-td-recessed lg:mt-0 lg:min-h-0 lg:max-w-none lg:flex-1 lg:overflow-y-auto lg:rounded-none lg:border-0 lg:bg-transparent lg:p-2 lg:shadow-none lg:dark:bg-transparent">
                    <div className="w-full sm:mx-auto lg:my-auto lg:max-w-[460px] lg:rounded-2xl lg:border lg:border-[#DCE4F0] lg:bg-white lg:p-8 lg:shadow-md lg:dark:border-td-surface lg:dark:bg-td-recessed">
                    {/* Quick 1-Tap Mobile/Tablet Mode Switcher with Sliding Pill */}
                    {showAuthTabs && (
                        <div
                            role="navigation"
                            aria-label="Pilih mode akun"
                            className="relative mb-6 grid grid-cols-2 rounded-xl border border-[#DCE4F0] bg-[#F4F7FB] p-1 dark:border-td-steel/70 dark:bg-td-surface lg:hidden"
                        >
                            <span
                                aria-hidden="true"
                                className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-white shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-td-canvas ${
                                    activeTab === 'register'
                                        ? 'translate-x-full'
                                        : 'translate-x-0'
                                }`}
                            />
                            <Link
                                href="/login"
                                className={`relative z-10 flex min-h-11 items-center justify-center rounded-lg text-sm font-semibold transition-colors duration-200 ${
                                    activeTab === 'login'
                                        ? 'text-td-canvas dark:text-td-ink'
                                        : 'text-td-steel hover:text-td-canvas dark:text-td-text dark:hover:text-td-ink'
                                }`}
                            >
                                Masuk
                            </Link>
                            <Link
                                href="/register"
                                className={`relative z-10 flex min-h-11 items-center justify-center rounded-lg text-sm font-semibold transition-colors duration-200 ${
                                    activeTab === 'register'
                                        ? 'text-td-canvas dark:text-td-ink'
                                        : 'text-td-steel hover:text-td-canvas dark:text-td-text dark:hover:text-td-ink'
                                }`}
                            >
                                Daftar
                            </Link>
                        </div>
                    )}

                    {/* Desktop Title & Subtitle inside Card */}
                    <div key={`head-${activeTab}`} className="animate-auth-swap hidden lg:block">
                        <h1 className="font-poppins text-[1.85rem] leading-tight font-bold tracking-tight text-td-canvas dark:text-td-ink">
                            {title}
                        </h1>
                        <p className="mt-1.5 text-sm leading-relaxed text-td-steel dark:text-td-text">
                            {subtitle}
                        </p>
                    </div>

                        <div key={`body-${activeTab}`} className="animate-auth-swap lg:mt-7">
                            {children}
                        </div>
                    </div>
                </div>

                <div className="hidden shrink-0 pt-3 text-center text-xs text-td-steel dark:text-td-text lg:block lg:text-left">
                    &copy; {new Date().getFullYear()} ThreeDimensions
                </div>
            </main>
        </div>
    );
}
