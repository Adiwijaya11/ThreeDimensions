import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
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

export default function ModelsManager({ initialModels = [], lang = 'id' }) {
    const [models, setModels] = useState(initialModels);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // all | published | draft
    const [feedback, setFeedback] = useState(null);
    const [deletingModel, setDeletingModel] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        setModels(initialModels);
    }, [initialModels]);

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

    const filteredModels = models.filter((m) => {
        if (statusFilter === 'published' && !m.is_published) {
            return false;
        }
        if (statusFilter === 'draft' && m.is_published) {
            return false;
        }
        if (searchQuery.trim()) {
            const q = searchQuery.trim().toLowerCase();
            return (
                m.title.toLowerCase().includes(q) ||
                (m.category && m.category.toLowerCase().includes(q)) ||
                (m.source_format && m.source_format.toLowerCase().includes(q))
            );
        }
        return true;
    });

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
                            {models.filter((m) => m.is_published).length} /{' '}
                            {models.length} Published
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

            {/* Clean Stored Models Library Table */}
            <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                <div className="flex flex-col gap-3 border-b border-[#DCE4F0] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-td-surface">
                    <h3 className="text-base font-bold">
                        {lang === 'id'
                            ? 'Daftar Model 3D Tersimpan'
                            : 'Stored 3D Models'}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2">
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={
                                lang === 'id'
                                    ? 'Cari model...'
                                    : 'Search models...'
                            }
                            className="h-9 w-full rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs focus:border-td-blue focus:outline-none sm:w-64 dark:border-td-steel/60 dark:bg-td-canvas"
                        />
                        {['all', 'published', 'draft'].map((st) => (
                            <button
                                key={st}
                                type="button"
                                onClick={() => setStatusFilter(st)}
                                className={`h-9 cursor-pointer rounded-xl px-3 text-xs font-semibold capitalize transition-colors ${
                                    statusFilter === st
                                        ? 'bg-td-blue-bright text-td-canvas'
                                        : 'border border-[#DCE4F0] bg-[#F7FAFE] text-td-steel dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft'
                                }`}
                            >
                                {st}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredModels.length > 0 ? (
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[680px] text-left text-xs">
                            <thead className="border-b border-[#DCE4F0] text-[11px] font-bold tracking-wider text-td-steel uppercase dark:border-td-surface dark:text-td-text-soft">
                                <tr>
                                    <th className="py-3 pr-4">Model</th>
                                    <th className="px-3 py-3">Format</th>
                                    <th className="px-3 py-3">Kategori</th>
                                    <th className="hidden px-3 py-3 xl:table-cell">File</th>
                                    <th className="hidden px-3 py-3 xl:table-cell">Unduhan</th>
                                    <th className="px-3 py-3">Status</th>
                                    <th className="py-3 pl-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EDF2F8] dark:divide-td-surface">
                                {filteredModels.map((item) => (
                                    <tr
                                        key={item.db_id}
                                        className="transition-colors hover:bg-[#F7F9FC] dark:hover:bg-td-surface/40"
                                    >
                                        <td className="py-3 pr-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#EEF4FB] dark:border-td-surface dark:bg-td-canvas">
                                                    {item.previewImage ? (
                                                        <img
                                                            src={item.previewImage}
                                                            alt={item.title}
                                                            loading="lazy"
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="font-mono text-[10px] font-bold text-td-steel uppercase dark:text-td-text-soft">
                                                            .{item.source_format || '3D'}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate font-bold text-td-canvas dark:text-td-ink">
                                                        {item.title}
                                                    </p>
                                                    <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                        {item.fileSize} &middot;{' '}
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
                                                        setDeletingModel(item)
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
                ) : (
                    <div className="mt-5 rounded-2xl border border-dashed border-[#C5D3E6] bg-[#F7F9FC] px-6 py-12 text-center dark:border-td-steel dark:bg-td-canvas/60">
                        <p className="text-sm font-bold">
                            {lang === 'id'
                                ? 'Belum ada model 3D yang diunggah.'
                                : 'No 3D models uploaded yet.'}
                        </p>
                        <p className="mx-auto mt-1.5 max-w-md text-xs text-td-steel dark:text-td-text-soft">
                            {lang === 'id'
                                ? 'Klik "Upload Model 3D" di atas untuk mengunggah file .glb, .gltf, atau .blend.'
                                : 'Click "Upload 3D Model" above to upload a .glb, .gltf, or .blend file.'}
                        </p>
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
