import { useEffect } from 'react';

export default function ConfirmDeleteModal({
    isOpen,
    title = 'Hapus Data?',
    itemName = '',
    itemMeta = '',
    description = 'Tindakan ini bersifat permanen dan data yang dihapus tidak dapat dikembalikan.',
    confirmLabel = 'Ya, Hapus',
    cancelLabel = 'Batal',
    loading = false,
    onConfirm,
    onClose,
}) {
    useEffect(() => {
        if (!isOpen) {
            return;
        }
        const handleKeyDown = (event) => {
            if (event.key === 'Escape' && !loading) {
                onClose?.();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, loading, onClose]);

    if (!isOpen) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-td-canvas/75 p-3 backdrop-blur-xs transition-opacity duration-200 sm:items-center sm:p-4"
            onClick={(event) => {
                if (event.target === event.currentTarget && !loading) {
                    onClose?.();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-delete-modal-title"
                className="w-full max-w-md overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white p-5 text-td-canvas shadow-[0_24px_60px_-16px_rgba(24,28,36,0.38)] sm:p-6 dark:border-td-steel/70 dark:bg-td-recessed dark:text-td-ink"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]">
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                        >
                            <path
                                d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => onClose?.()}
                        aria-label="Tutup dialog"
                        className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] text-td-steel transition-colors hover:border-td-blue hover:text-td-canvas disabled:cursor-not-allowed disabled:opacity-50 dark:border-td-steel/60 dark:bg-td-surface dark:text-td-text dark:hover:border-td-blue-bright dark:hover:text-td-ink"
                    >
                        <svg
                            width="15"
                            height="15"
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
                    id="confirm-delete-modal-title"
                    className="mt-4 font-display text-lg font-bold tracking-tight"
                >
                    {title}
                </h2>

                {itemName && (
                    <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#FECACA]/70 bg-[#FFF5F5] px-3.5 py-2.5 dark:border-[#7F1D1D]/70 dark:bg-[#2A171B]/60">
                        <span className="truncate text-xs font-bold text-[#991B1B] sm:text-sm dark:text-[#FECACA]">
                            {itemName}
                        </span>
                        {itemMeta && (
                            <span className="shrink-0 rounded-md bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-[#B91C1C] dark:bg-td-canvas/60 dark:text-[#FCA5A5]">
                                {itemMeta}
                            </span>
                        )}
                    </div>
                )}

                <p className="mt-2.5 text-xs leading-relaxed text-td-steel sm:text-[13px] dark:text-td-text-soft">
                    {description}
                </p>

                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-2.5">
                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => onClose?.()}
                        className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-[#C5D3E6] bg-[#F7FAFE] px-4 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => onConfirm?.()}
                        className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                        {loading && (
                            <svg
                                className="h-3.5 w-3.5 animate-spin"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                            >
                                <circle
                                    cx="12"
                                    cy="12"
                                    r="9"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    className="opacity-25"
                                />
                                <path
                                    d="M21 12a9 9 0 0 0-9-9"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                />
                            </svg>
                        )}
                        <span>{loading ? 'Menghapus...' : confirmLabel}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
