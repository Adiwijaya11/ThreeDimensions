import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDeleteModal from './ConfirmDeleteModal';

export default function PromoManager({ promotions = [], lang = 'id' }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [togglingId, setTogglingId] = useState(null);
    const [deletingPromo, setDeletingPromo] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const filteredPromos = promotions.filter((item) => {
        if (!searchQuery.trim()) {
            return true;
        }
        const q = searchQuery.trim().toLowerCase();
        return (
            (item.title || '').toLowerCase().includes(q) ||
            (item.badge || '').toLowerCase().includes(q) ||
            (item.description || '').toLowerCase().includes(q)
        );
    });

    const handleToggle = (promoItem) => {
        setTogglingId(promoItem.id);
        router.post(
            `/superadmin/promos/${promoItem.id}/toggle`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setTogglingId(null),
            },
        );
    };

    const confirmDelete = () => {
        if (!deletingPromo) {
            return;
        }
        setDeleting(true);
        router.delete(`/superadmin/promos/${deletingPromo.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeletingPromo(null),
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <section className="space-y-4">
            <div className="flex flex-col gap-3 rounded-2xl border border-[#DCE4F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-td-surface dark:bg-td-recessed">
                <div>
                    <h2 className="text-base font-bold sm:text-lg">
                        {lang === 'id' ? 'Daftar Promosi' : 'Promotions List'}
                    </h2>
                    <p className="mt-0.5 text-xs text-td-steel dark:text-td-text-soft">
                        {promotions.length}{' '}
                        {lang === 'id'
                            ? 'promosi terdaftar · tampil di pojok kiri bawah beranda'
                            : 'promotions configured · shown at homepage bottom-left'}
                    </p>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={
                            lang === 'id'
                                ? 'Cari judul atau badge...'
                                : 'Search title or badge...'
                        }
                        className="h-10 w-full rounded-xl border border-[#C5D3E6] bg-[#F8FAFD] px-3 text-xs focus:border-td-blue focus:outline-none sm:w-56 dark:border-td-steel dark:bg-td-canvas"
                    />
                    <Link
                        href="/superadmin/promos/create"
                        className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-td-blue-bright px-4 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                    >
                        {lang === 'id' ? 'Tambah Promosi' : 'New Promotion'}
                    </Link>
                </div>
            </div>

            {filteredPromos.length > 0 ? (
                <div className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white dark:border-td-surface dark:bg-td-recessed">
                    <div className="divide-y divide-[#EDF2F8] dark:divide-td-surface">
                        {filteredPromos.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-col gap-3 p-4 transition-colors hover:bg-[#F8FAFD] sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:hover:bg-td-canvas/40"
                            >
                                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                                    <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#EDF2F8] dark:border-td-surface dark:bg-td-canvas">
                                        {item.image_url ? (
                                            <img
                                                src={item.image_url}
                                                alt={item.title}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-[10px] font-bold text-td-steel dark:text-td-text-soft">
                                                No Img
                                            </span>
                                        )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {item.badge && (
                                                <span className="rounded-full bg-[#EEF5FC] px-2 py-0.5 text-[10px] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                                    {item.badge}
                                                </span>
                                            )}
                                            <h3 className="truncate text-sm font-bold">
                                                {item.title}
                                            </h3>
                                        </div>
                                        {item.description && (
                                            <p className="mt-0.5 truncate text-xs text-td-steel dark:text-td-text-soft">
                                                {item.description}
                                            </p>
                                        )}
                                        <p className="mt-1 truncate text-[11px] text-td-steel dark:text-td-text-soft">
                                            {item.cta_label || 'CTA'} &rarr;{' '}
                                            {item.cta_url || '/'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                                    <button
                                        type="button"
                                        disabled={togglingId === item.id}
                                        onClick={() => handleToggle(item)}
                                        className={`inline-flex h-8 cursor-pointer items-center rounded-lg px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                                            item.is_active
                                                ? 'bg-[#DCFCE7] text-[#166534] hover:bg-[#BBF7D0] dark:bg-[#143324] dark:text-[#86EFAC]'
                                                : 'bg-[#F1F5FA] text-td-steel hover:bg-[#E2E8F0] dark:bg-td-surface dark:text-td-text-soft'
                                        }`}
                                    >
                                        {item.is_active ? 'Aktif' : 'Nonaktif'}
                                    </button>

                                    <Link
                                        href={`/superadmin/promos/${item.id}/edit`}
                                        className="inline-flex h-8 items-center rounded-lg border border-[#C5D3E6] bg-white px-3 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-ink dark:hover:border-td-blue-bright"
                                    >
                                        Edit
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={() => setDeletingPromo(item)}
                                        className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-3 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-[#C5D3E6] bg-white px-6 py-12 text-center dark:border-td-steel dark:bg-td-recessed">
                    <p className="text-sm font-bold">
                        {searchQuery.trim()
                            ? 'Tidak ada promosi yang cocok dengan pencarian.'
                            : 'Belum ada promosi yang dibuat.'}
                    </p>
                    <p className="mt-1 text-xs text-td-steel dark:text-td-text-soft">
                        Klik tombol &ldquo;Tambah Promosi&rdquo; untuk membuat
                        banner promosi pojok kiri bawah.
                    </p>
                </div>
            )}

            <ConfirmDeleteModal
                isOpen={Boolean(deletingPromo)}
                title={lang === 'id' ? 'Hapus Promosi?' : 'Delete Promotion?'}
                itemName={deletingPromo?.title || ''}
                itemMeta={deletingPromo?.badge || ''}
                description={
                    lang === 'id'
                        ? 'Promosi beserta gambar banner-nya akan dihapus permanen.'
                        : 'This promotion and its banner image will be permanently deleted.'
                }
                confirmLabel={lang === 'id' ? 'Ya, Hapus' : 'Yes, Delete'}
                cancelLabel={lang === 'id' ? 'Batal' : 'Cancel'}
                loading={deleting}
                onConfirm={confirmDelete}
                onClose={() => {
                    if (!deleting) {
                        setDeletingPromo(null);
                    }
                }}
            />
        </section>
    );
}
