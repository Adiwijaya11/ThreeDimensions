import { Link } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import ConfirmDeleteModal from './ConfirmDeleteModal';

function getCsrfToken() {
    if (typeof document === 'undefined') {
        return '';
    }
    const meta = document.querySelector('meta[name="csrf-token"]');
    if (meta?.getAttribute('content')) {
        return meta.getAttribute('content');
    }
    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

function buildPageNumbers(currentPage, totalPages) {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 2) {
        pages.push('ellipsis-start');
    }
    for (let p = start; p <= end; p += 1) {
        pages.push(p);
    }
    if (end < totalPages - 1) {
        pages.push('ellipsis-end');
    }
    pages.push(totalPages);
    return pages;
}

export default function ModelsManager({ initialModels = [], lang = 'id' }) {
    const [models, setModels] = useState(initialModels);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // all | published | draft
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [tierFilter, setTierFilter] = useState('all'); // all | free | premium
    const [perPage, setPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [feedback, setFeedback] = useState(null);
    const [deletingModel, setDeletingModel] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        setModels(initialModels);
    }, [initialModels]);

    const categories = useMemo(() => {
        const set = new Set();
        models.forEach((m) => {
            if (m.category) {
                set.add(m.category);
            }
        });
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [models]);

    const publishedCount = useMemo(
        () => models.filter((m) => m.is_published).length,
        [models],
    );
    const draftCount = models.length - publishedCount;

    const filteredModels = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return models.filter((m) => {
            if (statusFilter === 'published' && !m.is_published) {
                return false;
            }
            if (statusFilter === 'draft' && m.is_published) {
                return false;
            }
            if (categoryFilter !== 'all' && m.category !== categoryFilter) {
                return false;
            }
            if (tierFilter === 'free' && m.tier !== 'free') {
                return false;
            }
            if (tierFilter === 'premium' && m.tier === 'free') {
                return false;
            }
            if (q) {
                const hay = [
                    m.title,
                    m.id,
                    m.category,
                    m.source_format,
                    m.price,
                ]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();
                return hay.includes(q);
            }
            return true;
        });
    }, [models, searchQuery, statusFilter, categoryFilter, tierFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredModels.length / perPage));
    const safePage = Math.min(currentPage, totalPages);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, statusFilter, categoryFilter, tierFilter, perPage]);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedModels = useMemo(() => {
        const start = (safePage - 1) * perPage;
        return filteredModels.slice(start, start + perPage);
    }, [filteredModels, safePage, perPage]);

    const startIndex =
        filteredModels.length === 0 ? 0 : (safePage - 1) * perPage + 1;
    const endIndex = Math.min(safePage * perPage, filteredModels.length);
    const pageNumbers = useMemo(
        () => buildPageNumbers(safePage, totalPages),
        [safePage, totalPages],
    );

    const hasActiveFilters =
        searchQuery.trim() !== '' ||
        statusFilter !== 'all' ||
        categoryFilter !== 'all' ||
        tierFilter !== 'all';

    const resetFilters = () => {
        setSearchQuery('');
        setStatusFilter('all');
        setCategoryFilter('all');
        setTierFilter('all');
        setCurrentPage(1);
    };

    const showMessage = (type, text) => {
        setFeedback({ type, text });
        setTimeout(() => {
            setFeedback((prev) => (prev?.text === text ? null : prev));
        }, 4000);
    };

    const handleTogglePublish = async (targetModel) => {
        setFeedback(null);
        try {
            const res = await fetch(
                `/superadmin/models/${targetModel.db_id}/toggle-publish`,
                {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'X-XSRF-TOKEN': getCsrfToken(),
                    },
                },
            );
            const data = await res.json();
            if (!res.ok) {
                showMessage('error', data?.message || 'Gagal mengubah status.');
                return;
            }
            setModels((prev) =>
                prev.map((m) =>
                    m.db_id === data.model.db_id ? data.model : m,
                ),
            );
            showMessage('success', data.message);
        } catch {
            showMessage('error', 'Gagal mengubah status publikasi.');
        }
    };

    const handleConfirmDeleteModel = async () => {
        if (!deletingModel) {
            return;
        }
        setDeleting(true);
        try {
            const res = await fetch(
                `/superadmin/models/${deletingModel.db_id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Accept: 'application/json',
                        'X-XSRF-TOKEN': getCsrfToken(),
                    },
                },
            );
            const data = await res.json();
            if (!res.ok) {
                showMessage('error', data?.message || 'Gagal menghapus model.');
                return;
            }
            setModels((prev) =>
                prev.filter((m) => m.db_id !== deletingModel.db_id),
            );
            setDeletingModel(null);
            showMessage('success', data.message);
        } catch {
            showMessage('error', 'Gagal menghapus model.');
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            {feedback && (
                <div
                    role="status"
                    className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
                        feedback.type === 'success'
                            ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#166534] dark:border-[#166534] dark:bg-[#12261C] dark:text-[#BBF7D0]'
                            : 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]'
                    }`}
                >
                    {feedback.text}
                </div>
            )}

            {/* Header */}
            <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-bold">
                            {lang === 'id'
                                ? 'Manajemen 3D Model (.glb, .gltf, .blend)'
                                : '3D Model Management (.glb, .gltf, .blend)'}
                        </h2>
                        <p className="mt-1 text-xs text-td-steel sm:text-sm dark:text-td-text">
                            {lang === 'id'
                                ? 'Kelola daftar aset 3D yang tersimpan atau buka Studio 3D untuk mengatur kamera, transform, dan animasi.'
                                : 'Manage stored 3D assets or open 3D Studio to configure camera, transform, and animations.'}
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <span className="rounded-lg bg-[#EEF4FB] px-3 py-1.5 text-xs font-bold text-td-canvas dark:bg-td-surface dark:text-td-ink">
                            {publishedCount} / {models.length} Published
                        </span>
                        <Link
                            href="/superadmin/models/create"
                            className="inline-flex h-10 cursor-pointer items-center rounded-xl bg-td-blue-bright px-4 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0] sm:text-sm"
                        >
                            {lang === 'id'
                                ? 'Upload Model 3D'
                                : 'Upload 3D Model'}
                        </Link>
                    </div>
                </div>
            </section>

            {/* Stored Models Library Table */}
            <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                {/* Title + Status Pills */}
                <div className="flex flex-col gap-3 border-b border-[#DCE4F0] pb-4 lg:flex-row lg:items-center lg:justify-between dark:border-td-surface">
                    <div className="flex items-center gap-2.5">
                        <h3 className="text-base font-bold">
                            {lang === 'id'
                                ? 'Daftar Model 3D Tersimpan'
                                : 'Stored 3D Models'}
                        </h3>
                        <span className="rounded-full border border-[#DCE4F0] bg-[#F7FAFE] px-2.5 py-0.5 font-mono text-[11px] font-bold text-td-steel dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft">
                            {filteredModels.length}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        {[
                            {
                                id: 'all',
                                label: lang === 'id' ? 'Semua' : 'All',
                                count: models.length,
                            },
                            {
                                id: 'published',
                                label: 'Published',
                                count: publishedCount,
                            },
                            {
                                id: 'draft',
                                label: 'Draft',
                                count: draftCount,
                            },
                        ].map((tab) => {
                            const active = statusFilter === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setStatusFilter(tab.id)}
                                    className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                                        active
                                            ? 'bg-td-canvas text-white dark:bg-td-ink dark:text-td-canvas'
                                            : 'border border-[#DCE4F0] bg-[#F7FAFE] text-td-steel hover:border-td-blue hover:text-td-canvas dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft dark:hover:text-td-ink'
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                            active
                                                ? 'bg-white/20 text-white dark:bg-black/15 dark:text-td-canvas'
                                                : 'bg-[#E6EEF8] text-td-steel dark:bg-td-surface dark:text-td-text-soft'
                                        }`}
                                    >
                                        {tab.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Search + Category + Tier + Per-Page Toolbar */}
                <div className="mt-4 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative flex-1 lg:max-w-md">
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-td-steel dark:text-td-text-soft"
                        >
                            <svg
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                            >
                                <circle
                                    cx="11"
                                    cy="11"
                                    r="7.2"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                />
                                <path
                                    d="m20 20-3.5-3.5"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </span>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={
                                lang === 'id'
                                    ? 'Cari judul, kategori, format (.glb/.blend)...'
                                    : 'Search title, category, format...'
                            }
                            aria-label={
                                lang === 'id'
                                    ? 'Cari model 3D'
                                    : 'Search 3D models'
                            }
                            className="h-9 w-full rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] pr-9 pl-9 text-xs font-medium text-td-canvas placeholder:text-td-steel/70 focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-blue-bright"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                aria-label={
                                    lang === 'id'
                                        ? 'Hapus pencarian'
                                        : 'Clear search'
                                }
                                className="absolute top-1/2 right-2.5 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-td-steel hover:bg-[#E6EEF8] hover:text-td-canvas dark:text-td-text-soft dark:hover:bg-td-surface dark:hover:text-td-ink"
                            >
                                <svg
                                    width="12"
                                    height="12"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                >
                                    <path
                                        d="M6 6l12 12M18 6 6 18"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            aria-label={
                                lang === 'id'
                                    ? 'Filter kategori'
                                    : 'Filter category'
                            }
                            className="h-9 cursor-pointer rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-semibold text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                        >
                            <option value="all">
                                {lang === 'id'
                                    ? 'Semua Kategori'
                                    : 'All Categories'}
                            </option>
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>

                        <select
                            value={tierFilter}
                            onChange={(e) => setTierFilter(e.target.value)}
                            aria-label={
                                lang === 'id' ? 'Filter harga' : 'Filter tier'
                            }
                            className="h-9 cursor-pointer rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-semibold text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                        >
                            <option value="all">
                                {lang === 'id' ? 'Semua Harga' : 'All Prices'}
                            </option>
                            <option value="free">
                                {lang === 'id' ? 'Gratis' : 'Free'}
                            </option>
                            <option value="premium">
                                {lang === 'id' ? 'Berbayar' : 'Premium'}
                            </option>
                        </select>

                        <select
                            value={perPage}
                            onChange={(e) =>
                                setPerPage(Number(e.target.value) || 10)
                            }
                            aria-label={
                                lang === 'id'
                                    ? 'Jumlah per halaman'
                                    : 'Items per page'
                            }
                            className="h-9 cursor-pointer rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-semibold text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                        >
                            {[10, 20, 50].map((size) => (
                                <option key={size} value={size}>
                                    {size} / {lang === 'id' ? 'hal' : 'page'}
                                </option>
                            ))}
                        </select>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-[#DCE4F0] bg-white px-3 text-xs font-semibold text-td-steel transition-colors hover:border-td-blue hover:text-td-canvas dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft dark:hover:text-td-ink"
                            >
                                {lang === 'id' ? 'Reset' : 'Reset'}
                            </button>
                        )}
                    </div>
                </div>

                {paginatedModels.length > 0 ? (
                    <>
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full min-w-[680px] text-left text-xs">
                                <thead className="border-b border-[#DCE4F0] text-[11px] font-bold tracking-wider text-td-steel uppercase dark:border-td-surface dark:text-td-text-soft">
                                    <tr>
                                        <th className="py-3 pr-4">Model</th>
                                        <th className="px-3 py-3">Format</th>
                                        <th className="px-3 py-3">Kategori</th>
                                        <th className="hidden px-3 py-3 xl:table-cell">
                                            File
                                        </th>
                                        <th className="hidden px-3 py-3 xl:table-cell">
                                            Unduhan
                                        </th>
                                        <th className="px-3 py-3">Status</th>
                                        <th className="py-3 pl-3 text-right">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EDF2F8] dark:divide-td-surface">
                                    {paginatedModels.map((item) => (
                                        <tr
                                            key={item.db_id}
                                            className="transition-colors hover:bg-[#F7F9FC] dark:hover:bg-td-surface/40"
                                        >
                                            <td className="py-3 pr-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#EEF4FB] dark:border-td-surface dark:bg-td-canvas">
                                                        {item.previewImage ? (
                                                            <img
                                                                src={
                                                                    item.previewImage
                                                                }
                                                                alt={item.title}
                                                                loading="lazy"
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <span className="font-mono text-[10px] font-bold text-td-steel uppercase dark:text-td-text-soft">
                                                                .
                                                                {item.source_format ||
                                                                    '3D'}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="truncate font-bold text-td-canvas dark:text-td-ink">
                                                            {item.title}
                                                        </p>
                                                        <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                            {item.fileSize}{' '}
                                                            &middot;{' '}
                                                            {item.price}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-3 py-3 uppercase">
                                                .{item.source_format}
                                            </td>
                                            <td className="px-3 py-3">
                                                {item.category}
                                            </td>
                                            <td className="hidden px-3 py-3 font-mono text-[11px] text-td-steel xl:table-cell dark:text-td-text-soft">
                                                {item.files_count || 1} file
                                            </td>
                                            <td className="hidden px-3 py-3 font-mono text-[11px] text-td-steel xl:table-cell dark:text-td-text-soft">
                                                {item.downloads_count || 0}x
                                            </td>
                                            <td className="px-3 py-3">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                                        item.is_published
                                                            ? 'bg-[#DCFCE7] text-[#166534] dark:bg-[#143324] dark:text-[#86EFAC]'
                                                            : 'bg-[#EEF4FB] text-td-steel dark:bg-td-surface dark:text-td-text-soft'
                                                    }`}
                                                >
                                                    {item.is_published
                                                        ? 'Published'
                                                        : 'Draft'}
                                                </span>
                                            </td>
                                            <td className="py-3 pl-3 text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <Link
                                                        href={`/superadmin/models/${item.db_id}/edit`}
                                                        className="inline-flex h-8 items-center rounded-lg border border-[#C5D3E6] bg-white px-2.5 text-[11px] font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                                                    >
                                                        Edit
                                                    </Link>
                                                    <Link
                                                        href={`/superadmin/models/${item.db_id}/studio`}
                                                        className="inline-flex h-8 items-center rounded-lg border border-[#C5D3E6] bg-white px-2.5 text-[11px] font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                                                    >
                                                        Studio 3D
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleTogglePublish(
                                                                item,
                                                            )
                                                        }
                                                        className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-td-blue/40 bg-[#EEF5FC] px-2.5 text-[11px] font-semibold text-td-blue hover:bg-td-blue hover:text-white dark:border-td-blue-bright/40 dark:bg-td-blue/20 dark:text-td-blue-bright"
                                                    >
                                                        {item.is_published
                                                            ? 'Unpublish'
                                                            : 'Publish'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeletingModel(
                                                                item,
                                                            )
                                                        }
                                                        className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-2.5 text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]"
                                                    >
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Bar */}
                        <div className="mt-4 flex flex-col gap-3 border-t border-[#EDF2F8] pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-td-surface">
                            <p className="text-xs text-td-steel dark:text-td-text-soft">
                                {lang === 'id' ? (
                                    <>
                                        Menampilkan{' '}
                                        <span className="font-bold text-td-canvas dark:text-td-ink">
                                            {startIndex}–{endIndex}
                                        </span>{' '}
                                        dari{' '}
                                        <span className="font-bold text-td-canvas dark:text-td-ink">
                                            {filteredModels.length}
                                        </span>{' '}
                                        model
                                    </>
                                ) : (
                                    <>
                                        Showing{' '}
                                        <span className="font-bold text-td-canvas dark:text-td-ink">
                                            {startIndex}–{endIndex}
                                        </span>{' '}
                                        of{' '}
                                        <span className="font-bold text-td-canvas dark:text-td-ink">
                                            {filteredModels.length}
                                        </span>{' '}
                                        models
                                    </>
                                )}
                            </p>

                            {totalPages > 1 && (
                                <nav
                                    aria-label={
                                        lang === 'id'
                                            ? 'Navigasi halaman model'
                                            : 'Models pagination'
                                    }
                                    className="flex flex-wrap items-center gap-1.5"
                                >
                                    <button
                                        type="button"
                                        disabled={safePage <= 1}
                                        onClick={() =>
                                            setCurrentPage((p) =>
                                                Math.max(1, p - 1),
                                            )
                                        }
                                        className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#DCE4F0] bg-[#F7FAFE] px-2.5 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue disabled:cursor-not-allowed disabled:opacity-45 dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                                    >
                                        &larr;{' '}
                                        <span className="ml-1 hidden sm:inline">
                                            {lang === 'id'
                                                ? 'Sebelumnya'
                                                : 'Prev'}
                                        </span>
                                    </button>

                                    {pageNumbers.map((entry) => {
                                        if (typeof entry !== 'number') {
                                            return (
                                                <span
                                                    key={entry}
                                                    className="inline-flex h-8 min-w-7 items-center justify-center text-xs font-semibold text-td-steel dark:text-td-text-soft"
                                                >
                                                    &hellip;
                                                </span>
                                            );
                                        }
                                        const active = entry === safePage;
                                        return (
                                            <button
                                                key={entry}
                                                type="button"
                                                aria-current={
                                                    active ? 'page' : undefined
                                                }
                                                onClick={() =>
                                                    setCurrentPage(entry)
                                                }
                                                className={`inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg px-2 text-xs font-bold transition-colors ${
                                                    active
                                                        ? 'bg-td-canvas text-white dark:bg-td-ink dark:text-td-canvas'
                                                        : 'border border-[#DCE4F0] bg-white text-td-steel hover:border-td-blue hover:text-td-canvas dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft dark:hover:text-td-ink'
                                                }`}
                                            >
                                                {entry}
                                            </button>
                                        );
                                    })}

                                    <button
                                        type="button"
                                        disabled={safePage >= totalPages}
                                        onClick={() =>
                                            setCurrentPage((p) =>
                                                Math.min(totalPages, p + 1),
                                            )
                                        }
                                        className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#DCE4F0] bg-[#F7FAFE] px-2.5 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue disabled:cursor-not-allowed disabled:opacity-45 dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                                    >
                                        <span className="mr-1 hidden sm:inline">
                                            {lang === 'id'
                                                ? 'Berikutnya'
                                                : 'Next'}
                                        </span>{' '}
                                        &rarr;
                                    </button>
                                </nav>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="mt-5 rounded-2xl border border-dashed border-[#C5D3E6] bg-[#F7F9FC] px-6 py-12 text-center dark:border-td-steel dark:bg-td-canvas/60">
                        <p className="text-sm font-bold">
                            {hasActiveFilters
                                ? lang === 'id'
                                    ? 'Tidak ada model yang cocok dengan pencarian/filter.'
                                    : 'No models match your search or filters.'
                                : lang === 'id'
                                  ? 'Belum ada model 3D yang diunggah.'
                                  : 'No 3D models uploaded yet.'}
                        </p>
                        <p className="mx-auto mt-1.5 max-w-md text-xs text-td-steel dark:text-td-text-soft">
                            {hasActiveFilters
                                ? lang === 'id'
                                    ? 'Coba ubah kata kunci pencarian atau reset filter di atas.'
                                    : 'Try adjusting your search keywords or reset the filters above.'
                                : lang === 'id'
                                  ? 'Klik "Upload Model 3D" di atas untuk mengunggah file .glb, .gltf, atau .blend.'
                                  : 'Click "Upload 3D Model" above to upload a .glb, .gltf, or .blend file.'}
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="mt-3 inline-flex h-9 cursor-pointer items-center rounded-xl border border-[#DCE4F0] bg-white px-4 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-ink"
                            >
                                {lang === 'id'
                                    ? 'Reset Filter'
                                    : 'Reset Filters'}
                            </button>
                        )}
                    </div>
                )}
            </section>

            <ConfirmDeleteModal
                isOpen={Boolean(deletingModel)}
                title={lang === 'id' ? 'Hapus Model 3D?' : 'Delete 3D Model?'}
                itemName={deletingModel?.title || ''}
                itemMeta={
                    deletingModel
                        ? `${deletingModel.formatExt || '.glb'} · ${deletingModel.fileSize || '-'}`
                        : ''
                }
                description={
                    lang === 'id'
                        ? 'Model beserta seluruh file GLB, file sumber, dan gambar preview-nya akan dihapus permanen dari server.'
                        : 'This 3D model along with its GLB, source files, and preview image will be permanently deleted.'
                }
                confirmLabel={lang === 'id' ? 'Ya, Hapus Model' : 'Yes, Delete'}
                cancelLabel={lang === 'id' ? 'Batal' : 'Cancel'}
                loading={deleting}
                onConfirm={handleConfirmDeleteModel}
                onClose={() => {
                    if (!deleting) {
                        setDeletingModel(null);
                    }
                }}
            />
        </div>
    );
}
