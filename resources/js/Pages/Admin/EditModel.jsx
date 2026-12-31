import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import TextureFolderModal from '../../Components/Admin/TextureFolderModal';
import AdminLayout from '../../Layouts/AdminLayout';
import { readDroppedTextureEntries } from '../../utils/readDroppedFolder';

function formatThousands(raw) {
    const digits = String(raw ?? '').replace(/\D/g, '');
    if (!digits) {
        return '';
    }
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function parseDigits(raw) {
    const digits = String(raw ?? '').replace(/\D/g, '');
    return digits ? Number(digits) : 0;
}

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

export default function EditModel({ model, categories = [] }) {
    const { auth, errors } = usePage().props;
    const meta = model?.metadata && typeof model.metadata === 'object' ? model.metadata : {};
    const initialFiles = Array.isArray(model?.files) ? model.files : [];
    const initialTextures = Array.isArray(meta.texture_files) ? meta.texture_files : [];
    const initialLicenses = Array.isArray(meta.license_files)
        ? meta.license_files
        : meta.license_file
          ? [{ id: 'lic-1', ...meta.license_file }]
          : [];

    const [title, setTitle] = useState(model?.title || '');
    const [categoryId, setCategoryId] = useState(model?.category_id ? String(model.category_id) : '');
    const [description, setDescription] = useState(model?.description || '');
    const [tags, setTags] = useState(
        Array.isArray(meta.tags) ? meta.tags.join(', ') : '',
    );
    const [tier, setTier] = useState(model?.tier === 'free' ? 'free' : 'premium');
    const [priceText, setPriceText] = useState(
        model?.tier === 'premium' ? formatThousands(Math.round(Number(model?.price_value || 0))) : '',
    );
    const [isPublished, setIsPublished] = useState(Boolean(model?.is_published));

    const [blenderVersion, setBlenderVersion] = useState(
        model?.blenderVersion || meta.blenderVersion || 'Blender 4.2+',
    );
    const [textures, setTextures] = useState(model?.textures || meta.textures || '4K PBR');
    const [renderEngine, setRenderEngine] = useState(meta.renderEngine || 'Cycles & Eevee');
    const [licenseType, setLicenseType] = useState(meta.licenseType || 'Royalty-Free Commercial');
    const [uvMapped, setUvMapped] = useState(meta.uvMapped !== false);
    const [rigged, setRigged] = useState(Boolean(meta.rigged));
    const [checklist, setChecklist] = useState(() =>
        Array.isArray(meta.includedFeatures) && meta.includedFeatures.length > 0
            ? meta.includedFeatures
            : [
                  'File aset 3D asli siap pakai',
                  'Tekstur 4K PBR terpasang',
                  'UV Map bersih & rapi',
                  'Royalty-Free Commercial',
              ],
    );

    // Existing & new 3D asset files
    const [existingFiles, setExistingFiles] = useState(initialFiles);
    const [removedFileIds, setRemovedFileIds] = useState([]);
    const [selectedModelIds, setSelectedModelIds] = useState([]);
    const [filePrices, setFilePrices] = useState(() => {
        const init = {};
        for (const f of initialFiles) {
            init[f.id] = formatThousands(Math.round(Number(f.price_value ?? f.price ?? 0)));
        }
        return init;
    });
    const [newModelFiles, setNewModelFiles] = useState([]);

    // Existing & new texture files
    const [existingTextures, setExistingTextures] = useState(initialTextures);
    const [removedTextureIds, setRemovedTextureIds] = useState([]);
    const [selectedTextureIds, setSelectedTextureIds] = useState([]);
    const [newTextureFiles, setNewTextureFiles] = useState([]);
    const [pendingTextureFolder, setPendingTextureFolder] = useState(null);
    const [isDraggingTexture, setIsDraggingTexture] = useState(false);

    // Existing & new license files
    const [existingLicenses, setExistingLicenses] = useState(initialLicenses);
    const [removedLicenseIds, setRemovedLicenseIds] = useState([]);
    const [selectedLicenseIds, setSelectedLicenseIds] = useState([]);
    const [newLicenseFiles, setNewLicenseFiles] = useState([]);

    const [thumbnailFile, setThumbnailFile] = useState(null);
    const [thumbnailPreview, setThumbnailPreview] = useState(model?.previewImage || null);
    const [submitting, setSubmitting] = useState(false);
    const [localError, setLocalError] = useState('');

    const selectedCategoryName =
        categories.find((c) => String(c.id) === String(categoryId))?.name ||
        model?.category ||
        'Kategori';

    const handleThumbnailChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setThumbnailFile(file);
        setThumbnailPreview(URL.createObjectURL(file));
    };

    const handleAddModelFiles = (event) => {
        const list = Array.from(event.target.files ?? []);
        event.target.value = '';
        const allowed = ['blend', 'glb', 'gltf', 'fbx', 'obj', 'stl', 'png'];
        const added = [];
        for (const f of list) {
            const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
            if (!allowed.includes(ext)) {
                setLocalError(`${f.name}: Format aset harus .blend, .glb, .gltf, .fbx, .obj, .stl, atau .png.`);
                continue;
            }
            added.push({
                id: `new-${f.name}-${Math.random().toString(36).slice(2, 7)}`,
                file: f,
                ext,
                price: '10.000',
            });
        }
        if (added.length > 0) {
            setLocalError('');
            setNewModelFiles((prev) => [...prev, ...added]);
        }
    };

    const handleAddTextures = (event, fromFolder = false) => {
        const list = Array.from(event.target.files ?? []);
        event.target.value = '';
        const allowed = ['png', 'jpg', 'jpeg', 'webp', 'tga', 'tif', 'tiff', 'exr', 'hdr', 'zip'];
        const added = [];
        for (const f of list) {
            const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
            if (!allowed.includes(ext)) {
                if (!fromFolder) {
                    setLocalError(`${f.name}: Format tekstur tidak didukung.`);
                }
                continue;
            }
            added.push({
                id: `newtex-${f.name}-${Math.random().toString(36).slice(2, 7)}`,
                file: f,
                ext,
                displayName: f.webkitRelativePath || f.name,
            });
        }
        if (added.length > 0) {
            setLocalError('');
            if (fromFolder) {
                const firstRel = added[0].displayName || '';
                const folderName = firstRel.includes('/')
                    ? firstRel.split('/')[0]
                    : 'Folder Tekstur';
                setPendingTextureFolder({
                    folderName,
                    files: added,
                    skippedCount: list.length - added.length,
                });
            } else {
                setNewTextureFiles((prev) => [...prev, ...added]);
            }
        } else if (fromFolder) {
            setLocalError(
                'Tidak ada file tekstur valid di dalam folder yang dipilih.',
            );
        }
    };

    const handleDropTextureFolder = async (event) => {
        event.preventDefault();
        setIsDraggingTexture(false);
        const { folderName, entries } = await readDroppedTextureEntries(
            event.dataTransfer,
        );
        if (entries.length === 0) return;

        const allowed = ['png', 'jpg', 'jpeg', 'webp', 'tga', 'tif', 'tiff', 'exr', 'hdr', 'zip'];
        const added = [];
        for (const item of entries) {
            const ext = item.file.name.split('.').pop()?.toLowerCase() ?? '';
            if (!allowed.includes(ext)) continue;
            added.push({
                id: `newtex-${item.file.name}-${Math.random().toString(36).slice(2, 7)}`,
                file: item.file,
                ext,
                displayName: item.relativePath || item.file.name,
            });
        }
        if (added.length > 0) {
            setLocalError('');
            setPendingTextureFolder({
                folderName,
                files: added,
                skippedCount: entries.length - added.length,
            });
        } else {
            setLocalError('Tidak ada file tekstur valid di dalam folder yang di-drop.');
        }
    };

    const handleAddLicenses = (event) => {
        const list = Array.from(event.target.files ?? []);
        event.target.value = '';
        const allowed = ['pdf', 'txt', 'md', 'docx'];
        const added = [];
        for (const f of list) {
            const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
            if (!allowed.includes(ext)) {
                setLocalError(`${f.name}: File lisensi harus .pdf, .txt, .md, atau .docx.`);
                continue;
            }
            added.push({
                id: `newlic-${f.name}-${Math.random().toString(36).slice(2, 7)}`,
                file: f,
                ext,
            });
        }
        if (added.length > 0) {
            setLocalError('');
            setNewLicenseFiles((prev) => [...prev, ...added]);
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        setLocalError('');
        setSubmitting(true);

        const formData = new FormData();
        formData.append('title', title.trim());
        if (categoryId) {
            formData.append('category_id', categoryId);
        }
        formData.append('description', description);
        formData.append('tags', tags);
        formData.append('tier', tier);
        formData.append('price', tier === 'premium' ? String(parseDigits(priceText)) : '0');
        formData.append('is_published', isPublished ? '1' : '0');
        formData.append('uv_mapped', uvMapped ? '1' : '0');
        formData.append('rigged', rigged ? '1' : '0');
        formData.append('redirect_to_list', '1');

        formData.append('metadata[blenderVersion]', blenderVersion.trim());
        formData.append('metadata[textures]', textures.trim());
        formData.append('metadata[renderEngine]', renderEngine.trim());
        formData.append('metadata[licenseType]', licenseType.trim());

        checklist
            .map((item) => item.trim())
            .filter(Boolean)
            .forEach((item, idx) => {
                formData.append(`included_features[${idx}]`, item);
            });

        for (const f of existingFiles) {
            const val = tier === 'premium' ? parseDigits(filePrices[f.id]) : 0;
            formData.append(`file_prices[${f.id}]`, String(val));
        }
        removedFileIds.forEach((id, idx) => {
            formData.append(`remove_file_ids[${idx}]`, id);
        });
        newModelFiles.forEach((entry, idx) => {
            formData.append(`new_model_files[${idx}]`, entry.file);
            formData.append(
                `new_file_prices[${idx}]`,
                tier === 'premium' ? String(parseDigits(entry.price)) : '0',
            );
        });

        removedTextureIds.forEach((id, idx) => {
            formData.append(`remove_texture_ids[${idx}]`, id);
        });
        newTextureFiles.forEach((entry, idx) => {
            formData.append(`new_texture_files[${idx}]`, entry.file);
            formData.append(`new_texture_paths[${idx}]`, entry.displayName || entry.file.name);
        });

        removedLicenseIds.forEach((id, idx) => {
            formData.append(`remove_license_ids[${idx}]`, id);
        });
        newLicenseFiles.forEach((entry, idx) => {
            formData.append(`new_license_files[${idx}]`, entry.file);
        });

        if (thumbnailFile) {
            formData.append('thumbnail', thumbnailFile);
        }

        router.post(`/superadmin/models/${model.db_id}`, formData, {
            forceFormData: true,
            onFinish: () => setSubmitting(false),
        });
    };

    const totalActiveModelFiles = existingFiles.length + newModelFiles.length;
    const totalActiveTextures = existingTextures.length + newTextureFiles.length;
    const totalActiveLicenses = existingLicenses.length + newLicenseFiles.length;

    const allModelIds = [
        ...existingFiles.map((f) => f.id),
        ...newModelFiles.map((f) => f.id),
    ];
    const allTextureIds = [
        ...existingTextures.map((t) => t.id),
        ...newTextureFiles.map((t) => t.id),
    ];
    const allLicenseIds = [
        ...existingLicenses.map((l) => l.id),
        ...newLicenseFiles.map((l) => l.id),
    ];

    const handleBulkDeleteModelFiles = () => {
        if (selectedModelIds.length === 0) return;
        const removeSet = new Set(selectedModelIds);
        const remainingCount = allModelIds.filter((id) => !removeSet.has(id)).length;
        if (remainingCount < 1) {
            setLocalError('Minimal 1 file aset 3D harus tetap tersimpan.');
            return;
        }
        setLocalError('');
        const removedExisting = existingFiles
            .filter((f) => removeSet.has(f.id))
            .map((f) => f.id);
        setExistingFiles((prev) => prev.filter((f) => !removeSet.has(f.id)));
        if (removedExisting.length > 0) {
            setRemovedFileIds((prev) => [...prev, ...removedExisting]);
        }
        setNewModelFiles((prev) => prev.filter((f) => !removeSet.has(f.id)));
        setSelectedModelIds([]);
    };

    const handleBulkDeleteTextures = () => {
        if (selectedTextureIds.length === 0) return;
        const removeSet = new Set(selectedTextureIds);
        const removedExisting = existingTextures
            .filter((t) => removeSet.has(t.id))
            .map((t) => t.id);
        setExistingTextures((prev) => prev.filter((t) => !removeSet.has(t.id)));
        if (removedExisting.length > 0) {
            setRemovedTextureIds((prev) => [...prev, ...removedExisting]);
        }
        setNewTextureFiles((prev) => prev.filter((t) => !removeSet.has(t.id)));
        setSelectedTextureIds([]);
    };

    const handleBulkDeleteLicenses = () => {
        if (selectedLicenseIds.length === 0) return;
        const removeSet = new Set(selectedLicenseIds);
        const removedExisting = existingLicenses
            .filter((l) => removeSet.has(l.id))
            .map((l) => l.id);
        setExistingLicenses((prev) => prev.filter((l) => !removeSet.has(l.id)));
        if (removedExisting.length > 0) {
            setRemovedLicenseIds((prev) => [...prev, ...removedExisting]);
        }
        setNewLicenseFiles((prev) => prev.filter((l) => !removeSet.has(l.id)));
        setSelectedLicenseIds([]);
    };

    return (
        <>
            <Head title={`Edit ${model?.title || 'Model 3D'} | Superadmin`} />

            <AdminLayout
                user={auth?.user}
                activeSection="models"
                onSelectSection={(sec) => router.visit(`/superadmin#${sec}`)}
                searchQuery=""
                onSearchChange={() => {}}
            >
                {() => (
                    <div className="space-y-5">
                        {/* Top Header Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE4F0] bg-white px-5 py-4 dark:border-td-surface dark:bg-td-recessed">
                            <div className="flex items-center gap-3.5">
                                <Link
                                    href="/superadmin#models"
                                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] text-td-canvas transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                                    aria-label="Kembali ke daftar model"
                                >
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                        <path
                                            d="M10 3.5L5.5 8L10 12.5"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </Link>
                                <div className="min-w-0">
                                    <h1 className="truncate font-display text-lg font-bold text-td-canvas sm:text-xl dark:text-td-ink">
                                        Edit Model 3D
                                    </h1>
                                    <p className="truncate text-xs text-td-steel dark:text-td-text-soft">
                                        {model?.title} &middot; {totalActiveModelFiles} Aset &middot; {totalActiveTextures} Tekstur &middot; {totalActiveLicenses} Lisensi
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <Link
                                    href={`/models/${model.slug}`}
                                    target="_blank"
                                    className="inline-flex h-9 items-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-3.5 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                                >
                                    Lihat Halaman Publik
                                </Link>
                                <Link
                                    href={`/superadmin/models/${model.db_id}/studio`}
                                    className="inline-flex h-9 items-center rounded-xl border border-[#C5D3E6] bg-white px-3.5 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-ink"
                                >
                                    Buka Studio 3D
                                </Link>
                            </div>
                        </div>

                        {(localError || Object.keys(errors || {}).length > 0) && (
                            <div
                                role="alert"
                                className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                            >
                                {localError || Object.values(errors)[0]}
                            </div>
                        )}

                        <form
                            onSubmit={handleSubmit}
                            className="grid grid-cols-1 gap-5 lg:grid-cols-12"
                        >
                            {/* LEFT COLUMN: Full Editor */}
                            <div className="space-y-5 lg:col-span-8">
                                {/* 1. Informasi Utama */}
                                <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                                    <h2 className="text-sm font-bold text-td-canvas dark:text-td-ink">
                                        1. Informasi Utama
                                    </h2>

                                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                Judul Model *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={title}
                                                onChange={(e) => setTitle(e.target.value)}
                                                className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3.5 text-sm font-medium focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                Kategori
                                            </label>
                                            <select
                                                value={categoryId}
                                                onChange={(e) => setCategoryId(e.target.value)}
                                                className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-sm font-medium focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            >
                                                <option value="">Pilih kategori</option>
                                                {categories.map((cat) => (
                                                    <option key={cat.id} value={cat.id}>
                                                        {cat.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                Deskripsi
                                            </label>
                                            <textarea
                                                rows={3}
                                                value={description}
                                                onChange={(e) => setDescription(e.target.value)}
                                                className="mt-1.5 w-full rounded-xl border border-[#C5D3E6] bg-white p-3.5 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                Tag (pisahkan dengan koma)
                                            </label>
                                            <input
                                                type="text"
                                                value={tags}
                                                onChange={(e) => setTags(e.target.value)}
                                                placeholder="Blender, PBR, Architecture, Modern"
                                                className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3.5 text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            />
                                        </div>
                                    </div>
                                </section>

                                {/* 2. Harga & File Aset 3D */}
                                <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h2 className="text-sm font-bold text-td-canvas dark:text-td-ink">
                                            2. Harga &amp; File Aset 3D ({totalActiveModelFiles})
                                        </h2>
                                        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-td-blue/40 bg-[#EEF5FC] px-3 text-[11px] font-bold text-td-blue hover:bg-td-blue hover:text-white dark:border-td-blue-bright/40 dark:bg-td-blue/20 dark:text-td-blue-bright">
                                            <span>+ Tambah File Aset</span>
                                            <input
                                                type="file"
                                                multiple
                                                accept=".blend,.glb,.gltf,.fbx,.obj,.stl,.png"
                                                onChange={handleAddModelFiles}
                                                className="sr-only"
                                            />
                                        </label>
                                    </div>

                                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                Tipe Aset
                                            </label>
                                            <div className="mt-1.5 grid grid-cols-2 gap-2">
                                                {[
                                                    { id: 'free', label: 'Gratis' },
                                                    { id: 'premium', label: 'Premium' },
                                                ].map((opt) => (
                                                    <button
                                                        key={opt.id}
                                                        type="button"
                                                        onClick={() => setTier(opt.id)}
                                                        className={`h-10 cursor-pointer rounded-xl border text-xs font-bold transition-colors ${
                                                            tier === opt.id
                                                                ? 'border-td-blue-bright bg-[#EEF5FC] text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright'
                                                                : 'border-[#DCE4F0] bg-[#F8FAFD] text-td-steel dark:border-td-surface dark:bg-td-canvas'
                                                        }`}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {tier === 'premium' && (
                                            <div>
                                                <label className="block text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                    Harga Paket Lengkap (Rp)
                                                </label>
                                                <div className="relative mt-1.5">
                                                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-bold text-td-steel">
                                                        Rp
                                                    </span>
                                                    <input
                                                        type="text"
                                                        inputMode="numeric"
                                                        value={priceText}
                                                        onChange={(e) =>
                                                            setPriceText(formatThousands(e.target.value))
                                                        }
                                                        placeholder="40.000"
                                                        className="h-10 w-full rounded-xl border border-[#C5D3E6] bg-white pr-3.5 pl-10 font-mono text-sm font-bold focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-4 space-y-2 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                        {totalActiveModelFiles > 0 && (
                                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6EEF8] bg-[#FAFBFD] px-3 py-2 dark:border-td-surface dark:bg-td-canvas/40">
                                                <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold">
                                                    <input
                                                        type="checkbox"
                                                        checked={
                                                            allModelIds.length > 0 &&
                                                            selectedModelIds.length ===
                                                                allModelIds.length
                                                        }
                                                        onChange={(e) =>
                                                            setSelectedModelIds(
                                                                e.target.checked
                                                                    ? allModelIds
                                                                    : [],
                                                            )
                                                        }
                                                        className="h-3.5 w-3.5 rounded accent-td-blue"
                                                    />
                                                    <span>Pilih Semua ({totalActiveModelFiles})</span>
                                                </label>
                                                {selectedModelIds.length > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={handleBulkDeleteModelFiles}
                                                        className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                                                    >
                                                        Hapus Terpilih ({selectedModelIds.length})
                                                    </button>
                                                )}
                                            </div>
                                        )}

                                        {existingFiles.map((f) => (
                                            <div
                                                key={f.id}
                                                className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] px-3.5 py-2.5 dark:border-td-surface dark:bg-td-canvas/50"
                                            >
                                                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedModelIds.includes(f.id)}
                                                        onChange={(e) =>
                                                            setSelectedModelIds((prev) =>
                                                                e.target.checked
                                                                    ? [...prev, f.id]
                                                                    : prev.filter((id) => id !== f.id),
                                                            )
                                                        }
                                                        className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded accent-td-blue"
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="rounded bg-[#EEF5FC] px-2 py-0.5 font-mono text-[10px] font-bold text-td-blue uppercase dark:bg-td-blue/20 dark:text-td-blue-bright">
                                                                {(f.ext || 'FILE').toUpperCase()}
                                                            </span>
                                                            <span className="truncate text-xs font-semibold">
                                                                {f.name}
                                                            </span>
                                                        </div>
                                                        <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                            {f.size_label}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    {tier === 'premium' && (
                                                        <div className="relative w-32">
                                                            <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[10px] font-bold text-td-steel">
                                                                Rp
                                                            </span>
                                                            <input
                                                                type="text"
                                                                inputMode="numeric"
                                                                value={filePrices[f.id] ?? ''}
                                                                onChange={(e) =>
                                                                    setFilePrices((prev) => ({
                                                                        ...prev,
                                                                        [f.id]: formatThousands(e.target.value),
                                                                    }))
                                                                }
                                                                className="h-8 w-full rounded-lg border border-[#C5D3E6] bg-white pr-2 pl-7 font-mono text-xs font-bold focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-recessed"
                                                            />
                                                        </div>
                                                    )}
                                                    {totalActiveModelFiles > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setExistingFiles((prev) =>
                                                                    prev.filter((item) => item.id !== f.id),
                                                                );
                                                                setRemovedFileIds((prev) => [...prev, f.id]);
                                                            }}
                                                            aria-label={`Hapus ${f.name}`}
                                                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE4F0] bg-white text-xs font-bold text-td-steel hover:border-rose-300 hover:text-rose-600 dark:border-td-surface dark:bg-td-recessed"
                                                        >
                                                            ×
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}

                                        {newModelFiles.map((entry) => (
                                            <div
                                                key={entry.id}
                                                className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-td-blue/40 bg-[#F3F8FE] px-3.5 py-2.5 dark:border-td-blue-bright/40 dark:bg-td-blue/10"
                                            >
                                                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedModelIds.includes(entry.id)}
                                                        onChange={(e) =>
                                                            setSelectedModelIds((prev) =>
                                                                e.target.checked
                                                                    ? [...prev, entry.id]
                                                                    : prev.filter((id) => id !== entry.id),
                                                            )
                                                        }
                                                        className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded accent-td-blue"
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="rounded bg-td-blue-bright px-2 py-0.5 font-mono text-[10px] font-bold text-td-canvas uppercase">
                                                                BARU · .{entry.ext}
                                                            </span>
                                                            <span className="truncate text-xs font-semibold">
                                                                {entry.file.name}
                                                            </span>
                                                        </div>
                                                        <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                            {formatBytes(entry.file.size)}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    {tier === 'premium' && (
                                                        <div className="relative w-32">
                                                            <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[10px] font-bold text-td-steel">
                                                                Rp
                                                            </span>
                                                            <input
                                                                type="text"
                                                                inputMode="numeric"
                                                                value={entry.price}
                                                                onChange={(e) =>
                                                                    setNewModelFiles((prev) =>
                                                                        prev.map((item) =>
                                                                            item.id === entry.id
                                                                                ? {
                                                                                      ...item,
                                                                                      price: formatThousands(
                                                                                          e.target.value,
                                                                                      ),
                                                                                  }
                                                                                : item,
                                                                        ),
                                                                    )
                                                                }
                                                                className="h-8 w-full rounded-lg border border-[#C5D3E6] bg-white pr-2 pl-7 font-mono text-xs font-bold focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-recessed"
                                                            />
                                                        </div>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setNewModelFiles((prev) =>
                                                                prev.filter((item) => item.id !== entry.id),
                                                            )
                                                        }
                                                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE4F0] bg-white text-xs font-bold text-td-steel hover:border-rose-300 hover:text-rose-600 dark:border-td-surface dark:bg-td-recessed"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* 3. Folder Tekstur & File Lisensi */}
                                <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                                    <h2 className="text-sm font-bold text-td-canvas dark:text-td-ink">
                                        3. Folder Tekstur &amp; File Lisensi (Hidden di Card Depan)
                                    </h2>
                                    <p className="mt-0.5 text-xs text-td-steel dark:text-td-text-soft">
                                        Tersedia otomatis untuk diunduh per folder (.zip) oleh pembeli setelah pembayaran lunas.
                                    </p>

                                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        {/* Tekstur */}
                                        <div
                                            onDragOver={(e) => {
                                                e.preventDefault();
                                                setIsDraggingTexture(true);
                                            }}
                                            onDragLeave={() => setIsDraggingTexture(false)}
                                            onDrop={handleDropTextureFolder}
                                            className={`rounded-xl border p-4 transition-colors ${
                                                isDraggingTexture
                                                    ? 'border-td-blue-bright bg-[#EEF5FC] ring-2 ring-td-blue-bright/25 dark:bg-td-blue/15'
                                                    : 'border-[#DCE4F0] bg-[#FAFBFD] dark:border-td-surface dark:bg-td-canvas/40'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-xs font-bold">
                                                    Folder Tekstur ({totalActiveTextures})
                                                </p>
                                                <span className="text-[10px] text-td-steel dark:text-td-text-soft">
                                                    Bisa drag &amp; drop folder
                                                </span>
                                            </div>
                                            <div className="mt-2.5 grid grid-cols-2 gap-2">
                                                <label className="flex h-9 cursor-pointer items-center justify-center rounded-lg border border-dashed border-td-blue/60 bg-white px-2 text-[11px] font-bold text-td-blue hover:bg-[#F5F9FF] dark:bg-td-recessed dark:text-td-blue-bright">
                                                    <span>+ Folder</span>
                                                    <input
                                                        type="file"
                                                        multiple
                                                        webkitdirectory=""
                                                        directory=""
                                                        onChange={(e) => handleAddTextures(e, true)}
                                                        className="sr-only"
                                                    />
                                                </label>
                                                <label className="flex h-9 cursor-pointer items-center justify-center rounded-lg border border-dashed border-[#C5D3E6] bg-white px-2 text-[11px] font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-recessed dark:text-td-ink">
                                                    <span>+ File</span>
                                                    <input
                                                        type="file"
                                                        multiple
                                                        accept=".png,.jpg,.jpeg,.webp,.tga,.tif,.tiff,.exr,.hdr,.zip"
                                                        onChange={(e) => handleAddTextures(e, false)}
                                                        className="sr-only"
                                                    />
                                                </label>
                                            </div>

                                            {totalActiveTextures > 0 && (
                                                <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[#E6EEF8] bg-white px-2.5 py-1.5 dark:border-td-surface dark:bg-td-recessed">
                                                    <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold">
                                                        <input
                                                            type="checkbox"
                                                            checked={
                                                                allTextureIds.length > 0 &&
                                                                selectedTextureIds.length ===
                                                                    allTextureIds.length
                                                            }
                                                            onChange={(e) =>
                                                                setSelectedTextureIds(
                                                                    e.target.checked
                                                                        ? allTextureIds
                                                                        : [],
                                                                )
                                                            }
                                                            className="h-3.5 w-3.5 rounded accent-td-blue"
                                                        />
                                                        <span>Pilih Semua</span>
                                                    </label>
                                                    {selectedTextureIds.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={handleBulkDeleteTextures}
                                                            className="cursor-pointer rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300"
                                                        >
                                                            Hapus ({selectedTextureIds.length})
                                                        </button>
                                                    )}
                                                </div>
                                            )}

                                            <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto">
                                                {existingTextures.map((tex) => (
                                                    <div
                                                        key={tex.id}
                                                        className="flex items-center justify-between gap-2 rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1.5 text-[11px] dark:border-td-surface dark:bg-td-recessed"
                                                    >
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedTextureIds.includes(tex.id)}
                                                                onChange={(e) =>
                                                                    setSelectedTextureIds((prev) =>
                                                                        e.target.checked
                                                                            ? [...prev, tex.id]
                                                                            : prev.filter((id) => id !== tex.id),
                                                                    )
                                                                }
                                                                className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded accent-td-blue"
                                                            />
                                                            <span className="truncate font-medium">
                                                                {tex.relative_path || tex.name}
                                                            </span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setExistingTextures((prev) =>
                                                                    prev.filter((t) => t.id !== tex.id),
                                                                );
                                                                setRemovedTextureIds((prev) => [
                                                                    ...prev,
                                                                    tex.id,
                                                                ]);
                                                            }}
                                                            className="shrink-0 cursor-pointer text-xs font-bold text-td-steel hover:text-rose-600"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                ))}
                                                {newTextureFiles.map((tex) => (
                                                    <div
                                                        key={tex.id}
                                                        className="flex items-center justify-between gap-2 rounded-lg border border-td-blue/40 bg-[#F3F8FE] px-2.5 py-1.5 text-[11px] dark:bg-td-blue/10"
                                                    >
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedTextureIds.includes(tex.id)}
                                                                onChange={(e) =>
                                                                    setSelectedTextureIds((prev) =>
                                                                        e.target.checked
                                                                            ? [...prev, tex.id]
                                                                            : prev.filter((id) => id !== tex.id),
                                                                    )
                                                                }
                                                                className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded accent-td-blue"
                                                            />
                                                            <span className="truncate font-semibold text-td-blue dark:text-td-blue-bright">
                                                                + {tex.displayName}
                                                            </span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setNewTextureFiles((prev) =>
                                                                    prev.filter((t) => t.id !== tex.id),
                                                                )
                                                            }
                                                            className="shrink-0 cursor-pointer text-xs font-bold text-td-steel hover:text-rose-600"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                ))}
                                                {totalActiveTextures === 0 && (
                                                    <p className="py-3 text-center text-[11px] text-td-steel">
                                                        Belum ada file tekstur.
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Lisensi */}
                                        <div className="rounded-xl border border-[#DCE4F0] bg-[#FAFBFD] p-4 dark:border-td-surface dark:bg-td-canvas/40">
                                            <p className="text-xs font-bold">
                                                File Lisensi ({totalActiveLicenses})
                                            </p>
                                            <label className="mt-2.5 flex h-9 cursor-pointer items-center justify-center rounded-lg border border-dashed border-[#C5D3E6] bg-white px-2 text-[11px] font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-recessed dark:text-td-ink">
                                                <span>+ Tambah File Lisensi (.pdf, .txt, .md, .docx)</span>
                                                <input
                                                    type="file"
                                                    multiple
                                                    accept=".pdf,.txt,.md,.docx"
                                                    onChange={handleAddLicenses}
                                                    className="sr-only"
                                                />
                                            </label>

                                            {totalActiveLicenses > 0 && (
                                                <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[#E6EEF8] bg-white px-2.5 py-1.5 dark:border-td-surface dark:bg-td-recessed">
                                                    <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold">
                                                        <input
                                                            type="checkbox"
                                                            checked={
                                                                allLicenseIds.length > 0 &&
                                                                selectedLicenseIds.length ===
                                                                    allLicenseIds.length
                                                            }
                                                            onChange={(e) =>
                                                                setSelectedLicenseIds(
                                                                    e.target.checked
                                                                        ? allLicenseIds
                                                                        : [],
                                                                )
                                                            }
                                                            className="h-3.5 w-3.5 rounded accent-td-blue"
                                                        />
                                                        <span>Pilih Semua</span>
                                                    </label>
                                                    {selectedLicenseIds.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={handleBulkDeleteLicenses}
                                                            className="cursor-pointer rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300"
                                                        >
                                                            Hapus ({selectedLicenseIds.length})
                                                        </button>
                                                    )}
                                                </div>
                                            )}

                                            <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto">
                                                {existingLicenses.map((lic) => (
                                                    <div
                                                        key={lic.id}
                                                        className="flex items-center justify-between gap-2 rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1.5 text-[11px] dark:border-td-surface dark:bg-td-recessed"
                                                    >
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedLicenseIds.includes(lic.id)}
                                                                onChange={(e) =>
                                                                    setSelectedLicenseIds((prev) =>
                                                                        e.target.checked
                                                                            ? [...prev, lic.id]
                                                                            : prev.filter((id) => id !== lic.id),
                                                                    )
                                                                }
                                                                className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded accent-td-blue"
                                                            />
                                                            <span className="truncate font-medium">
                                                                {lic.name}
                                                            </span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setExistingLicenses((prev) =>
                                                                    prev.filter((l) => l.id !== lic.id),
                                                                );
                                                                setRemovedLicenseIds((prev) => [
                                                                    ...prev,
                                                                    lic.id,
                                                                ]);
                                                            }}
                                                            className="shrink-0 cursor-pointer text-xs font-bold text-td-steel hover:text-rose-600"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                ))}
                                                {newLicenseFiles.map((lic) => (
                                                    <div
                                                        key={lic.id}
                                                        className="flex items-center justify-between gap-2 rounded-lg border border-td-blue/40 bg-[#F3F8FE] px-2.5 py-1.5 text-[11px] dark:bg-td-blue/10"
                                                    >
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedLicenseIds.includes(lic.id)}
                                                                onChange={(e) =>
                                                                    setSelectedLicenseIds((prev) =>
                                                                        e.target.checked
                                                                            ? [...prev, lic.id]
                                                                            : prev.filter((id) => id !== lic.id),
                                                                    )
                                                                }
                                                                className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded accent-td-blue"
                                                            />
                                                            <span className="truncate font-semibold text-td-blue dark:text-td-blue-bright">
                                                                + {lic.file.name}
                                                            </span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setNewLicenseFiles((prev) =>
                                                                    prev.filter((l) => l.id !== lic.id),
                                                                )
                                                            }
                                                            className="shrink-0 cursor-pointer text-xs font-bold text-td-steel hover:text-rose-600"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                ))}
                                                {totalActiveLicenses === 0 && (
                                                    <p className="py-3 text-center text-[11px] text-td-steel">
                                                        Belum ada file lisensi.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* 4. Spesifikasi Teknis & Checklist */}
                                <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                                    <h2 className="text-sm font-bold text-td-canvas dark:text-td-ink">
                                        4. Spesifikasi Teknis &amp; Checklist Fitur
                                    </h2>

                                    <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                Versi Software
                                            </label>
                                            <input
                                                type="text"
                                                value={blenderVersion}
                                                onChange={(e) => setBlenderVersion(e.target.value)}
                                                className="mt-1 h-9 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                Tekstur / Material
                                            </label>
                                            <input
                                                type="text"
                                                value={textures}
                                                onChange={(e) => setTextures(e.target.value)}
                                                className="mt-1 h-9 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                Render Engine
                                            </label>
                                            <input
                                                type="text"
                                                value={renderEngine}
                                                onChange={(e) => setRenderEngine(e.target.value)}
                                                className="mt-1 h-9 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                Jenis Lisensi
                                            </label>
                                            <input
                                                type="text"
                                                value={licenseType}
                                                onChange={(e) => setLicenseType(e.target.value)}
                                                className="mt-1 h-9 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-5">
                                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                                            <input
                                                type="checkbox"
                                                checked={uvMapped}
                                                onChange={(e) => setUvMapped(e.target.checked)}
                                                className="h-4 w-4 rounded accent-td-blue"
                                            />
                                            <span>UV Mapped</span>
                                        </label>
                                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                                            <input
                                                type="checkbox"
                                                checked={rigged}
                                                onChange={(e) => setRigged(e.target.checked)}
                                                className="h-4 w-4 rounded accent-td-blue"
                                            />
                                            <span>Rigged</span>
                                        </label>
                                    </div>

                                    <div className="mt-4 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                        <div className="mb-2 flex items-center justify-between">
                                            <p className="text-xs font-bold">
                                                Checklist Fitur Termasuk
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => setChecklist((prev) => [...prev, ''])}
                                                className="cursor-pointer text-xs font-semibold text-td-blue hover:underline dark:text-td-blue-bright"
                                            >
                                                + Tambah Poin
                                            </button>
                                        </div>
                                        <div className="space-y-2">
                                            {checklist.map((item, idx) => (
                                                <div key={idx} className="flex items-center gap-2">
                                                    <input
                                                        type="text"
                                                        value={item}
                                                        onChange={(e) =>
                                                            setChecklist((prev) =>
                                                                prev.map((v, i) =>
                                                                    i === idx ? e.target.value : v,
                                                                ),
                                                            )
                                                        }
                                                        placeholder="Tulis keunggulan aset..."
                                                        className="h-9 flex-1 rounded-xl border border-[#C5D3E6] bg-white px-3 text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setChecklist((prev) =>
                                                                prev.filter((_, i) => i !== idx),
                                                            )
                                                        }
                                                        className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#DCE4F0] text-xs font-bold text-td-steel hover:border-rose-300 hover:text-rose-600 dark:border-td-surface"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </section>
                            </div>

                            {/* RIGHT COLUMN: Sticky Preview, Thumbnail & Save */}
                            <aside className="lg:col-span-4">
                                <div className="space-y-4 rounded-2xl border border-[#DCE4F0] bg-white p-5 lg:sticky lg:top-24 dark:border-td-surface dark:bg-td-recessed">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-sm font-bold">
                                            Pratinjau &amp; Simpan
                                        </h2>
                                        <span className="rounded-full bg-[#EEF5FC] px-2.5 py-0.5 text-[10px] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                            {selectedCategoryName}
                                        </span>
                                    </div>

                                    <div className="overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#EDF2F8] dark:border-td-surface dark:bg-td-canvas">
                                        {thumbnailPreview ? (
                                            <img
                                                src={thumbnailPreview}
                                                alt={title}
                                                className="aspect-[4/3] w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex aspect-[4/3] items-center justify-center text-xs text-td-steel">
                                                Belum ada thumbnail
                                            </div>
                                        )}
                                    </div>

                                    <label className="inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-xl border border-[#C5D3E6] bg-[#F8FAFD] px-3 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-ink">
                                        <span>Ganti Foto Thumbnail</span>
                                        <input
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            onChange={handleThumbnailChange}
                                            className="sr-only"
                                        />
                                    </label>

                                    <div className="rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] p-3.5 dark:border-td-surface dark:bg-td-canvas/50">
                                        <p className="truncate font-display text-sm font-bold">
                                            {title.trim() || 'Judul Model'}
                                        </p>
                                        <p className="mt-0.5 text-xs font-bold text-td-blue dark:text-td-blue-bright">
                                            {tier === 'free'
                                                ? 'Gratis'
                                                : `Rp ${formatThousands(parseDigits(priceText)) || '0'}`}
                                        </p>
                                        <p className="mt-1 text-[11px] text-td-steel dark:text-td-text-soft">
                                            {blenderVersion} &middot; {textures}
                                        </p>
                                    </div>

                                    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#DCE4F0] bg-[#FAFBFD] px-3.5 py-2.5 dark:border-td-surface dark:bg-td-canvas/50">
                                        <input
                                            type="checkbox"
                                            checked={isPublished}
                                            onChange={(e) => setIsPublished(e.target.checked)}
                                            className="h-4 w-4 rounded accent-td-blue"
                                        />
                                        <span className="text-xs font-semibold">
                                            {isPublished
                                                ? 'Published (Tampil di Katalog)'
                                                : 'Draft (Disembunyikan)'}
                                        </span>
                                    </label>

                                    <div className="flex flex-col gap-2 pt-1">
                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-td-blue-bright px-5 text-sm font-bold text-td-canvas transition-colors hover:bg-[#5BA3E0] disabled:opacity-60"
                                        >
                                            {submitting && (
                                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-td-canvas border-t-transparent" />
                                            )}
                                            <span>
                                                {submitting
                                                    ? 'Menyimpan Perubahan...'
                                                    : 'Simpan Perubahan'}
                                            </span>
                                        </button>
                                        <Link
                                            href="/superadmin#models"
                                            className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[#DCE4F0] bg-white px-4 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                                        >
                                            Batal
                                        </Link>
                                    </div>
                                </div>
                            </aside>
                        </form>
                    </div>
                )}
            </AdminLayout>

            <TextureFolderModal
                pendingFolder={pendingTextureFolder}
                onClose={() => setPendingTextureFolder(null)}
                onConfirm={(confirmedFiles) => {
                    setNewTextureFiles((prev) => [...prev, ...confirmedFiles]);
                    setPendingTextureFolder(null);
                }}
            />
        </>
    );
}
