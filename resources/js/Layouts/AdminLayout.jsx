import { Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useLocale } from '../hooks/useLocale';
import { useTheme } from '../hooks/useTheme';

function NavIcon({ id }) {
    switch (id) {
        case 'overview':
            return (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="3" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.8" />
                    <rect x="13" y="3" width="8" height="5" rx="2" stroke="currentColor" strokeWidth="1.8" />
                    <rect x="13" y="10" width="8" height="11" rx="2" stroke="currentColor" strokeWidth="1.8" />
                    <rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.8" />
                </svg>
            );
        case 'models':
            return (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <polygon
                        points="12,3 20.5,7.8 20.5,16.2 12,21 3.5,16.2 3.5,7.8"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M3.5 7.8L12 12.5L20.5 7.8M12 12.5V21"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                    />
                </svg>
            );
        case 'payments':
            return (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="2.5" y="5" width="19" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M2.5 9.5h19" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M6.5 14.5h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
            );
        case 'withdraw':
            return (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                        d="M3.5 7.5A2.5 2.5 0 0 1 6 5h12.5A2 2 0 0 1 20.5 7v10a2 2 0 0 1-2 2H6a2.5 2.5 0 0 1-2.5-2.5v-9Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                    />
                    <path
                        d="M15.5 12h5v3h-5a1.5 1.5 0 0 1 0-3Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                    />
                </svg>
            );
        case 'transactions':
            return (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                        d="M6 3.5h12a1.5 1.5 0 0 1 1.5 1.5v15.5l-2.5-1.5-2.5 1.5-2.5-1.5-2.5 1.5-2.5-1.5L4.5 20.5V5A1.5 1.5 0 0 1 6 3.5Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M8.5 8.5h7M8.5 12.5h5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                    />
                </svg>
            );
        case 'finance':
            return (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                        d="M4 19.5h16M6.5 16V9.5M12 16V5.5M17.5 16v-4"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                    />
                    <path
                        d="M5 7.5 8 4.5l3 3"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            );
        case 'pages':
            return (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                        d="M6.5 3.5h8l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M14.5 3.5V8H19M8.5 12h7M8.5 15.5h5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            );
        case 'users':
            return (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="9.5" cy="7.5" r="3.5" stroke="currentColor" strokeWidth="1.8" />
                    <path
                        d="M3.5 19.5c.8-3.4 3.2-5 6-5s5.2 1.6 6 5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                    />
                    <path
                        d="M16.5 10.5a2.5 2.5 0 1 0 0-5M20.5 19.5c-.5-2.2-1.8-3.6-3.5-4.3"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                    />
                </svg>
            );
        case 'categories':
            return (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                        d="M4 6.5h16M4 12h10M4 17.5h13"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                    />
                </svg>
            );
        case 'promo':
            return (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                        d="M19 5.5 7.5 9.5H4.5a1.5 1.5 0 0 0-1.5 1.5v2a1.5 1.5 0 0 0 1.5 1.5h3L19 18.5V5.5Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M7.5 14.5 9 19.5h2l-1-5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            );
        default:
            return (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
                    <path
                        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1.08 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
                        stroke="currentColor"
                        strokeWidth="1.6"
                    />
                </svg>
            );
    }
}

function ThemeIcon({ theme }) {
    if (theme === 'dark') {
        return (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.9" />
                <path
                    d="M12 2.5V5M12 19V21.5M4.9 4.9L6.7 6.7M17.3 17.3L19.1 19.1M2.5 12H5M19 12H21.5M4.9 19.1L6.7 17.3M17.3 6.7L19.1 4.9"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                />
            </svg>
        );
    }

    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.8 6.8 0 0 0 11 11Z"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function AdminLayout({
    user,
    activeSection,
    onSelectSection,
    searchQuery,
    onSearchChange,
    children,
}) {
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLocale();
    const [desktopOpen, setDesktopOpen] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('td_admin_sidebar_open') !== '0';
        }
        return true;
    });
    const [mobileOpen, setMobileOpen] = useState(false);
    const [rippleKey, setRippleKey] = useState(0);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem(
                'td_admin_sidebar_open',
                desktopOpen ? '1' : '0',
            );
        }
    }, [desktopOpen]);

    const navGroups = [
        {
            heading: lang === 'id' ? 'Utama' : 'Main',
            items: [
                {
                    id: 'overview',
                    label: lang === 'id' ? 'Ringkasan' : 'Overview',
                },
                {
                    id: 'models',
                    label: lang === 'id' ? 'Model 3D' : '3D Models',
                },
                {
                    id: 'payments',
                    label: lang === 'id' ? 'Pembayaran' : 'Payments',
                },
                {
                    id: 'withdraw',
                    label: lang === 'id' ? 'Saldo & Tarik Dana' : 'Balance & Withdraw',
                },
                {
                    id: 'transactions',
                    label: lang === 'id' ? 'Riwayat Transaksi' : 'Transactions & API',
                },
                {
                    id: 'finance',
                    label: lang === 'id' ? 'Keuangan' : 'Finance',
                },
                {
                    id: 'users',
                    label: lang === 'id' ? 'Pengguna' : 'Users',
                },
            ],
        },
        {
            heading: lang === 'id' ? 'Struktur' : 'Structure',
            items: [
                {
                    id: 'categories',
                    label: lang === 'id' ? 'Kategori' : 'Categories',
                },
                {
                    id: 'promo',
                    label: lang === 'id' ? 'Promosi' : 'Promotion',
                },
                {
                    id: 'pages',
                    label: lang === 'id' ? 'Halaman' : 'Pages',
                },
                {
                    id: 'settings',
                    label: lang === 'id' ? 'Pengaturan' : 'Settings',
                },
            ],
        },
    ];

    const activeLabel =
        navGroups
            .flatMap((g) => g.items)
            .find((i) => i.id === activeSection)?.label ?? 'Ringkasan';

    useEffect(() => {
        if (!mobileOpen) {
            return;
        }
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMobileOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileOpen]);

    const handleThemeClick = (event) => {
        setRippleKey((k) => k + 1);
        toggleTheme(event);
    };

    const handleSectionClick = (id) => {
        onSelectSection(id);
        setMobileOpen(false);
    };

    const renderSidebarInner = (onCloseClick) => (
        <div className="flex h-full min-h-0 w-64 flex-col justify-between">
            <div className="flex min-h-0 flex-1 flex-col">
                {/* Sidebar Brand Header + Close Button inside Sidebar */}
                <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#DCE4F0] px-4 dark:border-td-surface">
                    <Link
                        href="/"
                        className="inline-flex min-h-11 items-center gap-2.5 rounded-lg text-td-canvas dark:text-td-ink"
                    >
                        <svg
                            width="28"
                            height="28"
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
                        <div className="leading-tight">
                            <span className="font-display block text-base font-bold tracking-tight">
                                ThreeDimensions
                            </span>
                            <span className="block text-[10px] font-semibold tracking-wider text-td-blue uppercase dark:text-td-blue-bright">
                                Superadmin
                            </span>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={onCloseClick}
                        aria-label={
                            lang === 'id' ? 'Tutup sidebar' : 'Close sidebar'
                        }
                        title={
                            lang === 'id' ? 'Tutup sidebar' : 'Close sidebar'
                        }
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-td-steel transition-colors hover:bg-[#F4F7FB] hover:text-td-canvas dark:text-td-text dark:hover:bg-td-surface dark:hover:text-td-ink"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path
                                d="M15 6l-6 6 6 6"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>
                </div>

                {/* Navigation Groups */}
                <nav
                    aria-label="Navigasi Superadmin"
                    className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    {navGroups.map((group) => (
                        <div key={group.heading}>
                            <p className="mb-2 px-3 text-[11px] font-bold tracking-wider text-td-steel/80 uppercase dark:text-td-text-soft">
                                {group.heading}
                            </p>
                            <ul className="space-y-1">
                                {group.items.map((item) => {
                                    const isActive = activeSection === item.id;
                                    return (
                                        <li key={item.id}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleSectionClick(item.id)
                                                }
                                                aria-current={
                                                    isActive
                                                        ? 'page'
                                                        : undefined
                                                }
                                                className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-all duration-200 ${
                                                    isActive
                                                        ? 'bg-td-blue-bright text-td-canvas shadow-xs'
                                                        : 'text-td-steel hover:bg-[#EEF4FB] hover:text-td-canvas dark:text-td-text dark:hover:bg-td-surface dark:hover:text-td-ink'
                                                }`}
                                            >
                                                <span className="shrink-0 transition-transform duration-200 group-hover:scale-105">
                                                    <NavIcon id={item.id} />
                                                </span>
                                                <span className="truncate">
                                                    {item.label}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>
            </div>

            {/* Clean Non-Popup Sidebar Footer */}
            <div className="border-t border-[#DCE4F0] px-3 py-3 dark:border-td-surface">
                <div className="space-y-0.5">
                    <Link
                        href="/"
                        className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-xs font-medium text-td-steel transition-colors hover:bg-[#EEF4FB] hover:text-td-canvas dark:text-td-text dark:hover:bg-td-surface dark:hover:text-td-ink"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>
                            {lang === 'id' ? 'Lihat Website' : 'View Website'}
                        </span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left text-xs font-medium text-td-steel transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] dark:text-td-text dark:hover:bg-[#2A171B] dark:hover:text-[#FCA5A5]"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>{lang === 'id' ? 'Keluar' : 'Sign Out'}</span>
                    </button>
                </div>

                <div className="mt-3 border-t border-[#EDF2F8] px-3 pt-3 dark:border-td-surface">
                    <p className="truncate text-xs font-semibold text-td-canvas dark:text-td-ink">
                        {user?.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-td-steel dark:text-td-text-soft">
                        {user?.email}
                    </p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-dvh bg-[#F7F9FC] text-td-canvas transition-colors duration-300 dark:bg-td-canvas dark:text-td-ink">
            {/* Desktop Sticky Smooth Open/Close Sidebar */}
            <aside
                aria-hidden={!desktopOpen}
                className={`hidden shrink-0 overflow-hidden bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-td-recessed lg:sticky lg:top-0 lg:block lg:h-dvh ${
                    desktopOpen
                        ? 'w-64 border-r border-[#DCE4F0] opacity-100 dark:border-td-surface'
                        : 'pointer-events-none w-0 border-r-0 opacity-0'
                }`}
            >
                {renderSidebarInner(() => setDesktopOpen(false))}
            </aside>

            {/* Mobile & Tablet Smooth Slide-Over Drawer */}
            <div
                aria-hidden={!mobileOpen}
                className={`fixed inset-0 z-50 flex transition-opacity duration-300 lg:hidden ${
                    mobileOpen
                        ? 'pointer-events-auto bg-td-canvas/70 opacity-100 backdrop-blur-xs'
                        : 'pointer-events-none opacity-0'
                }`}
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        setMobileOpen(false);
                    }
                }}
            >
                <aside
                    className={`h-full w-64 max-w-[85vw] border-r border-[#DCE4F0] bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-td-surface dark:bg-td-recessed ${
                        mobileOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
                >
                    {renderSidebarInner(() => setMobileOpen(false))}
                </aside>
            </div>

            {/* Main Content Shell with Top Navbar */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#DCE4F0] bg-white/95 px-4 backdrop-blur-md dark:border-td-surface dark:bg-td-recessed/95 sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        {/* Mobile Sidebar Open Button */}
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-expanded={mobileOpen}
                            aria-label={
                                lang === 'id' ? 'Buka sidebar' : 'Open sidebar'
                            }
                            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#DCE4F0] bg-[#F4F7FB] px-3 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink lg:hidden"
                        >
                            <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                                <path d="M2.5 5.5H15.5M2.5 9H15.5M2.5 12.5H15.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                            </svg>
                            <span>Menu</span>
                        </button>

                        {/* Desktop Sidebar Open/Close Toggle */}
                        <button
                            type="button"
                            onClick={() => setDesktopOpen((prev) => !prev)}
                            aria-expanded={desktopOpen}
                            aria-label={
                                desktopOpen
                                    ? lang === 'id'
                                        ? 'Tutup sidebar'
                                        : 'Close sidebar'
                                    : lang === 'id'
                                      ? 'Buka sidebar'
                                      : 'Open sidebar'
                            }
                            title={
                                desktopOpen
                                    ? lang === 'id'
                                        ? 'Tutup sidebar'
                                        : 'Close sidebar'
                                    : lang === 'id'
                                      ? 'Buka sidebar'
                                      : 'Open sidebar'
                            }
                            className="hidden h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#DCE4F0] bg-[#F4F7FB] px-3 text-xs font-semibold text-td-steel transition-colors hover:border-td-blue hover:text-td-canvas dark:border-td-steel/60 dark:bg-td-surface dark:text-td-text dark:hover:border-td-blue-bright dark:hover:text-td-ink lg:inline-flex"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.8" />
                                <path d="M9 4v16" stroke="currentColor" strokeWidth="1.8" />
                            </svg>
                            {!desktopOpen && (
                                <span>
                                    {lang === 'id' ? 'Menu' : 'Menu'}
                                </span>
                            )}
                        </button>

                        <div className="min-w-0">
                            <p className="truncate font-display text-base font-bold tracking-tight sm:text-lg">
                                {activeLabel}
                            </p>
                        </div>
                    </div>

                    {/* Right Navbar Controls: Search + Language + Theme Toggle */}
                    <div className="flex items-center gap-2 sm:gap-2.5">
                        <div className="relative hidden md:block">
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-td-slate-mid dark:text-td-text-soft"
                            >
                                <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
                                    <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
                                    <path d="M13.8 13.8L17.5 17.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                </svg>
                            </span>
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => onSearchChange(e.target.value)}
                                placeholder={
                                    lang === 'id'
                                        ? 'Cari data...'
                                        : 'Search records...'
                                }
                                aria-label={
                                    lang === 'id'
                                        ? 'Cari di dashboard'
                                        : 'Search dashboard'
                                }
                                className="h-10 w-52 rounded-xl border border-[#DCE4F0] bg-[#F4F7FB] pr-3 pl-9 text-xs font-medium text-td-canvas placeholder:text-td-slate-mid focus:border-td-blue focus:bg-white lg:w-64 dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-blue-bright dark:focus:bg-td-canvas"
                            />
                        </div>

                        {/* Language Pill */}
                        <div
                            role="group"
                            aria-label="Bahasa"
                            className="inline-flex h-10 items-center rounded-full bg-[#F1F5FA] p-1 ring-1 ring-[#DCE4F0] dark:bg-td-canvas dark:ring-td-steel/60"
                        >
                            <button
                                type="button"
                                onClick={() => setLang('id')}
                                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                                    lang === 'id'
                                        ? 'bg-white text-td-canvas shadow-xs dark:bg-td-surface dark:text-td-ink'
                                        : 'text-td-steel dark:text-td-text'
                                }`}
                            >
                                ID
                            </button>
                            <button
                                type="button"
                                onClick={() => setLang('en')}
                                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                                    lang === 'en'
                                        ? 'bg-white text-td-canvas shadow-xs dark:bg-td-surface dark:text-td-ink'
                                        : 'text-td-steel dark:text-td-text'
                                }`}
                            >
                                EN
                            </button>
                        </div>

                        {/* Liquid Theme Toggle */}
                        <button
                            type="button"
                            onClick={handleThemeClick}
                            aria-label={
                                theme === 'dark'
                                    ? 'Aktifkan mode terang'
                                    : 'Aktifkan mode gelap'
                            }
                            className="relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#F1F5FA] text-td-canvas ring-1 ring-[#DCE4F0] transition-colors hover:text-td-blue dark:bg-td-canvas dark:text-td-ink dark:ring-td-steel/60 dark:hover:text-td-blue-bright"
                        >
                            {rippleKey > 0 && (
                                <span
                                    key={rippleKey}
                                    aria-hidden="true"
                                    className="animate-theme-ripple pointer-events-none absolute top-1/2 left-1/2 h-9 w-9 rounded-full border border-td-blue-bright/60 bg-td-blue-bright/20"
                                />
                            )}
                            <ThemeIcon theme={theme} />
                        </button>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-none flex-1 p-4 sm:p-6 lg:px-8 lg:py-7">
                    {children({ lang })}
                </main>
            </div>
        </div>
    );
}
