import { useState } from 'react';

function getVisiblePages(currentPage, totalPages) {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages = [1];
    const left = Math.max(2, currentPage - 1);
    const right = Math.min(totalPages - 1, currentPage + 1);

    if (left > 2) {
        pages.push('ellipsis-left');
    }

    for (let p = left; p <= right; p += 1) {
        pages.push(p);
    }

    if (right < totalPages - 1) {
        pages.push('ellipsis-right');
    }

    pages.push(totalPages);
    return pages;
}

export default function Pagination({
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage = 20,
    onPageChange,
    lang = 'id',
    itemLabel,
    alwaysShow = false,
    className = 'mt-10 border-t border-[#DCE4F0] pt-7 dark:border-td-surface',
}) {
    const [jumpValue, setJumpValue] = useState('');

    if (totalItems === 0 || (!alwaysShow && totalPages <= 1)) {
        return null;
    }

    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);
    const visiblePages = getVisiblePages(currentPage, totalPages);
    const unit = itemLabel ?? (lang === 'id' ? 'model' : 'models');

    const handleJumpSubmit = (event) => {
        event.preventDefault();
        const parsed = Number.parseInt(jumpValue, 10);
        if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= totalPages) {
            onPageChange(parsed);
            setJumpValue('');
        }
    };

    return (
        <nav
            aria-label={
                lang === 'id' ? 'Navigasi halaman' : 'Pagination navigation'
            }
            className={`flex flex-col items-center justify-between gap-3.5 sm:gap-4 lg:flex-row ${className}`}
        >
            {/* Range summary */}
            <p className="text-xs font-medium text-td-steel sm:text-sm dark:text-td-text">
                {lang === 'id'
                    ? `Menampilkan ${startItem}–${endItem} dari ${totalItems} ${unit}`
                    : `Showing ${startItem}–${endItem} of ${totalItems} ${unit}`}
            </p>

            {/* Page controls */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <button
                    type="button"
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    aria-label={
                        lang === 'id' ? 'Halaman sebelumnya' : 'Previous page'
                    }
                    className="inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#C5D3E6] bg-white px-2.5 text-xs font-semibold text-td-canvas transition-all duration-200 hover:border-td-blue hover:bg-[#F4F7FB] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:px-3.5 sm:text-sm dark:border-td-steel dark:bg-td-recessed dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:bg-td-surface"
                >
                    <svg
                        width="15"
                        height="15"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M10 3.5L5.5 8L10 12.5"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                    <span className="hidden sm:inline">
                        {lang === 'id' ? 'Sebelumnya' : 'Prev'}
                    </span>
                </button>

                {visiblePages.map((entry) => {
                    if (typeof entry === 'string') {
                        return (
                            <span
                                key={entry}
                                aria-hidden="true"
                                className="inline-flex h-9 min-w-6 items-center justify-center text-xs font-semibold text-td-steel sm:h-10 sm:min-w-8 sm:text-sm dark:text-td-text-soft"
                            >
                                &hellip;
                            </span>
                        );
                    }

                    const isActive = entry === currentPage;
                    return (
                        <button
                            key={entry}
                            type="button"
                            onClick={() => onPageChange(entry)}
                            aria-current={isActive ? 'page' : undefined}
                            className={`inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-xl border px-2.5 text-xs font-semibold transition-all duration-200 active:scale-95 sm:h-10 sm:min-w-10 sm:px-3 sm:text-sm ${
                                isActive
                                    ? 'border-td-blue-bright bg-td-blue-bright text-td-canvas shadow-xs'
                                    : 'border-[#DCE4F0] bg-white text-td-canvas hover:-translate-y-0.5 hover:border-td-blue hover:bg-[#F4F7FB] dark:border-td-surface dark:bg-td-recessed dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:bg-td-surface'
                            }`}
                        >
                            {entry}
                        </button>
                    );
                })}

                <button
                    type="button"
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    aria-label={
                        lang === 'id' ? 'Halaman berikutnya' : 'Next page'
                    }
                    className="inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#C5D3E6] bg-white px-2.5 text-xs font-semibold text-td-canvas transition-all duration-200 hover:border-td-blue hover:bg-[#F4F7FB] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:px-3.5 sm:text-sm dark:border-td-steel dark:bg-td-recessed dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:bg-td-surface"
                >
                    <span className="hidden sm:inline">
                        {lang === 'id' ? 'Berikutnya' : 'Next'}
                    </span>
                    <svg
                        width="15"
                        height="15"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M6 3.5L10.5 8L6 12.5"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>
            </div>

            {/* Quick Page Jump (automatically appears when catalog grows beyond 5 pages) */}
            {totalPages > 5 && (
                <form
                    onSubmit={handleJumpSubmit}
                    className="flex items-center gap-2"
                >
                    <label
                        htmlFor="pagination-jump"
                        className="text-xs font-medium text-td-steel dark:text-td-text-soft"
                    >
                        {lang === 'id' ? 'Ke hal:' : 'Go to:'}
                    </label>
                    <input
                        id="pagination-jump"
                        type="number"
                        min={1}
                        max={totalPages}
                        value={jumpValue}
                        onChange={(e) => setJumpValue(e.target.value)}
                        placeholder={`1–${totalPages}`}
                        className="h-9 w-16 rounded-lg border border-[#C5D3E6] bg-white px-2 text-center text-xs font-semibold text-td-canvas sm:h-10 sm:w-18 sm:px-2.5 dark:border-td-steel dark:bg-td-surface dark:text-td-ink"
                    />
                    <button
                        type="submit"
                        className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#C5D3E6] bg-[#F4F7FB] px-3 text-xs font-semibold text-td-canvas hover:border-td-blue sm:h-10 dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                    >
                        {lang === 'id' ? 'Buka' : 'Go'}
                    </button>
                </form>
            )}
        </nav>
    );
}
