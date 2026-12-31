import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PromoRobotPet } from '../../Components/PromoCornerBanner';
import AdminLayout from '../../Layouts/AdminLayout';

const STATIC_PAGE_GROUPS = [
    {
        group: 'Halaman Utama',
        items: [
            { label: 'Beranda / Katalog', url: '/' },
            { label: 'Jelajah Kategori', url: '/#jelajah-kategori' },
            { label: 'Filter Format Aset', url: '/#format-katalog' },
        ],
    },
    {
        group: 'Halaman Akun',
        items: [
            { label: 'Masuk (Login)', url: '/login' },
            { label: 'Daftar Akun Gratis', url: '/register' },
            { label: 'Lupa Kata Sandi', url: '/forgot-password' },
        ],
    },
];

export default function PromoForm({ promo = null, availableModels = [] }) {
    const { auth, errors } = usePage().props;
    const isEditing = Boolean(promo?.id);

    const [badge, setBadge] = useState(promo?.badge ?? 'PROMO');
    const [title, setTitle] = useState(promo?.title ?? '');
    const [description, setDescription] = useState(promo?.description ?? '');
    const [ctaLabel, setCtaLabel] = useState(promo?.cta_label ?? 'Lihat Promo');
    const [ctaUrl, setCtaUrl] = useState(promo?.cta_url ?? '/');
    const [isActive, setIsActive] = useState(
        promo ? Boolean(promo.is_active) : true,
    );

    const [imageFile, setImageFile] = useState(null);
    const [clientImageError, setClientImageError] = useState('');
    const [removeImage, setRemoveImage] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(promo?.image_url ?? '');
    const [saving, setSaving] = useState(false);

    const [urlMenuOpen, setUrlMenuOpen] = useState(false);
    const [urlSearch, setUrlSearch] = useState('');
    const [useCustomUrl, setUseCustomUrl] = useState(false);
    const urlDropdownRef = useRef(null);

    const pageGroups = useMemo(() => {
        const seenUrls = new Set();
        const modelItems = [];

        for (const item of availableModels) {
            const url = `/models/${item.slug}`;
            if (!seenUrls.has(url)) {
                seenUrls.add(url);
                modelItems.push({ label: item.title, url });
            }
        }

        return [
            ...STATIC_PAGE_GROUPS,
            {
                group: 'Halaman Produk 3D',
                items: modelItems,
            },
        ];
    }, [availableModels]);

    const allPresetOptions = useMemo(
        () => pageGroups.flatMap((group) => group.items),
        [pageGroups],
    );

    const matchedPreset = useMemo(
        () => allPresetOptions.find((item) => item.url === ctaUrl) ?? null,
        [allPresetOptions, ctaUrl],
    );

    const filteredGroups = useMemo(() => {
        const query = urlSearch.trim().toLowerCase();
        if (!query) {
            return pageGroups;
        }
        return pageGroups
            .map((group) => ({
                ...group,
                items: group.items.filter(
                    (item) =>
                        item.label.toLowerCase().includes(query) ||
                        item.url.toLowerCase().includes(query),
                ),
            }))
            .filter((group) => group.items.length > 0);
    }, [pageGroups, urlSearch]);

    useEffect(() => {
        if (!urlMenuOpen) {
            return;
        }
        const handleOutside = (event) => {
            if (
                urlDropdownRef.current &&
                !urlDropdownRef.current.contains(event.target)
            ) {
                setUrlMenuOpen(false);
            }
        };
        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setUrlMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        window.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            window.removeEventListener('keydown', handleEscape);
        };
    }, [urlMenuOpen]);

    const handleImageSelect = (file) => {
        if (!file) {
            return;
        }
        const lowerName = file.name.toLowerCase();
        const allowedMimeTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
            'image/gif',
        ];
        const hasDangerousExt =
            /\.(php\d*|phtml|phar|exe|sh|bat|cmd|js|mjs|html?|svg)(\.|$)/i.test(
                lowerName,
            );
        const hasAllowedExt = /\.(jpe?g|png|webp|gif)$/i.test(lowerName);

        if (
            hasDangerousExt ||
            !hasAllowedExt ||
            (file.type && !allowedMimeTypes.includes(file.type))
        ) {
            setClientImageError(
                'File ditolak. Hanya gambar JPG, PNG, WebP, atau GIF asli yang diizinkan (file .php / skrip tidak diperbolehkan).',
            );
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setClientImageError('Ukuran gambar maksimal 5 MB.');
            return;
        }

        setClientImageError('');
        setImageFile(file);
        setRemoveImage(false);
    };

    useEffect(() => {
        if (imageFile) {
            const url = URL.createObjectURL(imageFile);
            setPreviewUrl(url);
            return () => URL.revokeObjectURL(url);
        }
        setPreviewUrl(removeImage ? '' : promo?.image_url ?? '');
    }, [imageFile, removeImage, promo?.image_url]);

    const handleSectionSelect = (sectionId) => {
        router.visit(`/superadmin#${sectionId}`);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        setSaving(true);

        const formData = new FormData();
        formData.append('badge', badge.trim());
        formData.append('title', title.trim());
        formData.append('description', description.trim());
        formData.append('cta_label', ctaLabel.trim());
        formData.append('cta_url', ctaUrl.trim());
        formData.append('is_active', isActive ? '1' : '0');
        formData.append('remove_image', removeImage ? '1' : '0');
        if (imageFile) {
            formData.append('image', imageFile);
        }

        const targetUrl = isEditing
            ? `/superadmin/promos/${promo.id}`
            : '/superadmin/promos';

        router.post(targetUrl, formData, {
            forceFormData: true,
            onFinish: () => setSaving(false),
        });
    };

    return (
        <>
            <Head
                title={`${isEditing ? 'Edit' : 'Tambah'} Promosi | Superadmin`}
            />

            <AdminLayout
                user={auth?.user}
                activeSection="promo"
                onSelectSection={handleSectionSelect}
                searchQuery=""
                onSearchChange={() => {}}
            >
                {({ lang }) => (
                    <div className="space-y-6">
                        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                            <Link
                                href="/superadmin#promo"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-[#F7FAFE] px-3 py-1.5 text-xs font-semibold text-td-steel transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                            >
                                <span aria-hidden="true">&larr;</span>
                                <span>
                                    {lang === 'id'
                                        ? 'Kembali ke Daftar Promosi'
                                        : 'Back to Promotions'}
                                </span>
                            </Link>

                            <h1 className="mt-3 font-display text-xl font-bold tracking-tight sm:text-2xl">
                                {isEditing
                                    ? lang === 'id'
                                        ? `Edit Promosi: ${promo.title}`
                                        : `Edit Promotion: ${promo.title}`
                                    : lang === 'id'
                                      ? 'Tambah Promosi Baru'
                                      : 'Create New Promotion'}
                            </h1>
                            <p className="mt-1 text-xs text-td-steel sm:text-sm dark:text-td-text-soft">
                                {lang === 'id'
                                    ? 'Promosi aktif akan tampil di pojok kiri bawah beranda dengan robot pet 3D.'
                                    : 'Active promotions appear at the bottom-left corner of the homepage.'}
                            </p>
                        </div>

                        {(errors?.title ||
                            errors?.image ||
                            errors?.cta_url ||
                            clientImageError) && (
                            <div
                                role="alert"
                                className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]"
                            >
                                {clientImageError ||
                                    errors.image ||
                                    errors.cta_url ||
                                    errors.title}
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                            <form
                                onSubmit={handleSubmit}
                                className="space-y-4 rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 xl:col-span-8 dark:border-td-surface dark:bg-td-recessed"
                            >
                                <div>
                                    <label className="block text-xs font-semibold">
                                        {lang === 'id'
                                            ? 'Gambar Promosi (JPG, PNG, WebP, GIF)'
                                            : 'Promo Image (JPG, PNG, WebP, GIF)'}
                                    </label>
                                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                                        <label className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-[#C5D3E6] bg-[#F7FAFE] px-4 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-ink">
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
                                                onChange={(e) => {
                                                    const chosen =
                                                        e.target.files?.[0] ??
                                                        null;
                                                    handleImageSelect(chosen);
                                                    e.target.value = '';
                                                }}
                                                className="sr-only"
                                            />
                                            <span>
                                                {previewUrl
                                                    ? 'Ganti Gambar'
                                                    : 'Unggah Gambar'}
                                            </span>
                                        </label>

                                        {previewUrl && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setImageFile(null);
                                                    setRemoveImage(true);
                                                }}
                                                className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]"
                                            >
                                                Hapus Gambar
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-xs font-semibold">
                                            Badge Label
                                        </label>
                                        <input
                                            type="text"
                                            maxLength={40}
                                            value={badge}
                                            onChange={(e) =>
                                                setBadge(e.target.value)
                                            }
                                            placeholder="PROMO"
                                            className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold">
                                            Judul Promosi *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            maxLength={140}
                                            value={title}
                                            onChange={(e) =>
                                                setTitle(e.target.value)
                                            }
                                            placeholder="Koleksi Aset 3D Studio"
                                            className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="block text-xs font-semibold">
                                            Deskripsi Singkat
                                        </label>
                                        <textarea
                                            rows={3}
                                            maxLength={500}
                                            value={description}
                                            onChange={(e) =>
                                                setDescription(e.target.value)
                                            }
                                            placeholder="Jelaskan promo atau pengumuman singkat..."
                                            className="mt-1.5 w-full rounded-xl border border-[#C5D3E6] bg-white p-3 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold">
                                            Teks Tombol (CTA)
                                        </label>
                                        <input
                                            type="text"
                                            maxLength={60}
                                            value={ctaLabel}
                                            onChange={(e) =>
                                                setCtaLabel(e.target.value)
                                            }
                                            placeholder="Lihat Promo"
                                            className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                    </div>

                                    <div ref={urlDropdownRef} className="relative">
                                        <label className="block text-xs font-semibold">
                                            Link Tujuan (URL)
                                        </label>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setUrlMenuOpen((prev) => !prev)
                                            }
                                            className="mt-1.5 flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#C5D3E6] bg-white px-3 text-left text-sm transition-colors hover:border-td-blue focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        >
                                            <span className="flex min-w-0 items-center gap-2">
                                                <span className="truncate font-medium text-td-canvas dark:text-td-ink">
                                                    {useCustomUrl
                                                        ? 'URL Kustom'
                                                        : matchedPreset
                                                          ? matchedPreset.label
                                                          : ctaUrl ||
                                                            'Pilih halaman tujuan'}
                                                </span>
                                                {ctaUrl && (
                                                    <span className="hidden shrink-0 rounded-md bg-[#EEF5FC] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-td-blue sm:inline-block dark:bg-td-blue/20 dark:text-td-blue-bright">
                                                        {ctaUrl}
                                                    </span>
                                                )}
                                            </span>
                                            <svg
                                                width="14"
                                                height="14"
                                                viewBox="0 0 16 16"
                                                fill="none"
                                                aria-hidden="true"
                                                className={`shrink-0 text-td-steel transition-transform duration-200 ${
                                                    urlMenuOpen
                                                        ? 'rotate-180'
                                                        : ''
                                                }`}
                                            >
                                                <path
                                                    d="M4 6L8 10L12 6"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </button>

                                        {urlMenuOpen && (
                                            <div className="absolute right-0 bottom-full left-0 z-40 mb-1.5 overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-[0_18px_40px_-12px_rgba(24,28,36,0.24)] dark:border-td-steel/70 dark:bg-td-recessed">
                                                <div className="border-b border-[#EDF2F8] p-2 dark:border-td-surface">
                                                    <input
                                                        type="text"
                                                        value={urlSearch}
                                                        onChange={(e) =>
                                                            setUrlSearch(
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Cari halaman atau model 3D..."
                                                        className="h-8 w-full rounded-lg border border-[#DCE4F0] bg-[#F7FAFE] px-2.5 text-xs focus:border-td-blue focus:outline-none dark:border-td-surface dark:bg-td-canvas"
                                                    />
                                                </div>

                                                <div className="max-h-56 overflow-y-auto p-1.5">
                                                    {filteredGroups.map(
                                                        (group) => (
                                                            <div
                                                                key={
                                                                    group.group
                                                                }
                                                                className="mb-1.5 last:mb-0"
                                                            >
                                                                <p className="px-2.5 py-1 text-[10px] font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                                                    {
                                                                        group.group
                                                                    }
                                                                </p>
                                                                <div className="space-y-0.5">
                                                                    {group.items.map(
                                                                        (
                                                                            item,
                                                                        ) => {
                                                                            const isSelected =
                                                                                !useCustomUrl &&
                                                                                ctaUrl ===
                                                                                    item.url;
                                                                            return (
                                                                                <button
                                                                                    key={
                                                                                        item.url
                                                                                    }
                                                                                    type="button"
                                                                                    onClick={() => {
                                                                                        setUseCustomUrl(
                                                                                            false,
                                                                                        );
                                                                                        setCtaUrl(
                                                                                            item.url,
                                                                                        );
                                                                                        setUrlMenuOpen(
                                                                                            false,
                                                                                        );
                                                                                        setUrlSearch(
                                                                                            '',
                                                                                        );
                                                                                    }}
                                                                                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                                                                                        isSelected
                                                                                            ? 'bg-[#EEF5FC] font-semibold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright'
                                                                                            : 'text-td-canvas hover:bg-[#F4F7FB] dark:text-td-ink dark:hover:bg-td-surface'
                                                                                    }`}
                                                                                >
                                                                                    <span className="truncate">
                                                                                        {
                                                                                            item.label
                                                                                        }
                                                                                    </span>
                                                                                    <span className="shrink-0 font-mono text-[10px] text-td-steel dark:text-td-text-soft">
                                                                                        {
                                                                                            item.url
                                                                                        }
                                                                                    </span>
                                                                                </button>
                                                                            );
                                                                        },
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ),
                                                    )}

                                                    <div className="mt-1.5 border-t border-[#EDF2F8] pt-1.5 dark:border-td-surface">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setUseCustomUrl(
                                                                    true,
                                                                );
                                                                setUrlMenuOpen(
                                                                    false,
                                                                );
                                                                setUrlSearch(
                                                                    '',
                                                                );
                                                            }}
                                                            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs font-semibold transition-colors ${
                                                                useCustomUrl
                                                                    ? 'bg-[#EEF5FC] text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright'
                                                                    : 'text-td-steel hover:bg-[#F4F7FB] hover:text-td-canvas dark:text-td-text-soft dark:hover:bg-td-surface dark:hover:text-td-ink'
                                                            }`}
                                                        >
                                                            <span>
                                                                + Tulis URL Kustom
                                                            </span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {(useCustomUrl || !matchedPreset) && (
                                            <input
                                                type="text"
                                                maxLength={255}
                                                value={ctaUrl}
                                                onChange={(e) =>
                                                    setCtaUrl(e.target.value)
                                                }
                                                placeholder="/models/card-2 atau https://..."
                                                className="mt-2 h-9 w-full rounded-xl border border-[#C5D3E6] bg-[#F9FBFE] px-3 text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            />
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                                        <input
                                            type="checkbox"
                                            checked={isActive}
                                            onChange={(e) =>
                                                setIsActive(e.target.checked)
                                            }
                                            className="h-4 w-4 accent-td-blue-bright"
                                        />
                                        <span>
                                            {lang === 'id'
                                                ? 'Aktifkan promosi di halaman utama'
                                                : 'Show promotion on homepage'}
                                        </span>
                                    </label>

                                    <div className="flex items-center gap-2.5">
                                        <Link
                                            href="/superadmin#promo"
                                            className="inline-flex h-10 items-center rounded-xl border border-[#C5D3E6] bg-white px-4 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-ink"
                                        >
                                            Batal
                                        </Link>
                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className="inline-flex h-10 cursor-pointer items-center rounded-xl bg-td-blue-bright px-5 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0] disabled:opacity-60 sm:text-sm"
                                        >
                                            {saving
                                                ? 'Menyimpan...'
                                                : isEditing
                                                  ? 'Simpan Perubahan'
                                                  : 'Simpan Promosi'}
                                        </button>
                                    </div>
                                </div>
                            </form>

                            <aside className="xl:col-span-4">
                                <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                                    <p className="text-[11px] font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                        Pratinjau Pojok Kiri Bawah
                                    </p>

                                    <div className="group relative mt-8 w-[224px]">
                                        <div className="pointer-events-none absolute -top-8 -right-2 z-30">
                                            <PromoRobotPet />
                                        </div>
                                        <div className="relative overflow-hidden rounded-tl-[24px] rounded-tr-lg rounded-br-[24px] rounded-bl-lg border border-[#DCE4F0] bg-white shadow-[0_14px_34px_-10px_rgba(24,28,36,0.25)] dark:border-td-steel/60 dark:bg-td-canvas">
                                            {previewUrl && (
                                                <div
                                                    className="relative aspect-[16/10] w-full overflow-hidden bg-[#181C24]"
                                                    style={{
                                                        clipPath:
                                                            'polygon(0 0, 100% 0, 100% 84%, 0 100%)',
                                                    }}
                                                >
                                                    <img
                                                        src={previewUrl}
                                                        alt={title}
                                                        className="h-full w-full object-cover"
                                                    />
                                                    {badge.trim() && (
                                                        <span className="absolute top-2 left-2.5 rounded-full bg-td-blue-bright px-2 py-0.5 text-[9px] font-bold text-td-canvas shadow-xs">
                                                            {badge.trim()}
                                                        </span>
                                                    )}
                                                </div>
                                            )}

                                            <div className="px-3 pt-2 pb-3">
                                                {!previewUrl &&
                                                    badge.trim() && (
                                                        <span className="mb-1 inline-block rounded-full bg-[#EEF5FC] px-2 py-0.5 text-[9px] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                                            {badge.trim()}
                                                        </span>
                                                    )}
                                                <h3 className="line-clamp-1 font-display text-xs font-bold leading-snug">
                                                    {title.trim() ||
                                                        'Judul Promosi'}
                                                </h3>
                                                {description.trim() && (
                                                    <p className="mt-0.5 line-clamp-2 text-[10px] leading-relaxed text-td-steel dark:text-td-text-soft">
                                                        {description.trim()}
                                                    </p>
                                                )}
                                                {ctaLabel.trim() && (
                                                    <div className="mt-2.5 inline-flex h-7 w-full items-center justify-center gap-1 rounded-full bg-td-blue-bright px-3 text-[11px] font-semibold text-td-canvas">
                                                        <span>
                                                            {ctaLabel.trim()}
                                                        </span>
                                                        <span aria-hidden="true">
                                                            &rarr;
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </aside>
                        </div>
                    </div>
                )}
            </AdminLayout>
        </>
    );
}
