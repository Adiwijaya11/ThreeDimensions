import { router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { scoreFuzzyMatch } from '../utils/fuzzySearch';
import HeroSplitBackdrop from './HeroSplitBackdrop';

export default function HeroSection({
    tierFilter,
    searchQuery,
    onSearchChange,
    onSearchSubmit,
    activeFormat,
    onClearFilters,
    models = [],
    categories = [],
    assetsCount = 0,
    downloadsCount = 0,
    onSelectCategory,
    lang = 'id',
}) {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [recentSearches, setRecentSearches] = useState(() => {
        if (typeof window === 'undefined') {
            return [];
        }
        try {
            const parsed = JSON.parse(
                window.localStorage.getItem('td_recent_searches') || '[]',
            );
            return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
        } catch {
            return [];
        }
    });
    const searchWrapperRef = useRef(null);

    const saveRecentSearch = (term) => {
        const clean = String(term || '').trim();
        if (!clean || typeof window === 'undefined') {
            return;
        }
        setRecentSearches((prev) => {
            const next = [
                clean,
                ...prev.filter(
                    (item) => item.toLowerCase() !== clean.toLowerCase(),
                ),
            ].slice(0, 5);
            try {
                window.localStorage.setItem(
                    'td_recent_searches',
                    JSON.stringify(next),
                );
            } catch {
                // Storage full or unavailable
            }
            return next;
        });
    };

    const removeRecentSearch = (term) => {
        setRecentSearches((prev) => {
            const next = prev.filter((item) => item !== term);
            try {
                window.localStorage.setItem(
                    'td_recent_searches',
                    JSON.stringify(next),
                );
            } catch {
                // Ignore
            }
            return next;
        });
    };

    const clearAllRecentSearches = () => {
        setRecentSearches([]);
        try {
            window.localStorage.removeItem('td_recent_searches');
        } catch {
            // Ignore
        }
    };

    const hasActiveFilters =
        Boolean(searchQuery.trim()) ||
        Boolean(activeFormat) ||
        tierFilter !== 'all';

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target?.isConnected) {
                return;
            }
            if (
                searchWrapperRef.current &&
                !searchWrapperRef.current.contains(event.target)
            ) {
                setIsDropdownOpen(false);
                setActiveIndex(-1);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('touchstart', handleClickOutside, {
            passive: true,
        });
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, []);

    const trimmedQuery = searchQuery.trim().toLowerCase();

    const matchedCategories = useMemo(() => {
        if (!trimmedQuery) {
            return [];
        }
        return categories
            .map((cat) => ({
                cat,
                score: scoreFuzzyMatch(trimmedQuery, cat.name),
            }))
            .filter((entry) => entry.score > 0)
            .sort((a, b) => b.score - a.score)
            .map((entry) => entry.cat)
            .slice(0, 3);
    }, [categories, trimmedQuery]);

    const matchedModels = useMemo(() => {
        if (!trimmedQuery) {
            return [...models]
                .sort((a, b) => {
                    const aDl =
                        Number(a.downloads_count) ||
                        Number.parseFloat(String(a.downloads || '0')) ||
                        0;
                    const bDl =
                        Number(b.downloads_count) ||
                        Number.parseFloat(String(b.downloads || '0')) ||
                        0;
                    return bDl - aDl;
                })
                .slice(0, 4);
        }
        return models
            .map((item) => ({
                item,
                score: scoreFuzzyMatch(
                    trimmedQuery,
                    item.title,
                    item.category,
                    item.formatExt,
                ),
            }))
            .filter((entry) => entry.score > 0)
            .sort((a, b) => b.score - a.score)
            .map((entry) => entry.item)
            .slice(0, 5);
    }, [models, trimmedQuery]);

    const flatSuggestions = useMemo(() => {
        const items = [];
        if (!trimmedQuery) {
            recentSearches.forEach((term) =>
                items.push({ type: 'recent', data: term }),
            );
            matchedModels.forEach((m) => items.push({ type: 'model', data: m }));
            return items;
        }
        matchedModels.forEach((m) => items.push({ type: 'model', data: m }));
        matchedCategories.forEach((c) =>
            items.push({ type: 'category', data: c }),
        );
        return items;
    }, [trimmedQuery, recentSearches, matchedModels, matchedCategories]);

    const handleSelectSuggestion = (entry) => {
        setIsDropdownOpen(false);
        setActiveIndex(-1);
        if (entry.type === 'recent') {
            onSearchChange(entry.data);
            saveRecentSearch(entry.data);
            return;
        }
        if (entry.type === 'model') {
            saveRecentSearch(entry.data.title);
            router.visit(`/models/${encodeURIComponent(entry.data.id)}`);
            return;
        }
        if (entry.type === 'category') {
            saveRecentSearch(entry.data.name);
            onSearchChange('');
            onSelectCategory?.(entry.data.name);
        }
    };

    const handleInputKeyDown = (event) => {
        if (!isDropdownOpen || flatSuggestions.length === 0) {
            if (event.key === 'Escape') {
                setIsDropdownOpen(false);
            }
            return;
        }
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex((prev) =>
                prev < flatSuggestions.length - 1 ? prev + 1 : 0,
            );
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((prev) =>
                prev > 0 ? prev - 1 : flatSuggestions.length - 1,
            );
        } else if (event.key === 'Enter' && activeIndex >= 0) {
            event.preventDefault();
            handleSelectSuggestion(flatSuggestions[activeIndex]);
        } else if (event.key === 'Escape') {
            setIsDropdownOpen(false);
            setActiveIndex(-1);
        }
    };

    return (
        <section
            id="beranda"
            aria-labelledby="hero-brand-heading"
            className="relative z-30 overflow-x-clip bg-td-blue dark:bg-td-canvas"
        >
            <HeroSplitBackdrop />

            {/* Main Hero Content Container (balanced mobile & desktop proportions) */}
            <div className="relative z-20 mx-auto flex min-h-[380px] max-w-[1480px] flex-col justify-center px-4 pt-24 pb-10 sm:min-h-[460px] sm:px-6 sm:pt-28 sm:pb-12 lg:min-h-[520px] lg:px-8">
                <div className="flex flex-col items-center justify-center py-4 text-center sm:py-6">
                    <h1
                        id="hero-brand-heading"
                        className="font-display text-[clamp(2.05rem,6.8vw,4.1rem)] leading-[1.08] font-bold tracking-tight text-white"
                    >
                        ThreeDimensions
                    </h1>

                    {/* Comfortable, thumb-friendly Search Bar with Live Suggestions */}
                    <form
                        ref={searchWrapperRef}
                        onSubmit={(event) => {
                            setIsDropdownOpen(false);
                            saveRecentSearch(searchQuery);
                            onSearchSubmit(event);
                        }}
                        role="search"
                        aria-label="Cari model 3D"
                        className="relative z-40 mt-5 w-full max-w-[420px] sm:mt-6 sm:max-w-[500px]"
                    >
                        <div className="relative flex items-center rounded-2xl bg-white shadow-xl ring-1 ring-white/20 transition-shadow duration-200 focus-within:ring-4 focus-within:ring-td-blue-bright/40 dark:bg-td-surface dark:ring-td-steel">
                            <label
                                htmlFor="hero-search-input"
                                className="sr-only"
                            >
                                Search 3D models
                            </label>
                            <span
                                aria-hidden="true"
                                className="pointer-events-none pl-3.5 text-td-slate-mid dark:text-td-text-soft sm:pl-5"
                            >
                                <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                >
                                    <circle
                                        cx="9"
                                        cy="9"
                                        r="6"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    />
                                    <path
                                        d="M13.8 13.8L17.5 17.5"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </span>

                            <input
                                id="hero-search-input"
                                type="search"
                                enterKeyHint="search"
                                autoComplete="off"
                                autoCorrect="off"
                                spellCheck={false}
                                aria-expanded={isDropdownOpen}
                                aria-autocomplete="list"
                                value={searchQuery}
                                onFocus={() => setIsDropdownOpen(true)}
                                onKeyDown={handleInputKeyDown}
                                onChange={(event) => {
                                    onSearchChange(event.target.value);
                                    setIsDropdownOpen(true);
                                    setActiveIndex(-1);
                                }}
                                placeholder={
                                    lang === 'id'
                                        ? 'Cari model 3D Blender...'
                                        : 'Search Blender 3D models...'
                                }
                                className="h-[50px] min-w-0 flex-1 appearance-none bg-transparent px-2.5 text-[16px] leading-normal font-medium text-td-canvas placeholder:text-[15px] placeholder:text-td-slate-mid focus:outline-none sm:h-[56px] sm:px-3.5 sm:placeholder:text-base dark:text-td-ink dark:placeholder:text-td-text-soft"
                            />

                            {searchQuery.trim() && (
                                <button
                                    type="button"
                                    onClick={() => onSearchChange('')}
                                    aria-label={
                                        lang === 'id'
                                            ? 'Hapus pencarian'
                                            : 'Clear search'
                                    }
                                    className="mr-1 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-td-slate-mid transition-colors hover:bg-[#F1F5FA] hover:text-td-canvas dark:text-td-text-soft dark:hover:bg-td-recessed dark:hover:text-td-ink"
                                >
                                    <svg
                                        width="15"
                                        height="15"
                                        viewBox="0 0 18 18"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"
                                            stroke="currentColor"
                                            strokeWidth="1.9"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                </button>
                            )}

                            <button
                                type="submit"
                                aria-label="Cari model 3D"
                                className="mr-1.5 inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright px-4 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0] active:scale-95 sm:h-11 sm:px-5 sm:text-sm"
                            >
                                {lang === 'id' ? 'Cari' : 'Search'}
                            </button>
                        </div>

                        {isDropdownOpen && (
                            <div
                                role="listbox"
                                aria-label={
                                    lang === 'id'
                                        ? 'Saran pencarian model 3D'
                                        : '3D model search suggestions'
                                }
                                className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white text-left shadow-2xl dark:border-td-steel dark:bg-td-surface"
                            >
                                <div className="max-h-[min(56dvh,22rem)] overscroll-contain overflow-y-auto p-1.5 sm:p-2">
                                    {flatSuggestions.length > 0 ? (
                                        <>
                                            {!trimmedQuery &&
                                                recentSearches.length > 0 && (
                                                    <div className="mb-2 border-b border-[#EDF2F8] pb-2 dark:border-td-recessed">
                                                        <div className="flex items-center justify-between px-2.5 pt-0.5 pb-1.5">
                                                            <p className="text-[10px] font-bold tracking-wider text-td-slate-mid uppercase dark:text-td-text-soft">
                                                                {lang === 'id'
                                                                    ? 'Terakhir Dicari'
                                                                    : 'Recent Searches'}
                                                            </p>
                                                            <button
                                                                type="button"
                                                                onMouseDown={(
                                                                    e,
                                                                ) => {
                                                                    e.preventDefault();
                                                                    e.stopPropagation();
                                                                }}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    clearAllRecentSearches();
                                                                }}
                                                                className="cursor-pointer text-[10px] font-semibold text-td-blue hover:underline dark:text-td-blue-bright"
                                                            >
                                                                {lang === 'id'
                                                                    ? 'Hapus semua'
                                                                    : 'Clear all'}
                                                            </button>
                                                        </div>

                                                        <div className="space-y-0.5">
                                                            {recentSearches.map(
                                                                (term, rIdx) => {
                                                                    const isActive =
                                                                        activeIndex ===
                                                                        rIdx;
                                                                    return (
                                                                        <div
                                                                            key={
                                                                                term
                                                                            }
                                                                            className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 transition-colors ${
                                                                                isActive
                                                                                    ? 'bg-[#EEF5FC] dark:bg-td-recessed'
                                                                                    : 'hover:bg-[#F5F8FC] dark:hover:bg-td-recessed/70'
                                                                            }`}
                                                                        >
                                                                            <button
                                                                                type="button"
                                                                                role="option"
                                                                                aria-selected={
                                                                                    isActive
                                                                                }
                                                                                onMouseDown={(
                                                                                    e,
                                                                                ) => {
                                                                                    e.preventDefault();
                                                                                    handleSelectSuggestion(
                                                                                        {
                                                                                            type: 'recent',
                                                                                            data: term,
                                                                                        },
                                                                                    );
                                                                                }}
                                                                                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-xs font-medium text-td-canvas dark:text-td-ink"
                                                                            >
                                                                                <svg
                                                                                    width="13"
                                                                                    height="13"
                                                                                    viewBox="0 0 24 24"
                                                                                    fill="none"
                                                                                    aria-hidden="true"
                                                                                    className="shrink-0 text-td-slate-mid dark:text-td-text-soft"
                                                                                >
                                                                                    <circle
                                                                                        cx="12"
                                                                                        cy="12"
                                                                                        r="9"
                                                                                        stroke="currentColor"
                                                                                        strokeWidth="1.9"
                                                                                    />
                                                                                    <path
                                                                                        d="M12 7v5l3 2"
                                                                                        stroke="currentColor"
                                                                                        strokeWidth="1.9"
                                                                                        strokeLinecap="round"
                                                                                    />
                                                                                </svg>
                                                                                <span className="truncate">
                                                                                    {
                                                                                        term
                                                                                    }
                                                                                </span>
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                aria-label={`Hapus ${term}`}
                                                                                onMouseDown={(
                                                                                    e,
                                                                                ) => {
                                                                                    e.preventDefault();
                                                                                    e.stopPropagation();
                                                                                }}
                                                                                onClick={(
                                                                                    e,
                                                                                ) => {
                                                                                    e.stopPropagation();
                                                                                    removeRecentSearch(
                                                                                        term,
                                                                                    );
                                                                                }}
                                                                                className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-xs text-td-slate-mid hover:bg-[#E7EFF9] hover:text-td-canvas dark:text-td-text-soft dark:hover:bg-td-canvas dark:hover:text-td-ink"
                                                                            >
                                                                                ×
                                                                            </button>
                                                                        </div>
                                                                    );
                                                                },
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                            {matchedModels.length > 0 && (
                                                <div>
                                                    <p className="px-2.5 pt-0.5 pb-1.5 text-[10px] font-bold tracking-wider text-td-slate-mid uppercase dark:text-td-text-soft">
                                                        {!trimmedQuery
                                                            ? lang === 'id'
                                                                ? 'Lagi Populer'
                                                                : 'Trending Now'
                                                            : lang === 'id'
                                                              ? `Produk (${matchedModels.length})`
                                                              : `Products (${matchedModels.length})`}
                                                    </p>

                                                    {matchedModels.map(
                                                        (item, idx) => {
                                                            const flatIdx =
                                                                (!trimmedQuery
                                                                    ? recentSearches.length
                                                                    : 0) + idx;
                                                            const isActive =
                                                                activeIndex ===
                                                                flatIdx;
                                                            return (
                                                                <button
                                                                    key={
                                                                        item.id
                                                                    }
                                                                    type="button"
                                                                    role="option"
                                                                    aria-selected={
                                                                        isActive
                                                                    }
                                                                    onMouseDown={(
                                                                        e,
                                                                    ) => {
                                                                        e.preventDefault();
                                                                        handleSelectSuggestion(
                                                                            {
                                                                                type: 'model',
                                                                                data: item,
                                                                            },
                                                                        );
                                                                    }}
                                                                    className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                                                                        isActive
                                                                            ? 'bg-[#EEF5FC] dark:bg-td-recessed'
                                                                            : 'hover:bg-[#F5F8FC] dark:hover:bg-td-recessed/70'
                                                                    }`}
                                                                >
                                                                    <div className="flex min-w-0 items-center gap-2.5">
                                                                        <div className="h-9 w-11 shrink-0 overflow-hidden rounded-lg border border-[#DCE4F0] bg-[#EDF2F8] dark:border-td-steel/50 dark:bg-td-canvas">
                                                                            {item.previewImage ? (
                                                                                <img
                                                                                    src={
                                                                                        item.previewImage
                                                                                    }
                                                                                    alt=""
                                                                                    className="h-full w-full object-cover"
                                                                                />
                                                                            ) : (
                                                                                <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-td-blue dark:text-td-blue-bright">
                                                                                    {
                                                                                        item.formatExt
                                                                                    }
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                        <div className="min-w-0">
                                                                            <p className="truncate text-xs font-semibold text-td-canvas sm:text-sm dark:text-td-ink">
                                                                                {
                                                                                    item.title
                                                                                }
                                                                            </p>
                                                                            <p className="truncate text-[11px] text-td-slate-mid dark:text-td-text-soft">
                                                                                {
                                                                                    item.category
                                                                                }{' '}
                                                                                &middot;{' '}
                                                                                {
                                                                                    item.formatExt
                                                                                }
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    <span
                                                                        className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                                                            item.tier ===
                                                                            'free'
                                                                                ? 'bg-[#EEF4FB] text-td-canvas dark:bg-td-canvas dark:text-td-ink'
                                                                                : 'bg-td-blue-bright/15 text-td-blue dark:text-td-blue-bright'
                                                                        }`}
                                                                    >
                                                                        {item.tier ===
                                                                        'free'
                                                                            ? lang ===
                                                                              'id'
                                                                                ? 'Gratis'
                                                                                : 'Free'
                                                                            : item.price}
                                                                    </span>
                                                                </button>
                                                            );
                                                        },
                                                    )}
                                                </div>
                                            )}

                                            {matchedCategories.length > 0 && (
                                                <div
                                                    className={
                                                        matchedModels.length > 0
                                                            ? 'mt-1.5 border-t border-[#EDF2F8] pt-1.5 dark:border-td-recessed'
                                                            : ''
                                                    }
                                                >
                                                    <p className="px-2.5 pb-1 text-[10px] font-bold tracking-wider text-td-slate-mid uppercase dark:text-td-text-soft">
                                                        {lang === 'id'
                                                            ? `Kategori (${matchedCategories.length})`
                                                            : `Categories (${matchedCategories.length})`}
                                                    </p>
                                                    {matchedCategories.map(
                                                        (cat, cIdx) => {
                                                            const flatIdx =
                                                                matchedModels.length +
                                                                cIdx;
                                                            const isActive =
                                                                activeIndex ===
                                                                flatIdx;
                                                            return (
                                                                <button
                                                                    key={
                                                                        cat.id ||
                                                                        cat.name
                                                                    }
                                                                    type="button"
                                                                    role="option"
                                                                    aria-selected={
                                                                        isActive
                                                                    }
                                                                    onMouseDown={(
                                                                        e,
                                                                    ) => {
                                                                        e.preventDefault();
                                                                        handleSelectSuggestion(
                                                                            {
                                                                                type: 'category',
                                                                                data: cat,
                                                                            },
                                                                        );
                                                                    }}
                                                                    className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                                                                        isActive
                                                                            ? 'bg-[#EEF5FC] text-td-blue dark:bg-td-recessed dark:text-td-blue-bright'
                                                                            : 'text-td-canvas hover:bg-[#F5F8FC] dark:text-td-ink dark:hover:bg-td-recessed/70'
                                                                    }`}
                                                                >
                                                                    <span className="truncate">
                                                                        {
                                                                            cat.name
                                                                        }
                                                                    </span>
                                                                    <span className="shrink-0 whitespace-nowrap text-[11px] font-medium text-td-slate-mid dark:text-td-text-soft">
                                                                        {lang ===
                                                                        'id'
                                                                            ? 'Filter kategori'
                                                                            : 'Filter category'}
                                                                    </span>
                                                                </button>
                                                            );
                                                        },
                                                    )}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="px-3 py-4 text-center text-xs text-td-slate-mid dark:text-td-text-soft">
                                            {lang === 'id'
                                                ? `Tidak ada saran untuk "${searchQuery}"`
                                                : `No suggestions for "${searchQuery}"`}
                                        </div>
                                    )}
                                </div>

                                {trimmedQuery ? (
                                    <button
                                        type="submit"
                                        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 border-t border-[#EDF2F8] bg-[#F8FAFD] px-3.5 py-2.5 text-left text-xs font-semibold text-td-blue transition-colors hover:bg-[#EEF5FC] dark:border-td-recessed dark:bg-td-canvas/60 dark:text-td-blue-bright dark:hover:bg-td-recessed"
                                    >
                                        <span className="truncate">
                                            {lang === 'id'
                                                ? `Lihat semua hasil untuk "${searchQuery.trim()}"`
                                                : `View all results for "${searchQuery.trim()}"`}
                                        </span>
                                        <span
                                            aria-hidden="true"
                                            className="shrink-0"
                                        >
                                            &rarr;
                                        </span>
                                    </button>
                                ) : (
                                    <div className="flex justify-end border-t border-[#EDF2F8] bg-[#F8FAFD] px-3 py-1.5 sm:hidden dark:border-td-recessed dark:bg-td-canvas/60">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setIsDropdownOpen(false)
                                            }
                                            className="cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold text-td-slate-mid hover:text-td-canvas dark:text-td-text-soft dark:hover:text-td-ink"
                                        >
                                            {lang === 'id' ? 'Tutup' : 'Close'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </form>

                    {/* Balanced 2-Column Real Metrics on Mobile, Inline Row on Desktop */}
                    <dl className="mt-6 grid w-full max-w-[260px] grid-cols-2 sm:mt-7 sm:flex sm:w-auto sm:max-w-none sm:items-center sm:justify-center sm:gap-12">
                        <div className="flex flex-col items-center border-r border-white/15 pr-3 sm:flex-row sm:items-baseline sm:gap-2 sm:border-r-0 sm:pr-0">
                            <dd className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                                {Number(assetsCount).toLocaleString('id-ID')}
                            </dd>
                            <dt className="text-[11px] font-medium text-white/80 sm:text-sm">
                                Assets
                            </dt>
                        </div>

                        <div className="flex flex-col items-center pl-3 sm:flex-row sm:items-baseline sm:gap-2 sm:pl-0">
                            <dd className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                                {Number(downloadsCount).toLocaleString('id-ID')}
                            </dd>
                            <dt className="text-[11px] font-medium text-white/80 sm:text-sm">
                                Downloads
                            </dt>
                        </div>
                    </dl>

                    <div className="mt-4 flex min-h-[42px] items-center justify-center">
                        {hasActiveFilters && (
                            <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#DCE4F0] bg-white/95 px-3.5 py-2 text-xs text-td-steel shadow-sm dark:border-td-steel dark:bg-td-canvas/90 dark:text-td-text">
                                <span>
                                    {lang === 'id'
                                        ? 'Filter aktif:'
                                        : 'Active filters:'}
                                </span>
                                {tierFilter !== 'all' && (
                                    <span className="rounded bg-[#EEF4FB] px-2 py-0.5 font-semibold text-td-canvas capitalize dark:bg-td-surface dark:text-td-ink">
                                        {tierFilter} 3D
                                    </span>
                                )}
                                {activeFormat && (
                                    <span className="rounded bg-td-blue-bright px-2 py-0.5 font-semibold text-td-canvas">
                                        {activeFormat}
                                    </span>
                                )}
                                {searchQuery.trim() && (
                                    <span className="rounded bg-[#EEF4FB] px-2 py-0.5 font-semibold text-td-canvas dark:bg-td-surface dark:text-td-ink">
                                        &ldquo;{searchQuery.trim()}&rdquo;
                                    </span>
                                )}
                                <button
                                    type="button"
                                    onClick={onClearFilters}
                                    className="ml-1 cursor-pointer font-semibold text-td-canvas underline underline-offset-2 hover:text-td-blue dark:text-td-blue-bright"
                                >
                                    Reset
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
