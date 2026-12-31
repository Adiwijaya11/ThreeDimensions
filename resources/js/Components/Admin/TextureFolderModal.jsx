import { useEffect, useState } from 'react';

function formatBytes(bytes) {
    const num = Number(bytes || 0);
    if (num >= 1048576) {
        return `${(num / 1048576).toFixed(1)} MB`;
    }
    if (num >= 1024) {
        return `${Math.round(num / 1024)} KB`;
    }
    return `${num} B`;
}

export default function TextureFolderModal({
    pendingFolder,
    onConfirm,
    onClose,
}) {
    const [selectedIds, setSelectedIds] = useState([]);

    useEffect(() => {
        if (pendingFolder?.files) {
            setSelectedIds(pendingFolder.files.map((f) => f.id));
        } else {
            setSelectedIds([]);
        }
    }, [pendingFolder]);

    useEffect(() => {
        if (!pendingFolder) return;
        const onKey = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [pendingFolder, onClose]);

    if (!pendingFolder) {
        return null;
    }

    const files = pendingFolder.files || [];
    const selectedFiles = files.filter((f) => selectedIds.includes(f.id));
    const totalSelectedBytes = selectedFiles.reduce(
        (sum, f) => sum + Number(f.file?.size || 0),
        0,
    );

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Konfirmasi Unggah Folder Tekstur"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#181C24]/55 p-4 backdrop-blur-xs"
        >
            <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-2xl dark:border-td-surface dark:bg-td-recessed">
                {/* Header */}
                <div className="flex items-start justify-between gap-3 border-b border-[#EDF2F8] px-5 py-4 dark:border-td-surface">
                    <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FC] text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
                            </svg>
                        </span>
                        <div className="min-w-0">
                            <h3 className="font-display text-base font-bold text-td-canvas dark:text-td-ink">
                                Konfirmasi Folder Tekstur
                            </h3>
                            <p className="mt-0.5 truncate text-xs text-td-steel dark:text-td-text-soft">
                                Folder:{' '}
                                <strong className="font-mono text-td-canvas dark:text-td-ink">
                                    {pendingFolder.folderName}
                                </strong>
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup popup"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-td-steel hover:bg-[#F4F7FB] hover:text-td-canvas dark:text-td-text-soft dark:hover:bg-td-surface"
                    >
                        ×
                    </button>
                </div>

                {/* Body */}
                <div className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] px-3.5 py-2.5 text-xs dark:border-td-surface dark:bg-td-canvas/50">
                        <div>
                            <span className="font-bold text-td-canvas dark:text-td-ink">
                                {files.length} file tekstur valid ditemukan
                            </span>
                            {pendingFolder.skippedCount > 0 && (
                                <span className="ml-1.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                    ({pendingFolder.skippedCount} file non-tekstur dilewati)
                                </span>
                            )}
                        </div>
                        <span className="font-mono text-[11px] font-bold text-td-blue dark:text-td-blue-bright">
                            {formatBytes(totalSelectedBytes)}
                        </span>
                    </div>

                    {/* Select All Bar */}
                    <div className="mt-3 flex items-center justify-between gap-2 px-1">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-td-canvas dark:text-td-ink">
                            <input
                                type="checkbox"
                                checked={
                                    files.length > 0 &&
                                    selectedIds.length === files.length
                                }
                                onChange={(e) =>
                                    setSelectedIds(
                                        e.target.checked
                                            ? files.map((f) => f.id)
                                            : [],
                                    )
                                }
                                className="h-4 w-4 rounded accent-td-blue"
                            />
                            <span>Pilih Semua ({files.length})</span>
                        </label>
                        <span className="text-[11px] text-td-steel dark:text-td-text-soft">
                            {selectedFiles.length} dipilih
                        </span>
                    </div>

                    {/* File List */}
                    <div className="mt-2 max-h-60 space-y-1.5 overflow-y-auto rounded-xl border border-[#EDF2F8] bg-[#FAFBFD] p-2 dark:border-td-surface dark:bg-td-canvas/40">
                        {files.map((item) => {
                            const checked = selectedIds.includes(item.id);
                            return (
                                <label
                                    key={item.id}
                                    className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#E6EEF8] bg-white px-2.5 py-2 text-xs transition-colors hover:border-td-blue/40 dark:border-td-surface dark:bg-td-recessed"
                                >
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={(e) =>
                                                setSelectedIds((prev) =>
                                                    e.target.checked
                                                        ? [...prev, item.id]
                                                        : prev.filter(
                                                              (id) =>
                                                                  id !==
                                                                  item.id,
                                                          ),
                                                )
                                            }
                                            className="h-3.5 w-3.5 shrink-0 rounded accent-td-blue"
                                        />
                                        <span className="shrink-0 rounded bg-[#EEF5FC] px-1.5 py-0.5 font-mono text-[9px] font-bold text-td-blue uppercase dark:bg-td-blue/20 dark:text-td-blue-bright">
                                            .{item.ext}
                                        </span>
                                        <span
                                            title={item.displayName}
                                            className="truncate font-medium text-td-canvas dark:text-td-ink"
                                        >
                                            {item.displayName}
                                        </span>
                                    </div>
                                    <span className="shrink-0 font-mono text-[10px] text-td-steel dark:text-td-text-soft">
                                        {formatBytes(item.file.size)}
                                    </span>
                                </label>
                            );
                        })}
                    </div>

                    <p className="mt-3 text-[11px] text-td-steel dark:text-td-text-soft">
                        Struktur folder akan dipertahankan saat pembeli mengunduh paket tekstur (.zip), dan tidak tampil di card depan.
                    </p>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-end gap-2.5 border-t border-[#EDF2F8] bg-[#FAFBFD] px-5 py-3.5 dark:border-td-surface dark:bg-td-canvas/40">
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-[#DCE4F0] bg-white px-4 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-ink"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        disabled={selectedFiles.length === 0}
                        onClick={() => onConfirm(selectedFiles)}
                        className="inline-flex h-10 cursor-pointer items-center rounded-xl bg-td-blue-bright px-5 text-xs font-bold text-td-canvas transition-colors hover:bg-[#5BA3E0] disabled:opacity-50"
                    >
                        Tambahkan {selectedFiles.length} File Tekstur
                    </button>
                </div>
            </div>
        </div>
    );
}
