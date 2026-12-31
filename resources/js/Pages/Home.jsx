import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import BrowseCategories from '../Components/BrowseCategories';
import Footer from '../Components/Footer';
import FormatBar from '../Components/FormatBar';
import HeroSection from '../Components/HeroSection';
import ModelCard from '../Components/ModelCard';
import Navbar from '../Components/Navbar';
import Pagination from '../Components/Pagination';
import PromoCornerBanner from '../Components/PromoCornerBanner';
import ThreeDChatbot from '../Components/ThreeDChatbot';
import { useLocale } from '../hooks/useLocale';
import { useTheme } from '../hooks/useTheme';
import { scoreFuzzyMatch } from '../utils/fuzzySearch';

const ITEMS_PER_PAGE = 20;

export default function Home({
    categories = [],
    stats = { assets: 0, downloads: 0 },
    promo = null,
    ratingsSummary = {},
}) {
    const { auth } = usePage().props;
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLocale();
    const [tierFilter, setTierFilter] = useState('all'); // all | free | premium
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFormat, setActiveFormat] = useState('');
    const [activeCategory, setActiveCategory] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [publishedModels, setPublishedModels] = useState([]);
    const [modelsLoaded, setModelsLoaded] = useState(false);
    const [loginPromptModel, setLoginPromptModel] = useState(null);
    const [isClosingLoginPrompt, setIsClosingLoginPrompt] = useState(false);
    const closeLoginTimerRef = useRef(null);
    const cardsScrollRef = useRef(null);
    const [savedIds, setSavedIds] = useState([]);

    const scrollToCatalogViewport = () => {
        if (typeof window === 'undefined') {
            return;
        }
        if (window.innerWidth >= 1024) {
            const maxScroll = Math.max(
                0,
                document.documentElement.scrollHeight - window.innerHeight,
            );
            window.scrollTo({ top: maxScroll, behavior: 'smooth' });
            if (cardsScrollRef.current) {
                cardsScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
            }
            return;
        }
        const catalog = document.getElementById('katalog-heading');
        if (catalog) {
            catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handleCatalogHeaderWheel = (event) => {
        if (
            !cardsScrollRef.current ||
            typeof window === 'undefined' ||
            window.innerWidth < 1024
        ) {
            return;
        }
        const maxScroll = Math.max(
            0,
            document.documentElement.scrollHeight - window.innerHeight,
        );
        const atBottom = window.scrollY >= maxScroll - 4;
        if (atBottom && event.deltaY > 0) {
            cardsScrollRef.current.scrollTop += event.deltaY;
        }
    };

    const openLoginPrompt = (model) => {
        if (closeLoginTimerRef.current) {
            clearTimeout(closeLoginTimerRef.current);
            closeLoginTimerRef.current = null;
        }
        setIsClosingLoginPrompt(false);
        setLoginPromptModel(model);
    };

    const closeLoginPrompt = () => {
        if (!loginPromptModel || isClosingLoginPrompt) {
            return;
        }
        setIsClosingLoginPrompt(true);
        closeLoginTimerRef.current = setTimeout(() => {
            setLoginPromptModel(null);
            setIsClosingLoginPrompt(false);
            closeLoginTimerRef.current = null;
        }, 520);
    };

    useEffect(() => {
        return () => {
            if (closeLoginTimerRef.current) {
                clearTimeout(closeLoginTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/models', {
            cache: 'no-cache',
            headers: { Accept: 'application/json' },
        })
            .then((res) => (res.ok ? res.json() : { data: [] }))
            .then((json) => {
                if (!cancelled && Array.isArray(json?.data)) {
                    const shuffled = [...json.data];
                    for (let i = shuffled.length - 1; i > 0; i--) {
                        const j = Math.floor(Math.random() * (i + 1));
                        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
                    }
                    setPublishedModels(shuffled);
                }
            })
            .catch(() => {})
            .finally(() => {
                if (!cancelled) {
                    setModelsLoaded(true);
                }
            });
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [tierFilter, searchQuery, activeFormat, activeCategory]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
            if (cardsScrollRef.current) {
                cardsScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
            }
            return;
        }
        const catalog = document.getElementById('katalog-heading');
        if (catalog) {
            catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handleToggleSave = (modelId) => {
        setSavedIds((prev) =>
            prev.includes(modelId)
                ? prev.filter((id) => id !== modelId)
                : [...prev, modelId],
        );
    };

    useEffect(() => {
        if (!loginPromptModel) {
            return;
        }
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                closeLoginPrompt();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [loginPromptModel]);

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        scrollToCatalogViewport();
    };

    const handleClearFilters = () => {
        setTierFilter('all');
        setSearchQuery('');
        setActiveFormat('');
        setActiveCategory('');
    };

    const allModels = publishedModels.map((item) => {
        const liveRating = ratingsSummary?.[item.id];
        return {
            ...item,
            ratingAvg:
                liveRating && liveRating.count > 0
                    ? liveRating.average
                    : (item.ratingAvg ?? 4.9),
            ratingCount: liveRating?.count ?? item.ratingCount ?? 0,
        };
    });
    const totalAssetsCount =
        publishedModels.length > 0
            ? publishedModels.length
            : Number(stats?.assets ?? 0);
    const totalDownloadsCount =
        publishedModels.length > 0
            ? publishedModels.reduce(
                  (sum, item) => sum + (Number(item.downloads_count) || 0),
                  0,
              )
            : Number(stats?.downloads ?? 0);

    const getModelFormatKeys = (item) => {
        const raw = [
            ...(Array.isArray(item.formats_list) ? item.formats_list : []),
            ...(Array.isArray(item.files)
                ? item.files.map((f) => f?.ext || f?.formatExt)
                : []),
            item.formatExt,
            item.source_format,
        ];
        return Array.from(
            new Set(
                raw
                    .map((val) =>
                        String(val || '')
                            .replace(/^\./, '')
                            .trim()
                            .toLowerCase(),
                    )
                    .filter(Boolean),
            ),
        );
    };

    const formatCounts = allModels.reduce((acc, item) => {
        getModelFormatKeys(item).forEach((ext) => {
            acc[ext] = (acc[ext] || 0) + 1;
        });
        return acc;
    }, {});

    const filteredModels = allModels.filter((item) => {
        if (tierFilter !== 'all' && item.tier !== tierFilter) {
            return false;
        }
        if (activeFormat) {
            const targetExt = activeFormat
                .replace(/^\./, '')
                .trim()
                .toLowerCase();
            const modelFormats = getModelFormatKeys(item);
            if (
                !modelFormats.includes(targetExt) &&
                item.format?.toLowerCase() !== activeFormat.toLowerCase()
            ) {
                return false;
            }
        }
        if (activeCategory && item.category !== activeCategory) {
            return false;
        }
        if (searchQuery.trim()) {
            return (
                scoreFuzzyMatch(
                    searchQuery,
                    item.title,
                    item.category,
                    item.formatExt,
                ) > 0
            );
        }
        return true;
    });

    const totalPages = Math.max(
        1,
        Math.ceil(filteredModels.length / ITEMS_PER_PAGE),
    );
    const safePage = Math.min(currentPage, totalPages);
    const paginatedModels = filteredModels.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE,
    );

    const mobileCardRows = [];
    for (let i = 0; i < paginatedModels.length; i += 6) {
        mobileCardRows.push(paginatedModels.slice(i, i + 6));
    }

    return (
        <div className="min-h-dvh bg-white text-td-canvas transition-colors duration-300 dark:bg-td-canvas dark:text-td-ink">
            <Head title="Free & Premium 3D Models" />

            <a
                href="#konten-utama"
                className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-[60] focus:rounded-md focus:bg-td-blue-bright focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-td-canvas"
            >
                Langsung ke konten utama
            </a>

            {/* Clean Transparent-to-Solid Navbar */}
            <Navbar
                tierFilter={tierFilter}
                onSelectTier={setTierFilter}
                user={auth?.user}
                theme={theme}
                onToggleTheme={toggleTheme}
                lang={lang}
                setLang={setLang}
            />

            <main id="konten-utama">
                <HeroSection
                    tierFilter={tierFilter}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onSearchSubmit={handleSearchSubmit}
                    activeFormat={activeFormat}
                    onClearFilters={handleClearFilters}
                    models={allModels}
                    categories={categories}
                    assetsCount={totalAssetsCount}
                    downloadsCount={totalDownloadsCount}
                    onSelectCategory={(catName) => {
                        setActiveCategory(catName);
                        scrollToCatalogViewport();
                    }}
                    lang={lang}
                />

                <FormatBar
                    activeFormat={activeFormat}
                    formatCounts={formatCounts}
                    onSelectFormat={(fmt) => {
                        setActiveFormat(fmt);
                        if (fmt) {
                            scrollToCatalogViewport();
                        }
                    }}
                />

                {/* Locked Viewport Section on laptop/desktop (lg+); normal page scroll on mobile */}
                <div
                    id="katalog-viewport"
                    className="lg:flex lg:h-[calc(100dvh-72px)] lg:flex-col lg:overflow-hidden"
                >
                    <div
                        onWheel={handleCatalogHeaderWheel}
                        className="bg-white lg:shrink-0 dark:bg-td-canvas"
                    >
                        <BrowseCategories
                            categories={categories}
                            activeCategory={activeCategory}
                            onSelectCategory={(cat) => {
                                setActiveCategory(cat);
                                if (cardsScrollRef.current) {
                                    cardsScrollRef.current.scrollTo({
                                        top: 0,
                                        behavior: 'smooth',
                                    });
                                }
                            }}
                            lang={lang}
                        />

                        <div className="mx-auto max-w-[1480px] px-4 pt-2 sm:px-6 lg:px-8">
                            <div className="flex items-center justify-between gap-3 border-b border-[#DCE4F0] pb-3 sm:pb-4 dark:border-td-surface">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2.5">
                                        <h2
                                            id="katalog-heading"
                                            className="font-display text-lg font-bold tracking-tight text-td-canvas sm:text-2xl dark:text-td-ink"
                                        >
                                            {lang === 'id'
                                                ? 'Katalog Model 3D'
                                                : '3D Model Catalog'}
                                        </h2>
                                        <span className="rounded-full bg-[#EEF4FB] px-2.5 py-0.5 text-xs font-semibold text-td-canvas dark:bg-td-surface dark:text-td-ink">
                                            {filteredModels.length}
                                        </span>
                                    </div>
                                    <p className="mt-0.5 truncate text-xs text-td-steel sm:text-sm dark:text-td-text">
                                        {activeFormat || activeCategory
                                            ? lang === 'id'
                                                ? `Filter: ${[activeFormat, activeCategory].filter(Boolean).join(' · ')}`
                                                : `Filter: ${[activeFormat, activeCategory].filter(Boolean).join(' · ')}`
                                            : lang === 'id'
                                              ? 'Pratinjau kartu aset Blender (.blend).'
                                              : 'Blender (.blend) asset card preview.'}
                                    </p>
                                </div>

                                {(activeFormat ||
                                    activeCategory ||
                                    searchQuery.trim() ||
                                    tierFilter !== 'all') && (
                                    <button
                                        type="button"
                                        onClick={handleClearFilters}
                                        className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full border border-[#C5D3E6] bg-[#F4F7FB] px-3.5 text-xs font-semibold text-td-canvas hover:border-td-blue sm:h-10 sm:px-4 dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                                    >
                                        {lang === 'id' ? 'Reset' : 'Reset'}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Scrollable Cards Area on laptop/desktop (lg+); normal flow on mobile */}
                    <div
                        ref={cardsScrollRef}
                        className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:[scrollbar-width:none] lg:[&::-webkit-scrollbar]:hidden"
                    >
                        <section
                            aria-labelledby="katalog-heading"
                            className="mx-auto max-w-[1480px] px-4 pt-4 pb-12 sm:px-6 sm:pt-5 sm:pb-16 lg:px-8"
                        >
                            {paginatedModels.length > 0 ? (
                                <>
                                    {/* Mobile: horizontal swipeable rows, max 6 cards per row */}
                                    <div className="mt-1 space-y-1 sm:hidden">
                                        {mobileCardRows.map((row, rowIndex) => (
                                            <div
                                                key={`row-${safePage}-${rowIndex}`}
                                                className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pt-2 pb-3"
                                            >
                                                {row.map((model) => (
                                                    <div
                                                        key={model.id}
                                                        className="w-[43.5%] min-w-[156px] max-w-[200px] shrink-0 snap-start"
                                                    >
                                                        <ModelCard
                                                            model={model}
                                                            lang={lang}
                                                            isLoggedIn={Boolean(
                                                                auth?.user,
                                                            )}
                                                            isSaved={savedIds.includes(
                                                                model.id,
                                                            )}
                                                            onToggleSave={
                                                                handleToggleSave
                                                            }
                                                            onRequireAuth={
                                                                openLoginPrompt
                                                            }
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        ))}
                                    </div>

                                    {/* Tablet & Desktop: responsive multi-column grid */}
                                    <div className="hidden sm:grid sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 xl:gap-5">
                                        {paginatedModels.map((model) => (
                                            <ModelCard
                                                key={model.id}
                                                model={model}
                                                lang={lang}
                                                isLoggedIn={Boolean(auth?.user)}
                                                isSaved={savedIds.includes(
                                                    model.id,
                                                )}
                                                onToggleSave={handleToggleSave}
                                                onRequireAuth={openLoginPrompt}
                                            />
                                        ))}
                                    </div>

                                    <Pagination
                                        currentPage={safePage}
                                        totalPages={totalPages}
                                        totalItems={filteredModels.length}
                                        itemsPerPage={ITEMS_PER_PAGE}
                                        onPageChange={handlePageChange}
                                        lang={lang}
                                        alwaysShow
                                    />
                                </>
                            ) : !modelsLoaded ? (
                                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 xl:gap-5">
                                    {Array.from({ length: 5 }).map((_, idx) => (
                                        <div
                                            key={idx}
                                            className="aspect-[4/4.6] animate-pulse rounded-2xl border border-[#DCE4F0] bg-[#F1F5FA] dark:border-td-surface dark:bg-td-recessed"
                                        />
                                    ))}
                                </div>
                            ) : allModels.length === 0 ? (
                                <div className="mt-4 rounded-2xl border border-dashed border-[#C5D3E6] bg-[#F4F7FB] px-6 py-16 text-center dark:border-td-steel dark:bg-td-recessed">
                                    <p className="text-base font-semibold text-td-canvas dark:text-td-ink">
                                        {lang === 'id'
                                            ? 'Belum ada aset 3D yang dipublikasikan.'
                                            : 'No published 3D assets yet.'}
                                    </p>
                                    <p className="mt-1.5 text-xs text-td-steel dark:text-td-text-soft">
                                        {lang === 'id'
                                            ? 'Silakan unggah dan publikasikan model 3D melalui dashboard Superadmin.'
                                            : 'Upload and publish a 3D model from the Superadmin dashboard.'}
                                    </p>
                                </div>
                            ) : (
                                <div className="mt-4 rounded-2xl border border-dashed border-[#C5D3E6] bg-[#F4F7FB] px-6 py-16 text-center dark:border-td-steel dark:bg-td-recessed">
                                    <p className="text-base font-semibold text-td-canvas dark:text-td-ink">
                                        {lang === 'id'
                                            ? 'Tidak ada model yang cocok dengan filter ini.'
                                            : 'No models match the active filters.'}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={handleClearFilters}
                                        className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-td-blue-bright px-5 text-sm font-semibold text-td-canvas hover:bg-[#5BA3E0]"
                                    >
                                        {lang === 'id'
                                            ? 'Tampilkan Semua'
                                            : 'Show All Models'}
                                    </button>
                                </div>
                            )}
                        </section>

                        <Footer
                            lang={lang}
                            user={auth?.user}
                            onSelectTier={setTierFilter}
                            onSelectFormat={setActiveFormat}
                            onSelectCategory={setActiveCategory}
                        />
                    </div>
                </div>
            </main>

            {/* Login Required Popup when Guest clicks Save */}
            {loginPromptModel && (
                <div
                    className={`fixed inset-0 z-50 flex items-end justify-center overflow-hidden p-3 transition-all duration-200 sm:items-center sm:p-4 ${
                        isClosingLoginPrompt
                            ? 'bg-transparent backdrop-blur-none'
                            : 'bg-td-canvas/75 backdrop-blur-xs'
                    }`}
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            closeLoginPrompt();
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="login-prompt-title"
                        className={`w-full max-w-sm rounded-2xl border border-[#DCE4F0] bg-white p-5 text-td-canvas shadow-2xl sm:p-6 dark:border-td-steel dark:bg-td-surface dark:text-td-ink ${
                            isClosingLoginPrompt
                                ? 'animate-sheet-down'
                                : 'animate-sheet-rise'
                        }`}
                    >
                        <div
                            aria-hidden="true"
                            className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#DCE4F0] sm:hidden dark:bg-td-steel/70"
                        />
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF5FC] text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M6.5 3.5h11a1.5 1.5 0 0 1 1.5 1.5v15.5l-7-4-7 4V5a1.5 1.5 0 0 1 1.5-1.5Z"
                                        stroke="currentColor"
                                        strokeWidth="1.9"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>
                            <button
                                type="button"
                                onClick={closeLoginPrompt}
                                aria-label={
                                    lang === 'id' ? 'Tutup dialog' : 'Close dialog'
                                }
                                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F4F7FB] text-td-steel transition-colors hover:border-td-blue hover:text-td-canvas dark:border-td-steel/70 dark:bg-td-recessed dark:text-td-text dark:hover:border-td-blue-bright dark:hover:text-td-ink"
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

                        <h2
                            id="login-prompt-title"
                            className="mt-4 font-display text-lg font-bold tracking-tight"
                        >
                            {lang === 'id'
                                ? 'Masuk untuk Menyimpan'
                                : 'Sign in to Save'}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-td-steel dark:text-td-text">
                            {lang === 'id'
                                ? `Masuk terlebih dahulu untuk menyimpan "${loginPromptModel.title}" ke koleksi Anda.`
                                : `Please sign in first to save "${loginPromptModel.title}" to your collection.`}
                        </p>

                        <div className="mt-5 flex flex-col gap-2.5">
                            <Link
                                href="/login?fresh=1"
                                className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-td-blue-bright px-4 text-sm font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                            >
                                {lang === 'id' ? 'Masuk Sekarang' : 'Sign In'}
                            </Link>
                            <Link
                                href="/register"
                                className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-[#C5D3E6] bg-[#F4F7FB] px-4 text-sm font-semibold text-td-canvas transition-colors hover:border-td-blue hover:bg-[#EEF5FC] dark:border-td-steel dark:bg-td-recessed dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:bg-[#313949]"
                            >
                                {lang === 'id'
                                    ? 'Buat Akun Gratis'
                                    : 'Create Free Account'}
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            <PromoCornerBanner promo={promo} />
            <ThreeDChatbot models={allModels} lang={lang} />
        </div>
    );
}
