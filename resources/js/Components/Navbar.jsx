import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { formatRupiah, parsePriceValue, useCart } from '../hooks/useCart';

function ThemeIcon({ theme }) {
    if (theme === 'dark') {
        return (
            <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:rotate-45"
            >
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
        <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-rotate-12"
        >
            <path
                d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.8 6.8 0 0 0 11 11Z"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function CartIcon() {
    return (
        <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M3.5 4.5h2.2l2.1 9.8a1.5 1.5 0 0 0 1.47 1.18h8.18a1.5 1.5 0 0 0 1.46-1.15l1.39-5.83H6.8"
                stroke="currentColor"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="10" cy="19.5" r="1.4" fill="currentColor" />
            <circle cx="17.5" cy="19.5" r="1.4" fill="currentColor" />
        </svg>
    );
}

function GlobeIcon({ className = '' }) {
    return (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={className}
        >
            <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.8" />
            <ellipse cx="12" cy="12" rx="4.5" ry="9.5" stroke="currentColor" strokeWidth="1.6" />
            <path d="M3 12H21M4.5 7.5H19.5M4.5 16.5H19.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
    );
}

function LanguagePill({ lang, setLang, isSolid }) {
    return (
        <div
            role="group"
            aria-label={lang === 'id' ? 'Pilih bahasa' : 'Select language'}
            className={`group inline-flex h-10 items-center gap-1.5 rounded-full p-1 transition-colors duration-200 ${
                isSolid
                    ? 'bg-[#F1F5FA] ring-1 ring-[#DCE4F0] dark:bg-td-recessed dark:ring-td-steel/60'
                    : 'bg-white/10 ring-1 ring-white/20 backdrop-blur-md hover:bg-white/15'
            }`}
        >
            <GlobeIcon
                className={`ml-2 shrink-0 transition-transform duration-300 group-hover:rotate-12 ${
                    isSolid
                        ? 'text-td-steel dark:text-td-text'
                        : 'text-white/85'
                }`}
            />
            <div className="relative grid grid-cols-2 items-center">
                <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-full shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isSolid ? 'bg-white dark:bg-td-surface' : 'bg-white'
                    } ${lang === 'en' ? 'translate-x-full' : 'translate-x-0'}`}
                />
                <button
                    type="button"
                    onClick={() => setLang('id')}
                    aria-pressed={lang === 'id'}
                    className={`relative z-10 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide transition-colors duration-200 ${
                        lang === 'id'
                            ? isSolid
                                ? 'text-td-canvas dark:text-td-ink'
                                : 'text-td-canvas'
                            : isSolid
                              ? 'text-td-steel hover:text-td-canvas dark:text-td-text dark:hover:text-td-ink'
                              : 'text-white/85 hover:text-white'
                    }`}
                >
                    ID
                </button>
                <button
                    type="button"
                    onClick={() => setLang('en')}
                    aria-pressed={lang === 'en'}
                    className={`relative z-10 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide transition-colors duration-200 ${
                        lang === 'en'
                            ? isSolid
                                ? 'text-td-canvas dark:text-td-ink'
                                : 'text-td-canvas'
                            : isSolid
                              ? 'text-td-steel hover:text-td-canvas dark:text-td-text dark:hover:text-td-ink'
                              : 'text-white/85 hover:text-white'
                    }`}
                >
                    EN
                </button>
            </div>
        </div>
    );
}

export default function Navbar({
    tierFilter,
    onSelectTier,
    user,
    theme,
    onToggleTheme,
    lang,
    setLang,
    scrollThreshold = 32,
    alwaysSolid = false,
}) {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [cartPulse, setCartPulse] = useState(false);
    const [cartNotice, setCartNotice] = useState(null);
    const [checkoutNotice, setCheckoutNotice] = useState(false);
    const [rippleKey, setRippleKey] = useState(0);
    const userMenuRef = useRef(null);
    const mobileMenuRef = useRef(null);
    const cartNoticeTimerRef = useRef(null);
    const {
        items: cartItems,
        count: cartCount,
        totalAmount: cartTotal,
        addToCart,
        removeFromCart,
        clearCart,
    } = useCart();

    const showCartRemovedNotice = (text, undoItems = []) => {
        if (cartNoticeTimerRef.current) {
            clearTimeout(cartNoticeTimerRef.current);
        }
        setCartNotice({ text, undoItems });
        cartNoticeTimerRef.current = setTimeout(() => {
            setCartNotice(null);
            cartNoticeTimerRef.current = null;
        }, 4000);
    };

    const handleRemoveCartItem = (item) => {
        removeFromCart(item.id);
        showCartRemovedNotice(
            lang === 'id'
                ? `"${item.title}" dihapus dari keranjang.`
                : `"${item.title}" removed from cart.`,
            [item],
        );
    };

    const handleClearCartItems = () => {
        const snapshot = [...cartItems];
        clearCart();
        showCartRemovedNotice(
            lang === 'id'
                ? 'Semua aset dihapus dari keranjang.'
                : 'All items removed from cart.',
            snapshot,
        );
    };

    const handleUndoRemove = () => {
        if (!cartNotice?.undoItems?.length) {
            return;
        }
        cartNotice.undoItems.forEach((entry) => addToCart(entry));
        setCartNotice(null);
        if (cartNoticeTimerRef.current) {
            clearTimeout(cartNoticeTimerRef.current);
            cartNoticeTimerRef.current = null;
        }
    };

    useEffect(() => {
        let rafId = null;

        const checkScroll = () => {
            rafId = null;
            setScrolled(window.scrollY > scrollThreshold);
        };

        const handleScroll = () => {
            if (rafId === null) {
                rafId = window.requestAnimationFrame(checkScroll);
            }
        };

        checkScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, [scrollThreshold]);

    useEffect(() => {
        if (!menuOpen && !userMenuOpen && !cartOpen) {
            return;
        }
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMenuOpen(false);
                setUserMenuOpen(false);
                setCartOpen(false);
            }
        };
        const handleClickOutside = (event) => {
            if (
                userMenuRef.current &&
                !userMenuRef.current.contains(event.target)
            ) {
                setUserMenuOpen(false);
            }
            if (
                mobileMenuRef.current &&
                !mobileMenuRef.current.contains(event.target)
            ) {
                setMenuOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [menuOpen, userMenuOpen, cartOpen]);

    useEffect(() => {
        if (!cartOpen) {
            return;
        }
        const prevBodyOverflow = document.body.style.overflow;
        const prevHtmlOverflow = document.documentElement.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prevBodyOverflow;
            document.documentElement.style.overflow = prevHtmlOverflow;
        };
    }, [cartOpen]);

    useEffect(() => {
        let timer = null;
        const handleLanded = () => {
            setCartPulse(true);
            if (timer) {
                clearTimeout(timer);
            }
            timer = setTimeout(() => setCartPulse(false), 1100);
        };
        window.addEventListener('td-cart-landed', handleLanded);
        return () => {
            window.removeEventListener('td-cart-landed', handleLanded);
            if (timer) {
                clearTimeout(timer);
            }
        };
    }, []);

    const handleThemeClick = (event) => {
        setRippleKey((k) => k + 1);
        onToggleTheme(event);
    };

    const handleLogout = () => {
        setMenuOpen(false);
        setUserMenuOpen(false);
        router.post('/logout');
    };

    const isAdmin = user?.role === 'superadmin' || user?.role === 'admin';
    const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';
    const isSolid = alwaysSolid || scrolled;

    return (
        <>
        <header
            className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-out ${
                isSolid
                    ? 'border-b border-[#DCE4F0]/90 bg-white/95 shadow-xs backdrop-blur-md dark:border-td-surface dark:bg-td-canvas/95'
                    : 'border-b border-transparent bg-transparent'
            }`}
        >
            <div
                className={`mx-auto flex max-w-[1480px] items-center justify-between gap-2 px-4 transition-all duration-300 ease-out sm:gap-4 sm:px-6 lg:px-8 ${
                    isSolid ? 'h-16 sm:h-[72px]' : 'h-[68px] sm:h-20'
                }`}
            >
                {/* Brand Mark */}
                <Link
                    href="/"
                    onClick={() => setMenuOpen(false)}
                    className={`group inline-flex min-h-10 min-w-0 items-center gap-2 rounded-lg pr-1 transition-colors duration-200 sm:min-h-11 sm:gap-2.5 sm:pr-2 ${
                        isSolid
                            ? 'text-td-canvas hover:text-td-blue dark:text-td-ink dark:hover:text-td-blue-bright'
                            : 'text-white'
                    }`}
                >
                    <svg
                        width="28"
                        height="28"
                        viewBox="0 0 28 28"
                        fill="none"
                        aria-hidden="true"
                        className="h-6 w-6 shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 sm:h-7 sm:w-7"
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
                    <span className="truncate font-display text-base font-bold tracking-tight sm:text-lg">
                        ThreeDimensions
                    </span>
                </Link>

                {/* Desktop Right Cluster: Language Pill + Theme Toggle + Account */}
                <div className="hidden items-center gap-2.5 lg:flex">
                    <LanguagePill lang={lang} setLang={setLang} isSolid={isSolid} />

                    <button
                        type="button"
                        onClick={handleThemeClick}
                        aria-label={
                            theme === 'dark'
                                ? lang === 'id'
                                    ? 'Aktifkan mode terang'
                                    : 'Switch to light mode'
                                : lang === 'id'
                                  ? 'Aktifkan mode gelap'
                                  : 'Switch to dark mode'
                        }
                        title={
                            theme === 'dark'
                                ? lang === 'id'
                                    ? 'Mode Terang'
                                    : 'Light Mode'
                                : lang === 'id'
                                  ? 'Mode Gelap'
                                  : 'Dark Mode'
                        }
                        className={`group relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 active:scale-95 ${
                            isSolid
                                ? 'bg-[#F1F5FA] text-td-steel ring-1 ring-[#DCE4F0] hover:text-td-canvas dark:bg-td-recessed dark:text-td-text dark:ring-td-steel/60 dark:hover:text-td-ink'
                                : 'bg-white/10 text-white/90 ring-1 ring-white/20 backdrop-blur-md hover:bg-white/20 hover:text-white'
                        }`}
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

                    {user && (
                        <button
                            type="button"
                            data-navbar-cart-target="true"
                            onClick={() => {
                                setUserMenuOpen(false);
                                setCartOpen(true);
                            }}
                            aria-label={
                                lang === 'id'
                                    ? `Keranjang (${cartCount})`
                                    : `Cart (${cartCount})`
                            }
                            title={lang === 'id' ? 'Keranjang' : 'Cart'}
                            className={`relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all duration-300 active:scale-95 ${
                                cartPulse ? 'scale-115 ring-2 ring-emerald-400' : ''
                            } ${
                                isSolid
                                    ? 'bg-[#F1F5FA] text-td-steel ring-1 ring-[#DCE4F0] hover:text-td-canvas dark:bg-td-recessed dark:text-td-text dark:ring-td-steel/60 dark:hover:text-td-ink'
                                    : 'bg-white/10 text-white/90 ring-1 ring-white/20 backdrop-blur-md hover:bg-white/20 hover:text-white'
                            }`}
                        >
                            <CartIcon />
                            {cartPulse ? (
                                <span
                                    aria-hidden="true"
                                    className="animate-td-check-pop absolute -top-1 -right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs"
                                >
                                    <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
                                        <path
                                            d="M3.5 8.5L6.5 11.5L12.5 4.5"
                                            stroke="currentColor"
                                            strokeWidth="2.4"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="animate-td-check-draw"
                                        />
                                    </svg>
                                </span>
                            ) : (
                                cartCount > 0 && (
                                    <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-td-blue-bright px-1 text-[10px] font-bold text-td-canvas shadow-xs">
                                        {cartCount}
                                    </span>
                                )
                            )}
                        </button>
                    )}

                    {user ? (
                        <div ref={userMenuRef} className="relative">
                            <button
                                type="button"
                                onClick={() =>
                                    setUserMenuOpen((prev) => !prev)
                                }
                                aria-expanded={userMenuOpen}
                                aria-haspopup="menu"
                                className={`group inline-flex h-10 cursor-pointer items-center gap-2 rounded-full pr-3 pl-1.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                                    isSolid
                                        ? 'bg-[#F1F5FA] text-td-canvas ring-1 ring-[#DCE4F0] hover:bg-[#E7EEF7] dark:bg-td-recessed dark:text-td-ink dark:ring-td-steel/60 dark:hover:bg-td-surface'
                                        : 'bg-white/10 text-white ring-1 ring-white/25 backdrop-blur-md hover:bg-white/20'
                                }`}
                            >
                                <span className="relative inline-flex h-7 w-7 items-center justify-center rounded-xl bg-td-blue-bright text-xs font-bold text-td-canvas shadow-2xs transition-transform duration-200 group-hover:scale-105">
                                    {userInitial}
                                    {isAdmin && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400 dark:border-td-recessed"
                                        />
                                    )}
                                </span>
                                <span className="max-w-[110px] truncate text-[13px]">
                                    {user.name}
                                </span>
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    aria-hidden="true"
                                    className={`transition-transform duration-200 ${
                                        userMenuOpen ? 'rotate-180' : ''
                                    }`}
                                >
                                    <path
                                        d="M4 6l4 4 4-4"
                                        stroke="currentColor"
                                        strokeWidth="1.75"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </button>

                            <div
                                role="menu"
                                aria-hidden={!userMenuOpen}
                                className={`absolute right-0 mt-2.5 w-[276px] origin-top-right overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white p-2 text-td-canvas shadow-[0_22px_54px_-14px_rgba(24,28,36,0.28)] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-td-steel/60 dark:bg-td-recessed dark:text-td-ink dark:shadow-[0_26px_60px_-14px_rgba(0,0,0,0.65)] ${
                                    userMenuOpen
                                        ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                                        : 'pointer-events-none -translate-y-2 scale-95 opacity-0'
                                }`}
                            >
                                {/* Signature 3D Studio Profile Card */}
                                <div className="relative overflow-hidden rounded-xl border border-[#E5EDF7] bg-[#F6F9FD] p-3 dark:border-td-surface dark:bg-td-canvas/80">
                                    <svg
                                        aria-hidden="true"
                                        viewBox="0 0 80 80"
                                        fill="none"
                                        className="pointer-events-none absolute -top-3 -right-3 h-20 w-20 text-td-blue/10 dark:text-td-blue-bright/10"
                                    >
                                        <polygon
                                            points="40,6 70,23 70,57 40,74 10,57 10,23"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                        />
                                        <path
                                            d="M10 23L40 40L70 23M40 40V74"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                        />
                                    </svg>

                                    <div className="relative flex items-center gap-2.5">
                                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-td-blue-bright font-display text-sm font-bold text-td-canvas shadow-xs">
                                            {userInitial}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5">
                                                <p className="truncate text-xs font-bold text-td-canvas dark:text-td-ink">
                                                    {user.name}
                                                </p>
                                                <span
                                                    className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-bold tracking-wide uppercase ${
                                                        isAdmin
                                                            ? 'bg-td-blue/15 text-td-blue dark:bg-td-blue-bright/20 dark:text-td-blue-bright'
                                                            : 'bg-[#E5EDF7] text-td-steel dark:bg-td-surface dark:text-td-text-soft'
                                                    }`}
                                                >
                                                    {isAdmin
                                                        ? 'Admin'
                                                        : 'Member'}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 truncate text-[11px] text-td-steel dark:text-td-text-soft">
                                                {user.email}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Quick 2-Tile Bar */}
                                    <div className="relative mt-2.5 grid grid-cols-2 gap-1.5">
                                        <button
                                            type="button"
                                            tabIndex={userMenuOpen ? 0 : -1}
                                            onClick={() => {
                                                setUserMenuOpen(false);
                                                setCartOpen(true);
                                            }}
                                            className="flex cursor-pointer items-center justify-between rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1.5 text-left transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:hover:border-td-blue-bright"
                                        >
                                            <span className="text-[10px] font-semibold text-td-steel dark:text-td-text-soft">
                                                {lang === 'id'
                                                    ? 'Keranjang'
                                                    : 'Cart'}
                                            </span>
                                            <span className="rounded bg-[#EEF5FC] px-1.5 py-0.5 text-[10px] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                                {cartCount}
                                            </span>
                                        </button>

                                        <Link
                                            href={
                                                isAdmin
                                                    ? '/superadmin#models'
                                                    : '/'
                                            }
                                            tabIndex={userMenuOpen ? 0 : -1}
                                            onClick={() =>
                                                setUserMenuOpen(false)
                                            }
                                            className="flex items-center justify-between rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1.5 text-left transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:hover:border-td-blue-bright"
                                        >
                                            <span className="text-[10px] font-semibold text-td-steel dark:text-td-text-soft">
                                                {isAdmin
                                                    ? 'Studio 3D'
                                                    : lang === 'id'
                                                      ? 'Katalog'
                                                      : 'Catalog'}
                                            </span>
                                            <span
                                                aria-hidden="true"
                                                className="text-[11px] font-bold text-td-blue dark:text-td-blue-bright"
                                            >
                                                &rarr;
                                            </span>
                                        </Link>
                                    </div>
                                </div>

                                <div className="mt-1.5 space-y-0.5">
                                    {isAdmin && (
                                        <>
                                            <Link
                                                href="/superadmin"
                                                role="menuitem"
                                                tabIndex={userMenuOpen ? 0 : -1}
                                                onClick={() =>
                                                    setUserMenuOpen(false)
                                                }
                                                className="flex min-h-9 items-center gap-2.5 rounded-xl px-2.5 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#EEF5FC] hover:text-td-blue dark:text-td-ink dark:hover:bg-td-surface dark:hover:text-td-blue-bright"
                                            >
                                                <svg
                                                    width="15"
                                                    height="15"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    aria-hidden="true"
                                                    className="shrink-0 text-td-blue dark:text-td-blue-bright"
                                                >
                                                    <rect
                                                        x="3"
                                                        y="3"
                                                        width="8"
                                                        height="8"
                                                        rx="2"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                    />
                                                    <rect
                                                        x="13"
                                                        y="3"
                                                        width="8"
                                                        height="5"
                                                        rx="2"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                    />
                                                    <rect
                                                        x="13"
                                                        y="10"
                                                        width="8"
                                                        height="11"
                                                        rx="2"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                    />
                                                    <rect
                                                        x="3"
                                                        y="13"
                                                        width="8"
                                                        height="8"
                                                        rx="2"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                    />
                                                </svg>
                                                <span>
                                                    Dashboard Superadmin
                                                </span>
                                            </Link>

                                            <Link
                                                href="/superadmin/models/create"
                                                role="menuitem"
                                                tabIndex={userMenuOpen ? 0 : -1}
                                                onClick={() =>
                                                    setUserMenuOpen(false)
                                                }
                                                className="flex min-h-9 items-center gap-2.5 rounded-xl px-2.5 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#EEF5FC] hover:text-td-blue dark:text-td-ink dark:hover:bg-td-surface dark:hover:text-td-blue-bright"
                                            >
                                                <svg
                                                    width="15"
                                                    height="15"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    aria-hidden="true"
                                                    className="shrink-0 text-td-blue dark:text-td-blue-bright"
                                                >
                                                    <polygon
                                                        points="12,3 20.5,7.8 20.5,16.2 12,21 3.5,16.2 3.5,7.8"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                        strokeLinejoin="round"
                                                    />
                                                    <path
                                                        d="M12 8.5v7M8.5 12h7"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                        strokeLinecap="round"
                                                    />
                                                </svg>
                                                <span>
                                                    {lang === 'id'
                                                        ? 'Unggah Aset 3D'
                                                        : 'Upload 3D Asset'}
                                                </span>
                                            </Link>
                                        </>
                                    )}

                                    <Link
                                        href="/pesanan"
                                        role="menuitem"
                                        tabIndex={userMenuOpen ? 0 : -1}
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex min-h-9 items-center gap-2.5 rounded-xl px-2.5 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#F4F7FB] dark:text-td-ink dark:hover:bg-td-surface"
                                    >
                                        <svg
                                            width="15"
                                            height="15"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            aria-hidden="true"
                                            className="shrink-0 text-td-steel dark:text-td-text-soft"
                                        >
                                            <path
                                                d="M21 8.5 12 3.5 3 8.5m18 0-9 5m9-5v7l-9 5m0-7-9-5m9 5v7m-9-12v7l9 5"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                        <span>
                                            {lang === 'id'
                                                ? 'Aset Saya & Riwayat'
                                                : 'My Assets & Orders'}
                                        </span>
                                    </Link>

                                    <Link
                                        href="/profil"
                                        role="menuitem"
                                        tabIndex={userMenuOpen ? 0 : -1}
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex min-h-9 items-center gap-2.5 rounded-xl px-2.5 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#F4F7FB] dark:text-td-ink dark:hover:bg-td-surface"
                                    >
                                        <svg
                                            width="15"
                                            height="15"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            aria-hidden="true"
                                            className="shrink-0 text-td-steel dark:text-td-text-soft"
                                        >
                                            <circle
                                                cx="12"
                                                cy="8"
                                                r="4"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                            />
                                            <path
                                                d="M5 20a7 7 0 0 1 14 0"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        <span>
                                            {lang === 'id'
                                                ? 'Pengaturan Profil'
                                                : 'Profile Settings'}
                                        </span>
                                    </Link>

                                    <Link
                                        href="/cart"
                                        role="menuitem"
                                        tabIndex={userMenuOpen ? 0 : -1}
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex min-h-9 items-center justify-between gap-2.5 rounded-xl px-2.5 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#F4F7FB] dark:text-td-ink dark:hover:bg-td-surface"
                                    >
                                        <span className="flex items-center gap-2.5">
                                            <CartIcon />
                                            <span>
                                                {lang === 'id'
                                                    ? 'Halaman Keranjang'
                                                    : 'Shopping Cart'}
                                            </span>
                                        </span>
                                        {cartCount > 0 && (
                                            <span className="rounded-full bg-td-blue-bright/20 px-2 py-0.5 text-[10px] font-bold text-td-blue dark:text-td-blue-bright">
                                                {cartCount}
                                            </span>
                                        )}
                                    </Link>

                                    <div className="my-1 h-px bg-[#EDF2F8] dark:bg-td-surface" />

                                    <button
                                        type="button"
                                        role="menuitem"
                                        tabIndex={userMenuOpen ? 0 : -1}
                                        onClick={handleLogout}
                                        className="flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] dark:text-[#FCA5A5] dark:hover:bg-[#2A171B]"
                                    >
                                        <svg
                                            width="15"
                                            height="15"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            aria-hidden="true"
                                        >
                                            <path
                                                d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                        <span>
                                            {lang === 'id'
                                                ? 'Keluar'
                                                : 'Sign Out'}
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <Link
                            href="/login?fresh=1"
                            className={`inline-flex min-h-10 items-center rounded-full px-5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] ${
                                isSolid
                                    ? 'bg-td-blue-bright text-td-canvas shadow-xs hover:bg-[#5BA3E0]'
                                    : 'bg-white text-td-canvas shadow-xs hover:bg-[#EEF5FC]'
                            }`}
                        >
                            {lang === 'id' ? 'Masuk' : 'Sign In'}
                        </Link>
                    )}
                </div>

                {/* Mobile Controls + Anchored Popup Originating from Menu Button */}
                <div
                    ref={mobileMenuRef}
                    className="relative flex shrink-0 items-center gap-1.5 lg:hidden"
                >
                    {user && (
                        <button
                            type="button"
                            data-navbar-cart-target="true"
                            onClick={() => {
                                setMenuOpen(false);
                                setCartOpen(true);
                            }}
                            aria-label={
                                lang === 'id'
                                    ? `Keranjang (${cartCount})`
                                    : `Cart (${cartCount})`
                            }
                            className={`relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all duration-300 ${
                                cartPulse ? 'scale-115 ring-2 ring-emerald-400' : ''
                            } ${
                                isSolid
                                    ? 'bg-[#F1F5FA] text-td-canvas ring-1 ring-[#DCE4F0] dark:bg-td-recessed dark:text-td-ink dark:ring-td-steel/60'
                                    : 'bg-white/12 text-white ring-1 ring-white/20 backdrop-blur-md hover:bg-white/20'
                            }`}
                        >
                            <CartIcon />
                            {cartPulse ? (
                                <span
                                    aria-hidden="true"
                                    className="animate-td-check-pop absolute -top-0.5 -right-0.5 inline-flex h-4.5 w-4.5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs"
                                >
                                    <svg width="9" height="9" viewBox="0 0 16 16" fill="none">
                                        <path
                                            d="M3.5 8.5L6.5 11.5L12.5 4.5"
                                            stroke="currentColor"
                                            strokeWidth="2.4"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="animate-td-check-draw"
                                        />
                                    </svg>
                                </span>
                            ) : (
                                cartCount > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-td-blue-bright px-1 text-[10px] font-bold text-td-canvas shadow-xs">
                                        {cartCount}
                                    </span>
                                )
                            )}
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-nav-popup"
                        aria-label={
                            menuOpen
                                ? lang === 'id'
                                    ? 'Tutup menu'
                                    : 'Close menu'
                                : lang === 'id'
                                  ? 'Buka menu'
                                  : 'Open menu'
                        }
                        className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all duration-200 active:scale-95 ${
                            isSolid
                                ? 'bg-[#F1F5FA] text-td-canvas ring-1 ring-[#DCE4F0] dark:bg-td-surface dark:text-td-ink dark:ring-td-steel/60'
                                : 'bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md hover:bg-white/25'
                        }`}
                    >
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 18 18"
                            fill="none"
                            aria-hidden="true"
                            className={`transition-transform duration-200 ${
                                menuOpen ? 'rotate-90' : 'rotate-0'
                            }`}
                        >
                            {menuOpen ? (
                                <path
                                    d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                />
                            ) : (
                                <path
                                    d="M2.5 5.5H15.5M2.5 12.5H15.5"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                />
                            )}
                        </svg>
                    </button>

                    {/* Clean Mobile Dropdown Menu */}
                    <div
                        id="mobile-nav-popup"
                        aria-hidden={!menuOpen}
                        className={`absolute top-full right-0 z-50 mt-2.5 w-[280px] max-w-[calc(100vw-1.5rem)] origin-top-right overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white p-2.5 text-td-canvas shadow-[0_24px_56px_-14px_rgba(24,28,36,0.28)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] dark:border-td-steel/50 dark:bg-td-recessed dark:text-td-ink dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.7)] ${
                            menuOpen
                                ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                                : 'pointer-events-none -translate-y-1.5 scale-[0.95] opacity-0'
                        }`}
                    >
                        {/* User Profile Card (when signed in) */}
                        {user && (
                            <div className="mb-2 flex items-center gap-2.5 rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] px-3 py-2.5 dark:border-td-surface dark:bg-td-canvas/70">
                                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-td-canvas text-xs font-bold text-white dark:bg-td-ink dark:text-td-canvas">
                                    {userInitial}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                        <p className="truncate text-xs font-bold text-td-canvas dark:text-td-ink">
                                            {user.name}
                                        </p>
                                        {isAdmin && (
                                            <span className="shrink-0 rounded-md bg-td-blue-bright/15 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-td-blue uppercase dark:text-td-blue-bright">
                                                Admin
                                            </span>
                                        )}
                                    </div>
                                    <p className="truncate text-[11px] text-td-steel dark:text-td-text-soft">
                                        {user.email}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Quick Tier Switcher */}
                        <div className="mb-2 grid grid-cols-3 gap-1 rounded-xl bg-[#F4F7FB] p-1 dark:bg-td-canvas/80">
                            {[
                                {
                                    id: 'all',
                                    label: lang === 'id' ? 'Semua' : 'All',
                                },
                                {
                                    id: 'free',
                                    label: lang === 'id' ? 'Gratis' : 'Free',
                                },
                                { id: 'premium', label: 'Premium' },
                            ].map((item) => {
                                const active = tierFilter === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        tabIndex={menuOpen ? 0 : -1}
                                        onClick={() => {
                                            onSelectTier?.(item.id);
                                            setMenuOpen(false);
                                        }}
                                        className={`h-8 cursor-pointer rounded-lg text-[11px] font-semibold transition-colors ${
                                            active
                                                ? 'bg-white text-td-canvas shadow-2xs dark:bg-td-surface dark:text-td-ink'
                                                : 'text-td-steel hover:text-td-canvas dark:text-td-text-soft dark:hover:text-td-ink'
                                        }`}
                                    >
                                        {item.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Navigation Actions */}
                        {user && (
                            <div className="space-y-0.5">
                                <Link
                                    href="/pesanan"
                                    tabIndex={menuOpen ? 0 : -1}
                                    onClick={() => setMenuOpen(false)}
                                    className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#F4F7FB] dark:text-td-ink dark:hover:bg-td-surface"
                                >
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                        className="text-td-steel dark:text-td-text-soft"
                                    >
                                        <path
                                            d="M21 8.5 12 3.5 3 8.5m18 0-9 5m9-5v7l-9 5m0-7-9-5m9 5v7m-9-12v7l9 5"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                    <span>
                                        {lang === 'id'
                                            ? 'Aset Saya & Riwayat'
                                            : 'My Assets & Orders'}
                                    </span>
                                </Link>

                                <Link
                                    href="/profil"
                                    tabIndex={menuOpen ? 0 : -1}
                                    onClick={() => setMenuOpen(false)}
                                    className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#F4F7FB] dark:text-td-ink dark:hover:bg-td-surface"
                                >
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                        className="text-td-steel dark:text-td-text-soft"
                                    >
                                        <circle
                                            cx="12"
                                            cy="8"
                                            r="4"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                        />
                                        <path
                                            d="M5 20a7 7 0 0 1 14 0"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <span>
                                        {lang === 'id'
                                            ? 'Pengaturan Profil'
                                            : 'Profile Settings'}
                                    </span>
                                </Link>

                                <button
                                    type="button"
                                    tabIndex={menuOpen ? 0 : -1}
                                    onClick={() => {
                                        setMenuOpen(false);
                                        setUserMenuOpen(false);
                                        setCartOpen(true);
                                    }}
                                    className="flex h-10 w-full cursor-pointer items-center justify-between rounded-xl px-3 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#F4F7FB] dark:text-td-ink dark:hover:bg-td-surface"
                                >
                                    <span className="flex items-center gap-2.5">
                                        <span className="text-td-steel dark:text-td-text-soft">
                                            <CartIcon />
                                        </span>
                                        <span>
                                            {lang === 'id'
                                                ? 'Keranjang Belanja'
                                                : 'Shopping Cart'}
                                        </span>
                                    </span>
                                    {cartCount > 0 && (
                                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-td-blue-bright px-1.5 text-[10px] font-bold text-td-canvas">
                                            {cartCount}
                                        </span>
                                    )}
                                </button>

                                {isAdmin && (
                                    <>
                                        <Link
                                            href="/superadmin"
                                            tabIndex={menuOpen ? 0 : -1}
                                            onClick={() => setMenuOpen(false)}
                                            className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold text-td-blue transition-colors hover:bg-[#EEF5FC] dark:text-td-blue-bright dark:hover:bg-td-surface"
                                        >
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                aria-hidden="true"
                                            >
                                                <rect x="3" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.8" />
                                                <rect x="13" y="3" width="8" height="5" rx="2" stroke="currentColor" strokeWidth="1.8" />
                                                <rect x="13" y="10" width="8" height="11" rx="2" stroke="currentColor" strokeWidth="1.8" />
                                                <rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.8" />
                                            </svg>
                                            <span>Dashboard Superadmin</span>
                                        </Link>
                                        <Link
                                            href="/superadmin/models/create"
                                            tabIndex={menuOpen ? 0 : -1}
                                            onClick={() => setMenuOpen(false)}
                                            className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#F4F7FB] dark:text-td-ink dark:hover:bg-td-surface"
                                        >
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                aria-hidden="true"
                                                className="text-td-steel dark:text-td-text-soft"
                                            >
                                                <path
                                                    d="M12 16V4m0 0-4 4m4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                            <span>
                                                {lang === 'id'
                                                    ? 'Unggah Aset 3D'
                                                    : 'Upload 3D Asset'}
                                            </span>
                                        </Link>
                                    </>
                                )}
                            </div>
                        )}

                        {/* Preferences Box: Theme + Language */}
                        <div className="mt-2 rounded-xl border border-[#EDF2F8] bg-[#F8FAFD] p-1.5 dark:border-td-surface dark:bg-td-canvas/60">
                            <div className="flex h-9 items-center justify-between px-2">
                                <span className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                    {lang === 'id' ? 'Tema' : 'Theme'}
                                </span>
                                <button
                                    type="button"
                                    tabIndex={menuOpen ? 0 : -1}
                                    onClick={handleThemeClick}
                                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-2.5 text-[11px] font-semibold text-td-canvas transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-ink"
                                >
                                    <ThemeIcon theme={theme} />
                                    <span>
                                        {theme === 'dark'
                                            ? lang === 'id'
                                                ? 'Gelap'
                                                : 'Dark'
                                            : lang === 'id'
                                              ? 'Terang'
                                              : 'Light'}
                                    </span>
                                </button>
                            </div>

                            <div className="flex h-9 items-center justify-between px-2">
                                <span className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                    {lang === 'id' ? 'Bahasa' : 'Language'}
                                </span>
                                <div
                                    role="group"
                                    aria-label="Bahasa"
                                    className="inline-flex items-center rounded-lg border border-[#DCE4F0] bg-white p-0.5 dark:border-td-surface dark:bg-td-recessed"
                                >
                                    {['id', 'en'].map((code) => (
                                        <button
                                            key={code}
                                            type="button"
                                            tabIndex={menuOpen ? 0 : -1}
                                            onClick={() => setLang(code)}
                                            className={`cursor-pointer rounded-md px-2.5 py-0.5 text-[11px] font-bold uppercase transition-colors ${
                                                lang === code
                                                    ? 'bg-td-canvas text-white dark:bg-td-ink dark:text-td-canvas'
                                                    : 'text-td-steel dark:text-td-text-soft'
                                            }`}
                                        >
                                            {code}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Footer Auth Action */}
                        <div className="mt-2 border-t border-[#EDF2F8] pt-2 dark:border-td-surface">
                            {user ? (
                                <button
                                    type="button"
                                    tabIndex={menuOpen ? 0 : -1}
                                    onClick={handleLogout}
                                    className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] dark:border-[#7F1D1D]/60 dark:bg-[#2A171B] dark:text-[#FCA5A5] dark:hover:bg-[#3A1E24]"
                                >
                                    <svg
                                        width="15"
                                        height="15"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"
                                            stroke="currentColor"
                                            strokeWidth="1.9"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                    <span>
                                        {lang === 'id' ? 'Keluar Akun' : 'Sign Out'}
                                    </span>
                                </button>
                            ) : (
                                <div className="grid grid-cols-2 gap-2">
                                    <Link
                                        href="/login?fresh=1"
                                        tabIndex={menuOpen ? 0 : -1}
                                        onClick={() => setMenuOpen(false)}
                                        className="flex h-10 items-center justify-center rounded-xl bg-td-blue-bright text-xs font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                                    >
                                        {lang === 'id' ? 'Masuk' : 'Sign In'}
                                    </Link>
                                    <Link
                                        href="/register"
                                        tabIndex={menuOpen ? 0 : -1}
                                        onClick={() => setMenuOpen(false)}
                                        className="flex h-10 items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                                    >
                                        {lang === 'id' ? 'Daftar' : 'Register'}
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </header>

            {/* Cart Drawer (outside <header> so backdrop-blur never clips fixed height) */}
            {user && cartOpen && (
                <div
                    className="fixed inset-0 z-[60] flex justify-end bg-td-canvas/45 backdrop-blur-[1px]"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setCartOpen(false);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="navbar-cart-title"
                        className="flex h-full w-full max-w-[540px] flex-col border-l border-[#DCE4F0] bg-white text-td-canvas shadow-2xl dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                    >
                        <div className="flex items-center justify-between border-b border-[#DCE4F0] px-5 py-4 sm:px-6 dark:border-td-surface">
                            <div className="flex items-center gap-3">
                                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5FC] text-td-blue dark:bg-td-surface dark:text-td-blue-bright">
                                    <CartIcon />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2
                                            id="navbar-cart-title"
                                            className="font-display text-base font-bold sm:text-lg"
                                        >
                                            {lang === 'id'
                                                ? 'Keranjang Belanja'
                                                : 'Shopping Cart'}
                                        </h2>
                                        <span className="rounded-full bg-[#EEF5FC] px-2.5 py-0.5 text-xs font-bold text-td-blue dark:bg-td-surface dark:text-td-blue-bright">
                                            {cartCount}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-td-steel dark:text-td-text-soft">
                                        {lang === 'id'
                                            ? 'Pilih aset untuk langsung checkout atau unduh.'
                                            : 'Ready for instant checkout or download.'}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCartOpen(false)}
                                aria-label={
                                    lang === 'id'
                                        ? 'Tutup keranjang'
                                        : 'Close cart'
                                }
                                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F4F7FB] text-td-steel hover:border-td-blue hover:text-td-canvas dark:border-td-steel/70 dark:bg-td-recessed dark:text-td-text dark:hover:border-td-blue-bright dark:hover:text-td-ink"
                            >
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 18 18"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M4 4L14 14M14 4L4 14"
                                        stroke="currentColor"
                                        strokeWidth="1.75"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
                            {cartNotice && (
                                <div
                                    role="status"
                                    className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-[#FDBA74]/70 bg-[#FFF7ED] px-3.5 py-2.5 text-xs text-[#9A3412] shadow-2xs dark:border-[#9A3412]/60 dark:bg-[#2A1B12] dark:text-[#FED7AA]"
                                >
                                    <div className="flex min-w-0 items-center gap-2">
                                        <svg
                                            width="15"
                                            height="15"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            aria-hidden="true"
                                            className="shrink-0"
                                        >
                                            <path
                                                d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                        <span className="truncate font-semibold">
                                            {cartNotice.text}
                                        </span>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        {cartNotice.undoItems?.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={handleUndoRemove}
                                                className="cursor-pointer rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#9A3412] ring-1 ring-[#FDBA74] transition-colors hover:bg-white dark:bg-td-canvas/70 dark:text-[#FED7AA] dark:ring-[#9A3412]"
                                            >
                                                {lang === 'id'
                                                    ? 'Urungkan'
                                                    : 'Undo'}
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => setCartNotice(null)}
                                            aria-label="Tutup pemberitahuan"
                                            className="cursor-pointer opacity-70 hover:opacity-100"
                                        >
                                            &times;
                                        </button>
                                    </div>
                                </div>
                            )}

                            {cartItems.length > 0 ? (
                                <ul className="space-y-3">
                                    {cartItems.map((item) => {
                                        const itemFormats = Array.isArray(
                                            item.formats_list,
                                        )
                                            ? item.formats_list
                                                  .map((f) =>
                                                      String(f)
                                                          .replace(/^\./, '')
                                                          .toUpperCase(),
                                                  )
                                                  .slice(0, 4)
                                            : item.formatExt
                                              ? [
                                                    String(item.formatExt)
                                                        .replace(/^\./, '')
                                                        .toUpperCase(),
                                                ]
                                              : [];
                                        const itemPriceVal =
                                            item.tier === 'free'
                                                ? 0
                                                : Number(
                                                      item.price_value ??
                                                          parsePriceValue(
                                                              item.price,
                                                          ),
                                                  ) || 0;
                                        const isItemFree =
                                            item.tier === 'free' ||
                                            itemPriceVal <= 0;

                                        return (
                                            <li
                                                key={item.id}
                                                className="flex flex-col gap-3 rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-3.5 transition-colors hover:border-td-blue/50 sm:flex-row sm:items-center dark:border-td-surface dark:bg-td-recessed dark:hover:border-td-blue-bright/50"
                                            >
                                                <Link
                                                    href={`/models/${item.id}`}
                                                    onClick={() =>
                                                        setCartOpen(false)
                                                    }
                                                    className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#EDF2F8] sm:h-18 sm:w-24 dark:border-td-surface dark:bg-td-canvas"
                                                >
                                                    {item.previewImage ? (
                                                        <img
                                                            src={
                                                                item.previewImage
                                                            }
                                                            alt={item.title}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-td-steel dark:text-td-text-soft">
                                                            3D
                                                        </div>
                                                    )}
                                                </Link>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="min-w-0">
                                                            {item.category && (
                                                                <span className="text-[10px] font-semibold tracking-wide text-td-blue uppercase dark:text-td-blue-bright">
                                                                    {
                                                                        item.category
                                                                    }
                                                                </span>
                                                            )}
                                                            <Link
                                                                href={`/models/${item.id}`}
                                                                onClick={() =>
                                                                    setCartOpen(
                                                                        false,
                                                                    )
                                                                }
                                                                className="block truncate text-sm font-bold text-td-canvas hover:text-td-blue dark:text-td-ink dark:hover:text-td-blue-bright"
                                                            >
                                                                {item.title}
                                                            </Link>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleRemoveCartItem(
                                                                    item,
                                                                )
                                                            }
                                                            aria-label={
                                                                lang === 'id'
                                                                    ? `Hapus ${item.title}`
                                                                    : `Remove ${item.title}`
                                                            }
                                                            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#DCE4F0] bg-white text-td-steel hover:border-[#DC2626] hover:text-[#DC2626] dark:border-td-steel/60 dark:bg-td-surface dark:text-td-text-soft dark:hover:border-[#FCA5A5] dark:hover:text-[#FCA5A5]"
                                                        >
                                                            <svg
                                                                width="13"
                                                                height="13"
                                                                viewBox="0 0 18 18"
                                                                fill="none"
                                                                aria-hidden="true"
                                                            >
                                                                <path
                                                                    d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"
                                                                    stroke="currentColor"
                                                                    strokeWidth="1.75"
                                                                    strokeLinecap="round"
                                                                />
                                                            </svg>
                                                        </button>
                                                    </div>

                                                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                                                        {itemFormats.map(
                                                            (fmt) => (
                                                                <span
                                                                    key={fmt}
                                                                    className="rounded border border-[#DCE4F0] bg-white px-1.5 py-0.5 text-[9px] font-bold text-td-steel dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft"
                                                                >
                                                                    {fmt}
                                                                </span>
                                                            ),
                                                        )}
                                                        {item.fileSize && (
                                                            <span className="ml-1 text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                                                                &middot;{' '}
                                                                {item.fileSize}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#E6EDF6] pt-2 dark:border-td-surface">
                                                        <span className="font-display text-sm font-bold text-td-canvas dark:text-td-ink">
                                                            {isItemFree
                                                                ? lang === 'id'
                                                                    ? 'Gratis'
                                                                    : 'Free'
                                                                : formatRupiah(
                                                                      itemPriceVal,
                                                                  )}
                                                        </span>
                                                        <Link
                                                            href={`/models/${encodeURIComponent(item.id)}/checkout`}
                                                            onClick={() =>
                                                                setCartOpen(
                                                                    false,
                                                                )
                                                            }
                                                            className="inline-flex h-7 items-center rounded-lg bg-td-blue-bright px-3 text-[11px] font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                                                        >
                                                            {isItemFree
                                                                ? lang === 'id'
                                                                    ? 'Unduh'
                                                                    : 'Download'
                                                                : lang === 'id'
                                                                  ? 'Checkout'
                                                                  : 'Checkout'}
                                                        </Link>
                                                    </div>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF5FC] text-td-blue dark:bg-td-surface dark:text-td-blue-bright">
                                        <CartIcon />
                                    </div>
                                    <p className="mt-4 font-display text-base font-bold">
                                        {lang === 'id'
                                            ? 'Keranjang masih kosong'
                                            : 'Your cart is empty'}
                                    </p>
                                    <p className="mt-1 max-w-xs text-xs leading-relaxed text-td-steel dark:text-td-text-soft">
                                        {lang === 'id'
                                            ? 'Tambahkan aset 3D dari katalog atau halaman detail untuk memproses checkout atau unduhan.'
                                            : 'Add 3D assets from the catalog or detail page to checkout or download.'}
                                    </p>
                                    <Link
                                        href="/"
                                        onClick={() => setCartOpen(false)}
                                        className="mt-5 inline-flex h-10 items-center rounded-xl bg-td-blue-bright px-5 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                                    >
                                        {lang === 'id'
                                            ? 'Jelajah Katalog 3D'
                                            : 'Browse 3D Catalog'}
                                    </Link>
                                </div>
                            )}
                        </div>

                        {cartItems.length > 0 && (
                            <div className="border-t border-[#DCE4F0] bg-[#FAFBFD] p-4 sm:p-5 dark:border-td-surface dark:bg-td-recessed">
                                <div className="space-y-1.5 text-xs">
                                    <div className="flex items-center justify-between text-td-steel dark:text-td-text-soft">
                                        <span>
                                            {lang === 'id'
                                                ? 'Jumlah Aset'
                                                : 'Total Assets'}
                                        </span>
                                        <span className="font-semibold text-td-canvas dark:text-td-ink">
                                            {cartCount}{' '}
                                            {lang === 'id' ? 'aset 3D' : 'items'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between pt-1 text-sm">
                                        <span className="font-semibold text-td-canvas dark:text-td-ink">
                                            {lang === 'id'
                                                ? 'Total Estimasi'
                                                : 'Estimated Total'}
                                        </span>
                                        <span className="font-display text-lg font-bold text-td-canvas dark:text-td-ink">
                                            {formatRupiah(cartTotal)}
                                        </span>
                                    </div>
                                </div>

                                {checkoutNotice && (
                                    <p className="mt-2.5 rounded-xl border border-td-blue/30 bg-[#EEF5FC] px-3 py-2 text-xs font-medium text-td-blue dark:border-td-blue-bright/30 dark:bg-td-blue/15 dark:text-td-blue-bright">
                                        {lang === 'id'
                                            ? 'Checkout berhasil diproses.'
                                            : 'Checkout processed.'}
                                    </p>
                                )}

                                <div className="mt-4 flex gap-2.5">
                                    <button
                                        type="button"
                                        onClick={handleClearCartItems}
                                        className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-[#C5D3E6] bg-white px-4 text-xs font-semibold text-td-canvas transition-colors hover:border-[#DC2626] hover:text-[#DC2626] dark:border-td-steel dark:bg-td-canvas dark:text-td-ink dark:hover:border-[#FCA5A5] dark:hover:text-[#FCA5A5]"
                                    >
                                        {lang === 'id' ? 'Kosongkan' : 'Clear'}
                                    </button>
                                    <Link
                                        href="/cart"
                                        onClick={() => setCartOpen(false)}
                                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-td-blue-bright px-4 text-sm font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                                    >
                                        <span>
                                            {lang === 'id'
                                                ? 'Buka Keranjang & Checkout'
                                                : 'Open Cart & Checkout'}
                                        </span>
                                        <span aria-hidden="true">&rarr;</span>
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
