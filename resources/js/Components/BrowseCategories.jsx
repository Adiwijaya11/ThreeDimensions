import { useCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_CATEGORIES = [
    { id: 'sculpture', name: 'Sculpture' },
    { id: 'character', name: 'Character' },
    { id: 'wood', name: 'Wood' },
    { id: 'household_object', name: 'Household object' },
    { id: 'fruit', name: 'Fruit' },
    { id: 'cat', name: 'Cat' },
    { id: 'abstract', name: 'Abstract' },
    { id: 'interior_design', name: 'Interior design' },
    { id: 'fantasy', name: 'Fantasy' },
    { id: 'fashion', name: 'Fashion' },
    { id: 'graffiti', name: 'Graffiti' },
    { id: 'ancient', name: 'Ancient' },
    { id: 'culture', name: 'Culture' },
    { id: 'garden', name: 'Garden' },
];

export default function BrowseCategories({
    categories = [],
    activeCategory,
    onSelectCategory,
    lang = 'id',
}) {
    const items = categories.length > 0 ? categories : DEFAULT_CATEGORIES;
    const railRef = useRef(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const updateScrollControls = useCallback(() => {
        const el = railRef.current;
        if (!el) {
            return;
        }
        setCanScrollLeft(el.scrollLeft > 4);
        setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    }, []);

    useEffect(() => {
        updateScrollControls();
        window.addEventListener('resize', updateScrollControls);
        return () => window.removeEventListener('resize', updateScrollControls);
    }, [items.length, updateScrollControls]);

    const scrollRailBy = (direction) => {
        const el = railRef.current;
        if (!el) {
            return;
        }
        const step = Math.max(240, Math.round(el.clientWidth * 0.55));
        el.scrollBy({ left: direction * step, behavior: 'smooth' });
    };

    const handleSelect = (categoryLabel) => {
        onSelectCategory(activeCategory === categoryLabel ? '' : categoryLabel);
    };

    return (
        <section
            id="jelajah-kategori"
            aria-labelledby="browse-categories-heading"
            className="mx-auto w-full max-w-[1480px] shrink-0 px-4 pt-3 pb-1.5 sm:px-6 sm:pt-3.5 sm:pb-2 lg:px-8"
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-baseline gap-2">
                    <h2
                        id="browse-categories-heading"
                        className="font-display text-base font-bold tracking-tight text-td-canvas sm:text-xl dark:text-td-ink"
                    >
                        Browse 3D Models
                    </h2>
                    <button
                        type="button"
                        onClick={() => onSelectCategory('')}
                        aria-pressed={!activeCategory}
                        className={`hidden cursor-pointer text-xs font-semibold transition-colors sm:inline-block sm:text-sm ${
                            !activeCategory
                                ? 'text-td-blue dark:text-td-blue-bright'
                                : 'text-td-steel hover:text-td-blue dark:text-td-text-soft dark:hover:text-td-blue-bright'
                        }`}
                    >
                        (All)
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    {activeCategory && (
                        <button
                            type="button"
                            onClick={() => onSelectCategory('')}
                            className="cursor-pointer text-xs font-semibold text-td-blue hover:underline sm:hidden dark:text-td-blue-bright"
                        >
                            {lang === 'id' ? 'Lihat Semua' : 'Show All'}
                        </button>
                    )}

                    {/* Desktop/Tablet Scroll Arrows */}
                    {(canScrollLeft || canScrollRight) && (
                        <div className="hidden items-center gap-1.5 sm:flex">
                            <button
                                type="button"
                                onClick={() => scrollRailBy(-1)}
                                disabled={!canScrollLeft}
                                aria-label={
                                    lang === 'id'
                                        ? 'Geser kategori ke kiri'
                                        : 'Scroll categories left'
                                }
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#DCE4F0] bg-[#F7FAFE] text-td-canvas transition-colors hover:border-td-blue hover:text-td-blue disabled:cursor-not-allowed disabled:opacity-35 dark:border-td-surface dark:bg-td-recessed dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                            >
                                <svg
                                    width="13"
                                    height="13"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M15 6l-6 6 6 6"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollRailBy(1)}
                                disabled={!canScrollRight}
                                aria-label={
                                    lang === 'id'
                                        ? 'Geser kategori ke kanan'
                                        : 'Scroll categories right'
                                }
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#DCE4F0] bg-[#F7FAFE] text-td-canvas transition-colors hover:border-td-blue hover:text-td-blue disabled:cursor-not-allowed disabled:opacity-35 dark:border-td-surface dark:bg-td-recessed dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                            >
                                <svg
                                    width="13"
                                    height="13"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M9 6l6 6-6 6"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Single-row horizontal scrollable rail with soft edge fades */}
            <div className="relative -mx-4 mt-2 sm:mx-0 sm:mt-2.5">
                {canScrollLeft && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-white via-white/85 to-transparent sm:w-10 dark:from-td-canvas dark:via-td-canvas/85"
                    />
                )}

                {canScrollRight && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-white via-white/85 to-transparent sm:w-12 dark:from-td-canvas dark:via-td-canvas/85"
                    />
                )}

                <ul
                    ref={railRef}
                    onScroll={updateScrollControls}
                    className="flex snap-x snap-mandatory scroll-px-4 flex-nowrap gap-1.5 overflow-x-auto px-4 pt-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-2 sm:px-0 sm:pt-0.5 sm:pb-1"
                >
                    <li className="shrink-0 snap-start sm:hidden">
                        <button
                            type="button"
                            onClick={() => onSelectCategory('')}
                            aria-pressed={!activeCategory}
                            className={`inline-flex h-8 cursor-pointer items-center rounded-full border px-3.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 active:scale-95 ${
                                !activeCategory
                                    ? 'border-td-blue-bright bg-td-blue-bright text-td-canvas shadow-[0_6px_16px_-4px_rgba(69,141,204,0.45)]'
                                    : 'border-[#D5E0EE] bg-[#F6F9FD] text-td-canvas hover:-translate-y-0.5 hover:border-td-blue/70 hover:bg-white hover:shadow-[0_6px_14px_-6px_rgba(54,128,193,0.28)] dark:border-td-steel/50 dark:bg-td-surface/80 dark:text-td-ink dark:hover:border-td-blue-bright/70 dark:hover:bg-[#2F3746]'
                            }`}
                        >
                            {lang === 'id' ? 'Semua' : 'All'}
                        </button>
                    </li>

                    {items.map((category) => {
                        const label = category.name || category.label;
                        const isActive = activeCategory === label;

                        return (
                            <li
                                key={category.id}
                                className="shrink-0 snap-start"
                            >
                                <button
                                    type="button"
                                    onClick={() => handleSelect(label)}
                                    aria-pressed={isActive}
                                    className={`inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-all duration-200 active:scale-95 sm:h-8 sm:px-3.5 sm:text-xs ${
                                        isActive
                                            ? 'border-td-blue-bright bg-td-blue-bright font-semibold text-td-canvas shadow-[0_6px_16px_-4px_rgba(69,141,204,0.45)]'
                                            : 'border-[#D5E0EE] bg-[#F6F9FD] text-td-canvas hover:-translate-y-0.5 hover:border-td-blue/70 hover:bg-white hover:text-td-blue hover:shadow-[0_6px_14px_-6px_rgba(54,128,193,0.28)] dark:border-td-steel/50 dark:bg-td-surface/80 dark:text-td-ink dark:hover:border-td-blue-bright/70 dark:hover:bg-[#2F3746] dark:hover:text-td-blue-bright dark:hover:shadow-[0_6px_16px_-6px_rgba(69,141,204,0.3)]'
                                    }`}
                                >
                                    {label}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
