import { useState } from 'react';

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
    const [showAllDesktop, setShowAllDesktop] = useState(false);
    const items = categories.length > 0 ? categories : DEFAULT_CATEGORIES;
    const DESKTOP_LIMIT = 16;
    const hasExtraDesktop = items.length > DESKTOP_LIMIT;

    const handleSelect = (categoryLabel) => {
        onSelectCategory(activeCategory === categoryLabel ? '' : categoryLabel);
    };

    return (
        <section
            id="jelajah-kategori"
            aria-labelledby="browse-categories-heading"
            className="mx-auto w-full max-w-[1480px] shrink-0 px-4 pt-4 pb-2 sm:px-6 sm:pt-5 sm:pb-3 lg:px-8"
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-baseline gap-2">
                    <h2
                        id="browse-categories-heading"
                        className="font-display text-lg font-bold tracking-tight text-td-canvas dark:text-td-ink sm:text-2xl"
                    >
                        Browse 3D Models
                    </h2>
                    <button
                        type="button"
                        onClick={() => onSelectCategory('')}
                        aria-pressed={!activeCategory}
                        className={`hidden cursor-pointer text-sm font-semibold transition-colors sm:inline-block sm:text-base ${
                            !activeCategory
                                ? 'text-td-blue dark:text-td-blue-bright'
                                : 'text-td-steel hover:text-td-blue dark:text-td-text-soft dark:hover:text-td-blue-bright'
                        }`}
                    >
                        (All)
                    </button>
                </div>

                {activeCategory && (
                    <button
                        type="button"
                        onClick={() => onSelectCategory('')}
                        className="cursor-pointer text-xs font-semibold text-td-blue hover:underline dark:text-td-blue-bright sm:hidden"
                    >
                        {lang === 'id' ? 'Lihat Semua' : 'Show All'}
                    </button>
                )}
            </div>

            {/* Mobile: Horizontal Swipeable Rail (saves vertical space) | Tablet/Desktop: Clean Wrapping Grid */}
            <ul className="-mx-4 mt-2 flex snap-x snap-mandatory scroll-px-4 flex-nowrap gap-2 overflow-x-auto px-4 pt-1.5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mt-4 sm:flex-wrap sm:gap-2.5 sm:overflow-visible sm:px-0 sm:pt-1 sm:pb-1">
                <li className="shrink-0 snap-start sm:hidden">
                    <button
                        type="button"
                        onClick={() => onSelectCategory('')}
                        aria-pressed={!activeCategory}
                        className={`inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-xs font-semibold whitespace-nowrap transition-all duration-200 active:scale-95 ${
                            !activeCategory
                                ? 'border-td-blue-bright bg-td-blue-bright text-td-canvas shadow-[0_6px_16px_-4px_rgba(69,141,204,0.45)]'
                                : 'border-[#D5E0EE] bg-[#F6F9FD] text-td-canvas hover:-translate-y-0.5 hover:border-td-blue/70 hover:bg-white hover:shadow-[0_6px_14px_-6px_rgba(54,128,193,0.28)] dark:border-td-steel/50 dark:bg-td-surface/80 dark:text-td-ink dark:hover:border-td-blue-bright/70 dark:hover:bg-[#2F3746]'
                        }`}
                    >
                        {lang === 'id' ? 'Semua' : 'All'}
                    </button>
                </li>

                {items.map((category, index) => {
                    const label = category.name || category.label;
                    const isActive = activeCategory === label;
                    const hiddenOnDesktop =
                        hasExtraDesktop &&
                        !showAllDesktop &&
                        index >= DESKTOP_LIMIT &&
                        !isActive;

                    return (
                        <li
                            key={category.id}
                            className={`shrink-0 snap-start sm:shrink ${
                                hiddenOnDesktop ? 'sm:hidden' : ''
                            }`}
                        >
                            <button
                                type="button"
                                onClick={() => handleSelect(label)}
                                aria-pressed={isActive}
                                className={`inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-xs font-medium whitespace-nowrap transition-all duration-200 active:scale-95 sm:h-10 sm:px-4 sm:text-sm ${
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

                {hasExtraDesktop && (
                    <li className="hidden sm:block">
                        <button
                            type="button"
                            onClick={() => setShowAllDesktop((prev) => !prev)}
                            className="inline-flex h-10 cursor-pointer items-center rounded-full border border-dashed border-[#B7C6DA] bg-transparent px-4 text-sm font-semibold text-td-blue transition-colors hover:border-td-blue hover:bg-[#EEF5FC] dark:border-td-steel dark:text-td-blue-bright dark:hover:border-td-blue-bright dark:hover:bg-td-surface"
                        >
                            {showAllDesktop
                                ? lang === 'id'
                                    ? 'Ringkas'
                                    : 'Show Less'
                                : `+${items.length - DESKTOP_LIMIT} ${lang === 'id' ? 'Lainnya' : 'More'}`}
                        </button>
                    </li>
                )}
            </ul>
        </section>
    );
}
