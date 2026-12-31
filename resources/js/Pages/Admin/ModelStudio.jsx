import { Head, Link, router, usePage } from '@inertiajs/react';
import { Suspense, lazy, useEffect, useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import {
    STUDIO_BG_TEMPLATES,
    STUDIO_OBJECT_COLORS,
    STUDIO_OBJECT_FINISHES,
    STUDIO_SOLID_COLORS,
} from '../../utils/studioBackdrop';

const AdminThreeStudio = lazy(
    () => import('../../Components/Admin/AdminThreeStudio'),
);

const TEMPLATE_FILTERS = [
    { id: 'all', label: 'Semua' },
    { id: 'fashion', label: 'Ruang Pakaian' },
    { id: 'room', label: 'Ruang Interior' },
    { id: 'gradient', label: 'Gradien' },
];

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

function buildDefaultConfig() {
    return {
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: 1,
        background: 'transparent',
        objectColor: 'original',
        objectFinish: 'original',
        ambientIntensity: 0.45,
        directionalIntensity: 1.85,
        cameraPosition: { x: 2.4, y: 1.5, z: 2.6 },
        cameraTarget: { x: 0, y: 0, z: 0 },
        animation: {
            defaultClip: null,
            autoplay: true,
            loop: true,
            speed: 1,
        },
    };
}

export default function ModelStudio({ model: initialModel, categories = [] }) {
    const { auth } = usePage().props;
    const [model, setModel] = useState(initialModel);
    const [studioTab, setStudioTab] = useState('transform');
    const [templateFilter, setTemplateFilter] = useState('all');

    const [editTitle, setEditTitle] = useState(initialModel.title || '');
    const [editCategoryId, setEditCategoryId] = useState(
        initialModel.category_id ? String(initialModel.category_id) : '',
    );
    const [editTier, setEditTier] = useState(initialModel.tier || 'free');
    const [editPrice, setEditPrice] = useState(
        String(initialModel.price_value ?? 0),
    );
    const [editDescription, setEditDescription] = useState(
        initialModel.description || '',
    );

    const [viewerConfig, setViewerConfig] = useState(() => ({
        ...buildDefaultConfig(),
        ...(initialModel.viewer_config || {}),
        position: {
            ...buildDefaultConfig().position,
            ...(initialModel.viewer_config?.position || {}),
        },
        rotation: {
            ...buildDefaultConfig().rotation,
            ...(initialModel.viewer_config?.rotation || {}),
        },
        cameraPosition: {
            ...buildDefaultConfig().cameraPosition,
            ...(initialModel.viewer_config?.cameraPosition || {}),
        },
        cameraTarget: {
            ...buildDefaultConfig().cameraTarget,
            ...(initialModel.viewer_config?.cameraTarget || {}),
        },
        animation: {
            ...buildDefaultConfig().animation,
            ...(initialModel.viewer_config?.animation || {}),
        },
    }));

    const [detectedMeta, setDetectedMeta] = useState(
        initialModel.metadata || null,
    );
    const [activeClipName, setActiveClipName] = useState(
        initialModel.viewer_config?.animation?.defaultClip || '',
    );
    const [playbackState, setPlaybackState] = useState(
        initialModel.viewer_config?.animation?.autoplay !== false
            ? 'playing'
            : 'paused',
    );
    const [saving, setSaving] = useState(false);
    const [capturingCamera, setCapturingCamera] = useState(false);
    const [togglingPublish, setTogglingPublish] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [activePreviewGlbUrl, setActivePreviewGlbUrl] = useState(
        initialModel.glb_url,
    );

    useEffect(() => {
        setModel(initialModel);
        setActivePreviewGlbUrl(initialModel.glb_url);
    }, [initialModel]);

    const showMessage = (type, text) => {
        setFeedback({ type, text });
        setTimeout(() => {
            setFeedback((prev) => (prev?.text === text ? null : prev));
        }, 4500);
    };

    const handleDetectedMetadata = (metadata) => {
        setDetectedMeta((prev) => ({
            ...(prev || {}),
            ...metadata,
        }));
        if (
            metadata?.animations?.length > 0 &&
            !viewerConfig?.animation?.defaultClip
        ) {
            const firstClip = metadata.animations[0].name;
            setActiveClipName(firstClip);
            setViewerConfig((prev) => ({
                ...prev,
                animation: {
                    ...prev.animation,
                    defaultClip: firstClip,
                },
            }));
        }
    };

    const handleSaveConfiguration = async () => {
        setSaving(true);
        setFeedback(null);
        try {
            const res = await fetch(`/superadmin/models/${model.db_id}`, {
                method: 'PATCH',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({
                    title: editTitle.trim(),
                    category_id: editCategoryId ? Number(editCategoryId) : null,
                    tier: editTier,
                    price: editTier === 'premium' ? Number(editPrice) || 0 : 0,
                    description: editDescription,
                    metadata: detectedMeta,
                    viewer_config: viewerConfig,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                showMessage(
                    'error',
                    data?.message || 'Gagal menyimpan konfigurasi.',
                );
                return;
            }
            setModel(data.model);
            showMessage('success', data.message);
        } catch {
            showMessage('error', 'Gagal menghubungi server.');
        } finally {
            setSaving(false);
        }
    };

    const handleTogglePublish = async () => {
        setTogglingPublish(true);
        setFeedback(null);
        try {
            await fetch(`/superadmin/models/${model.db_id}`, {
                method: 'PATCH',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({
                    title: editTitle.trim() || model.title,
                    category_id: editCategoryId ? Number(editCategoryId) : null,
                    tier: editTier,
                    price: editTier === 'premium' ? Number(editPrice) || 0 : 0,
                    description: editDescription,
                    metadata: detectedMeta,
                    viewer_config: viewerConfig,
                }),
            });

            const res = await fetch(
                `/superadmin/models/${model.db_id}/toggle-publish`,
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
            setModel(data.model);
            showMessage('success', data.message);
        } catch {
            showMessage('error', 'Gagal mengubah status publikasi.');
        } finally {
            setTogglingPublish(false);
        }
    };

    const handleCaptureCameraAndThumbnail = async ({
        cameraPosition,
        cameraTarget,
        thumbnailBlob,
    }) => {
        const nextConfig = {
            ...viewerConfig,
            cameraPosition,
            cameraTarget,
        };
        setViewerConfig(nextConfig);
        setCapturingCamera(true);
        setFeedback(null);

        try {
            const formData = new FormData();
            formData.append('_method', 'PATCH');
            formData.append(
                'viewer_config[cameraPosition][x]',
                String(cameraPosition.x),
            );
            formData.append(
                'viewer_config[cameraPosition][y]',
                String(cameraPosition.y),
            );
            formData.append(
                'viewer_config[cameraPosition][z]',
                String(cameraPosition.z),
            );
            formData.append(
                'viewer_config[cameraTarget][x]',
                String(cameraTarget.x),
            );
            formData.append(
                'viewer_config[cameraTarget][y]',
                String(cameraTarget.y),
            );
            formData.append(
                'viewer_config[cameraTarget][z]',
                String(cameraTarget.z),
            );
            formData.append(
                'viewer_config[background]',
                String(viewerConfig.background || 'transparent'),
            );
            formData.append(
                'viewer_config[objectColor]',
                String(viewerConfig.objectColor || 'original'),
            );
            formData.append(
                'viewer_config[objectFinish]',
                String(viewerConfig.objectFinish || 'original'),
            );
            formData.append(
                'viewer_config[ambientIntensity]',
                String(viewerConfig.ambientIntensity ?? 0.45),
            );
            formData.append(
                'viewer_config[directionalIntensity]',
                String(viewerConfig.directionalIntensity ?? 1.85),
            );
            if (thumbnailBlob) {
                formData.append(
                    'thumbnail',
                    thumbnailBlob,
                    `${model.slug || 'preview'}-studio.png`,
                );
            }

            const res = await fetch(`/superadmin/models/${model.db_id}`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: formData,
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                showMessage(
                    'error',
                    data?.message ||
                        'Gagal menyimpan posisi kamera & gambar preview.',
                );
                return;
            }

            setModel(data.model);
            showMessage(
                'success',
                thumbnailBlob
                    ? 'Posisi kamera & gambar preview katalog berhasil dibuat tanpa garis grid!'
                    : 'Posisi kamera berhasil disimpan.',
            );
        } catch {
            showMessage(
                'error',
                'Gagal menghubungi server saat menyimpan gambar preview.',
            );
        } finally {
            setCapturingCamera(false);
        }
    };

    const detectedAnimations = detectedMeta?.animations || [];

    return (
        <>
            <Head title={`${model.title} Studio 3D | Superadmin`} />

            <AdminLayout
                user={auth?.user}
                activeSection="models"
                onSelectSection={(sec) => router.visit(`/superadmin#${sec}`)}
                searchQuery=""
                onSearchChange={() => {}}
            >
                {({ lang }) => (
                    <div className="space-y-5">
                        <div>
                            <Link
                                href="/superadmin#models"
                                className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#C5D3E6] bg-white px-3.5 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-steel dark:bg-td-recessed dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                            >
                                <svg
                                    width="14"
                                    height="14"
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
                                <span>
                                    {lang === 'id'
                                        ? 'Kembali ke Daftar 3D Model'
                                        : 'Back to 3D Models'}
                                </span>
                            </Link>
                        </div>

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

                        <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE4F0] pb-4 dark:border-td-surface">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h1 className="font-display text-lg font-bold sm:text-xl">
                                        {model.title}
                                    </h1>
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                            model.is_published
                                                ? 'bg-[#DCFCE7] text-[#166534] dark:bg-[#143324] dark:text-[#86EFAC]'
                                                : 'bg-[#EEF4FB] text-td-steel dark:bg-td-surface dark:text-td-text-soft'
                                        }`}
                                    >
                                        {model.is_published
                                            ? 'Published'
                                            : 'Draft'}
                                    </span>
                                    <span className="rounded-md bg-[#F4F7FB] px-2 py-0.5 text-[11px] font-semibold text-td-steel uppercase dark:bg-td-surface dark:text-td-text">
                                        {model.files_count > 1
                                            ? `${model.files_count} File (${model.formats_list?.join(' · ') || model.source_format})`
                                            : model.source_format}{' '}
                                        &middot; {model.fileSize}
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    {model.is_published && (
                                        <Link
                                            href={`/models/${model.slug}`}
                                            className="inline-flex h-9 items-center rounded-xl border border-[#C5D3E6] bg-[#F4F7FB] px-3 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                                        >
                                            {lang === 'id'
                                                ? 'Lihat di Frontend'
                                                : 'View Live'}
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        disabled={saving}
                                        onClick={handleSaveConfiguration}
                                        className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-td-blue bg-[#EEF5FC] px-3.5 text-xs font-semibold text-td-blue transition-colors hover:bg-td-blue hover:text-white disabled:opacity-50 dark:border-td-blue-bright dark:bg-td-blue/20 dark:text-td-blue-bright dark:hover:bg-td-blue-bright dark:hover:text-td-canvas"
                                    >
                                        {saving
                                            ? 'Menyimpan...'
                                            : 'Simpan Konfigurasi'}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={togglingPublish}
                                        onClick={handleTogglePublish}
                                        className={`inline-flex h-9 cursor-pointer items-center rounded-xl px-4 text-xs font-semibold transition-colors disabled:opacity-50 ${
                                            model.is_published
                                                ? 'border border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]'
                                                : 'bg-td-blue-bright text-td-canvas hover:bg-[#5BA3E0]'
                                        }`}
                                    >
                                        {model.is_published
                                            ? 'Unpublish'
                                            : 'Publish ke Frontend'}
                                    </button>
                                </div>
                            </div>

                            <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-12">
                                <div className="space-y-4 xl:col-span-7">
                                    <Suspense
                                        fallback={
                                            <div className="flex h-[360px] items-center justify-center rounded-2xl border border-[#DCE4F0] bg-[#EDF2F8] text-xs font-semibold text-td-steel sm:h-[430px] dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft">
                                                Memuat Three.js Studio...
                                            </div>
                                        }
                                    >
                                        <AdminThreeStudio
                                            glbUrl={activePreviewGlbUrl}
                                            viewerConfig={viewerConfig}
                                            activeClipName={activeClipName}
                                            playbackState={playbackState}
                                            onDetected={handleDetectedMetadata}
                                            onCaptureCamera={
                                                handleCaptureCameraAndThumbnail
                                            }
                                            lang={lang}
                                        />
                                    </Suspense>

                                    {(capturingCamera ||
                                        model.previewImage) && (
                                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3.5 py-2.5 dark:border-td-surface dark:bg-td-canvas/60">
                                            <div className="flex items-center gap-3">
                                                {model.previewImage && (
                                                    <img
                                                        src={model.previewImage}
                                                        alt={model.title}
                                                        className="h-11 w-14 rounded-lg border border-[#DCE4F0] bg-[#EDF2F8] object-cover dark:border-td-surface dark:bg-td-canvas"
                                                    />
                                                )}
                                                <div>
                                                    <p className="text-xs font-semibold text-td-canvas dark:text-td-ink">
                                                        {capturingCamera
                                                            ? 'Membuat gambar preview katalog...'
                                                            : 'Gambar Preview Katalog Aktif'}
                                                    </p>
                                                    <p className="text-[11px] text-td-steel dark:text-td-text-soft">
                                                        Otomatis tampil di kartu
                                                        halaman depan tanpa
                                                        garis grid.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {(model.files || []).length > 1 && (
                                        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 py-2 dark:border-td-surface dark:bg-td-canvas/60">
                                            <span className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                                Pindah File 3D:
                                            </span>
                                            {(model.files || []).map(
                                                (fileItem, idx) => {
                                                    const isActive =
                                                        Boolean(
                                                            fileItem.preview_glb_url,
                                                        ) &&
                                                        activePreviewGlbUrl ===
                                                            fileItem.preview_glb_url;
                                                    return (
                                                        <button
                                                            key={fileItem.id}
                                                            type="button"
                                                            disabled={
                                                                !fileItem.preview_glb_url
                                                            }
                                                            onClick={() => {
                                                                if (
                                                                    fileItem.preview_glb_url
                                                                ) {
                                                                    setActivePreviewGlbUrl(
                                                                        fileItem.preview_glb_url,
                                                                    );
                                                                }
                                                            }}
                                                            className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                                                isActive
                                                                    ? 'border-td-blue-bright bg-td-blue-bright text-td-canvas'
                                                                    : 'border-[#DCE4F0] bg-white text-td-steel hover:border-td-blue hover:text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-text dark:hover:text-td-ink'
                                                            }`}
                                                        >
                                                            <span>
                                                                File {idx + 1}{' '}
                                                                (
                                                                {
                                                                    fileItem.formatExt
                                                                }
                                                                )
                                                            </span>
                                                        </button>
                                                    );
                                                },
                                            )}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                                        {[
                                            {
                                                label: 'Meshes',
                                                val:
                                                    detectedMeta?.meshCount ??
                                                    '-',
                                            },
                                            {
                                                label: 'Triangles',
                                                val: detectedMeta?.triangles
                                                    ? detectedMeta.triangles.toLocaleString()
                                                    : '-',
                                            },
                                            {
                                                label: 'Materials',
                                                val:
                                                    detectedMeta?.materialCount ??
                                                    '-',
                                            },
                                            {
                                                label: 'Textures',
                                                val:
                                                    detectedMeta?.textureCount ??
                                                    '-',
                                            },
                                            {
                                                label: 'Animations',
                                                val: detectedAnimations.length,
                                            },
                                            {
                                                label: 'Bounds (X×Y×Z)',
                                                val: detectedMeta?.boundingBox
                                                    ? `${detectedMeta.boundingBox.x}×${detectedMeta.boundingBox.y}×${detectedMeta.boundingBox.z}`
                                                    : '-',
                                            },
                                        ].map((stat) => (
                                            <div
                                                key={stat.label}
                                                className="rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 py-2 dark:border-td-surface dark:bg-td-canvas/60"
                                            >
                                                <p className="text-[10px] font-medium text-td-steel dark:text-td-text-soft">
                                                    {stat.label}
                                                </p>
                                                <p className="mt-0.5 truncate text-xs font-bold">
                                                    {stat.val}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex flex-col rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] xl:col-span-5 dark:border-td-surface dark:bg-td-canvas/50">
                                    <div className="flex border-b border-[#DCE4F0] px-2 pt-2 dark:border-td-surface">
                                        {[
                                            {
                                                id: 'transform',
                                                label: 'Info & Transform',
                                            },
                                            {
                                                id: 'lighting',
                                                label: 'Latar & Cahaya',
                                            },
                                            {
                                                id: 'animation',
                                                label: `Animasi (${detectedAnimations.length})`,
                                            },
                                            {
                                                id: 'files',
                                                label: `File (${model.files?.length || 1})`,
                                            },
                                        ].map((tab) => (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                onClick={() =>
                                                    setStudioTab(tab.id)
                                                }
                                                className={`cursor-pointer border-b-2 px-3 py-2 text-xs font-semibold transition-colors ${
                                                    studioTab === tab.id
                                                        ? 'border-td-blue-bright text-td-canvas dark:text-td-ink'
                                                        : 'border-transparent text-td-steel hover:text-td-canvas dark:text-td-text-soft dark:hover:text-td-ink'
                                                }`}
                                            >
                                                {tab.label}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="space-y-4 p-4">
                                        {studioTab === 'transform' && (
                                            <>
                                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                    <div className="sm:col-span-2">
                                                        <label className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                                            Judul Model
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={editTitle}
                                                            onChange={(e) =>
                                                                setEditTitle(
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            className="mt-1 h-9 w-full rounded-lg border border-[#C5D3E6] bg-white px-2.5 text-xs font-medium dark:border-td-steel dark:bg-td-recessed"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                                            Kategori
                                                        </label>
                                                        <select
                                                            value={
                                                                editCategoryId
                                                            }
                                                            onChange={(e) =>
                                                                setEditCategoryId(
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            className="mt-1 h-9 w-full rounded-lg border border-[#C5D3E6] bg-white px-2.5 text-xs font-medium dark:border-td-steel dark:bg-td-recessed"
                                                        >
                                                            <option value="">
                                                                Tanpa Kategori
                                                            </option>
                                                            {categories.map(
                                                                (cat) => (
                                                                    <option
                                                                        key={
                                                                            cat.id
                                                                        }
                                                                        value={
                                                                            cat.id
                                                                        }
                                                                    >
                                                                        {
                                                                            cat.name
                                                                        }
                                                                    </option>
                                                                ),
                                                            )}
                                                        </select>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <div>
                                                            <label className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                                                Tier
                                                            </label>
                                                            <select
                                                                value={editTier}
                                                                onChange={(e) =>
                                                                    setEditTier(
                                                                        e.target
                                                                            .value,
                                                                    )
                                                                }
                                                                className="mt-1 h-9 w-full rounded-lg border border-[#C5D3E6] bg-white px-2 text-xs font-medium dark:border-td-steel dark:bg-td-recessed"
                                                            >
                                                                <option value="free">
                                                                    Gratis
                                                                </option>
                                                                <option value="premium">
                                                                    Premium
                                                                </option>
                                                            </select>
                                                        </div>
                                                        {editTier ===
                                                            'premium' && (
                                                            <div>
                                                                <label className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                                                    Harga (Rp)
                                                                </label>
                                                                <input
                                                                    type="number"
                                                                    min="0"
                                                                    step="1000"
                                                                    value={
                                                                        editPrice
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setEditPrice(
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                    className="mt-1 h-9 w-full rounded-lg border border-[#C5D3E6] bg-white px-2 text-xs font-medium dark:border-td-steel dark:bg-td-recessed"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div>
                                                    <p className="text-[11px] font-bold">
                                                        Position (X, Y, Z)
                                                    </p>
                                                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                                                        {['x', 'y', 'z'].map(
                                                            (axis) => (
                                                                <label
                                                                    key={`pos-${axis}`}
                                                                    className="flex items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-2 py-1 dark:border-td-surface dark:bg-td-recessed"
                                                                >
                                                                    <span className="text-[10px] font-bold text-td-steel uppercase dark:text-td-text-soft">
                                                                        {axis}
                                                                    </span>
                                                                    <input
                                                                        type="number"
                                                                        step="0.1"
                                                                        value={
                                                                            viewerConfig
                                                                                .position[
                                                                                axis
                                                                            ]
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            setViewerConfig(
                                                                                (
                                                                                    prev,
                                                                                ) => ({
                                                                                    ...prev,
                                                                                    position:
                                                                                        {
                                                                                            ...prev.position,
                                                                                            [axis]:
                                                                                                Number(
                                                                                                    e
                                                                                                        .target
                                                                                                        .value,
                                                                                                ) ||
                                                                                                0,
                                                                                        },
                                                                                }),
                                                                            )
                                                                        }
                                                                        className="w-full bg-transparent text-xs font-semibold focus:outline-none"
                                                                    />
                                                                </label>
                                                            ),
                                                        )}
                                                    </div>
                                                </div>

                                                <div>
                                                    <p className="text-[11px] font-bold">
                                                        Rotation (Degrees X, Y,
                                                        Z)
                                                    </p>
                                                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                                                        {['x', 'y', 'z'].map(
                                                            (axis) => (
                                                                <label
                                                                    key={`rot-${axis}`}
                                                                    className="flex items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-2 py-1 dark:border-td-surface dark:bg-td-recessed"
                                                                >
                                                                    <span className="text-[10px] font-bold text-td-steel uppercase dark:text-td-text-soft">
                                                                        {axis}
                                                                    </span>
                                                                    <input
                                                                        type="number"
                                                                        step="5"
                                                                        value={
                                                                            viewerConfig
                                                                                .rotation[
                                                                                axis
                                                                            ]
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            setViewerConfig(
                                                                                (
                                                                                    prev,
                                                                                ) => ({
                                                                                    ...prev,
                                                                                    rotation:
                                                                                        {
                                                                                            ...prev.rotation,
                                                                                            [axis]:
                                                                                                Number(
                                                                                                    e
                                                                                                        .target
                                                                                                        .value,
                                                                                                ) ||
                                                                                                0,
                                                                                        },
                                                                                }),
                                                                            )
                                                                        }
                                                                        className="w-full bg-transparent text-xs font-semibold focus:outline-none"
                                                                    />
                                                                </label>
                                                            ),
                                                        )}
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="flex items-center justify-between text-[11px] font-bold">
                                                        <span>Scale</span>
                                                        <span className="text-td-blue dark:text-td-blue-bright">
                                                            {Number(
                                                                viewerConfig.scale,
                                                            ).toFixed(2)}
                                                            x
                                                        </span>
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min="0.2"
                                                        max="3.5"
                                                        step="0.05"
                                                        value={
                                                            viewerConfig.scale
                                                        }
                                                        onChange={(e) =>
                                                            setViewerConfig(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    scale: Number(
                                                                        e.target
                                                                            .value,
                                                                    ),
                                                                }),
                                                            )
                                                        }
                                                        className="mt-1.5 w-full accent-td-blue-bright"
                                                    />
                                                </div>
                                            </>
                                        )}

                                        {studioTab === 'lighting' && (
                                            <>
                                                <div>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-[11px] font-bold">
                                                            Template Studio &amp; Ruangan ({STUDIO_BG_TEMPLATES.length})
                                                        </p>
                                                        <span className="text-[10px] font-medium text-td-steel dark:text-td-text-soft">
                                                            Ikut terekam di thumbnail
                                                        </span>
                                                    </div>

                                                    {/* Category Filter Pills */}
                                                    <div className="mt-2 flex flex-wrap gap-1">
                                                        {TEMPLATE_FILTERS.map(
                                                            (filter) => (
                                                                <button
                                                                    key={
                                                                        filter.id
                                                                    }
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setTemplateFilter(
                                                                            filter.id,
                                                                        )
                                                                    }
                                                                    className={`cursor-pointer rounded-md px-2 py-1 text-[10px] font-semibold transition-colors ${
                                                                        templateFilter ===
                                                                        filter.id
                                                                            ? 'bg-td-blue-bright text-td-canvas'
                                                                            : 'border border-[#DCE4F0] bg-white text-td-steel hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-text-soft'
                                                                    }`}
                                                                >
                                                                    {
                                                                        filter.label
                                                                    }
                                                                </button>
                                                            ),
                                                        )}
                                                    </div>

                                                    <div className="mt-2 max-h-[280px] space-y-1.5 overflow-y-auto pr-1">
                                                        {STUDIO_BG_TEMPLATES.filter(
                                                            (tpl) =>
                                                                templateFilter ===
                                                                    'all' ||
                                                                tpl.category ===
                                                                    templateFilter,
                                                        ).map((tpl) => {
                                                            const isSelected =
                                                                viewerConfig.background ===
                                                                tpl.id;
                                                            const swatchStyle =
                                                                tpl.kind ===
                                                                'room'
                                                                    ? {
                                                                          background:
                                                                              tpl.previewCss,
                                                                      }
                                                                    : {
                                                                          background: `radial-gradient(circle at 50% 44%, ${tpl.inner} 0%, ${tpl.mid} 55%, ${tpl.outer} 100%)`,
                                                                      };
                                                            return (
                                                                <button
                                                                    key={tpl.id}
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setViewerConfig(
                                                                            (
                                                                                prev,
                                                                            ) => ({
                                                                                ...prev,
                                                                                background:
                                                                                    tpl.id,
                                                                                ambientIntensity:
                                                                                    tpl.ambientIntensity,
                                                                                directionalIntensity:
                                                                                    tpl.directionalIntensity,
                                                                            }),
                                                                        )
                                                                    }
                                                                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border p-2 text-left transition-all ${
                                                                        isSelected
                                                                            ? 'border-td-blue-bright bg-[#EEF5FC] ring-1 ring-td-blue-bright dark:bg-td-blue/20'
                                                                            : 'border-[#DCE4F0] bg-white hover:border-td-blue/60 dark:border-td-surface dark:bg-td-recessed dark:hover:border-td-blue-bright/60'
                                                                    }`}
                                                                >
                                                                    <span
                                                                        className="relative h-9 w-12 shrink-0 overflow-hidden rounded-lg border border-[#C5D3E6]/80 shadow-2xs dark:border-td-steel/60"
                                                                        style={
                                                                            swatchStyle
                                                                        }
                                                                    >
                                                                        {tpl.kind ===
                                                                            'room' && (
                                                                            <span className="absolute inset-x-0 bottom-0 h-[1px] bg-white/40" />
                                                                        )}
                                                                    </span>
                                                                    <div className="min-w-0 flex-1">
                                                                        <div className="flex items-center gap-1.5">
                                                                            <p className="truncate text-xs font-bold text-td-canvas dark:text-td-ink">
                                                                                {
                                                                                    tpl.label
                                                                                }
                                                                            </p>
                                                                            {tpl.kind ===
                                                                                'room' && (
                                                                                <span className="shrink-0 rounded bg-[#E2ECF9] px-1 py-0.5 text-[9px] font-bold text-td-blue dark:bg-td-blue/25 dark:text-td-blue-bright">
                                                                                    3D Room
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                        <p className="truncate text-[10px] text-td-steel dark:text-td-text-soft">
                                                                            {
                                                                                tpl.subtitle
                                                                            }
                                                                        </p>
                                                                    </div>
                                                                    {isSelected && (
                                                                        <span className="shrink-0 rounded-md bg-td-blue-bright px-1.5 py-0.5 text-[9px] font-bold text-td-canvas">
                                                                            Aktif
                                                                        </span>
                                                                    )}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                <div className="border-t border-[#EDF2F8] pt-3 dark:border-td-surface">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <div>
                                                            <p className="text-[11px] font-bold">
                                                                Warna &amp; Material Objek 3D
                                                            </p>
                                                            <p className="text-[10px] text-td-steel dark:text-td-text-soft">
                                                                Ubah warna &amp; tekstur permukaan objek langsung
                                                            </p>
                                                        </div>
                                                        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-2 py-1 text-[10px] font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-ink">
                                                            <input
                                                                type="color"
                                                                value={
                                                                    /^#[0-9A-Fa-f]{6}$/.test(
                                                                        String(
                                                                            viewerConfig.objectColor ||
                                                                                '',
                                                                        ),
                                                                    )
                                                                        ? viewerConfig.objectColor
                                                                        : '#458DCC'
                                                                }
                                                                onChange={(e) =>
                                                                    setViewerConfig(
                                                                        (
                                                                            prev,
                                                                        ) => ({
                                                                            ...prev,
                                                                            objectColor:
                                                                                e.target.value.toUpperCase(),
                                                                        }),
                                                                    )
                                                                }
                                                                className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
                                                            />
                                                            <span>Custom</span>
                                                        </label>
                                                    </div>

                                                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                                                        {STUDIO_OBJECT_COLORS.map(
                                                            (col) => {
                                                                const currentObjColor =
                                                                    String(
                                                                        viewerConfig.objectColor ||
                                                                            'original',
                                                                    ).toUpperCase();
                                                                const isSelected =
                                                                    currentObjColor ===
                                                                    String(
                                                                        col.id,
                                                                    ).toUpperCase();
                                                                return (
                                                                    <button
                                                                        key={
                                                                            col.id
                                                                        }
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setViewerConfig(
                                                                                (
                                                                                    prev,
                                                                                ) => ({
                                                                                    ...prev,
                                                                                    objectColor:
                                                                                        col.id,
                                                                                }),
                                                                            )
                                                                        }
                                                                        className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[10px] font-semibold transition-all ${
                                                                            isSelected
                                                                                ? 'border-td-blue-bright bg-[#EEF5FC] text-td-blue ring-1 ring-td-blue-bright dark:bg-td-blue/20 dark:text-td-blue-bright'
                                                                                : 'border-[#DCE4F0] bg-white text-td-steel hover:border-td-blue/60 dark:border-td-surface dark:bg-td-recessed dark:text-td-text'
                                                                        }`}
                                                                    >
                                                                        <span
                                                                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#C5D3E6]"
                                                                            style={{
                                                                                background:
                                                                                    col.swatch ===
                                                                                    'original'
                                                                                        ? 'conic-gradient(#e2e8f0 0deg 90deg, #94a3b8 90deg 180deg, #475569 180deg 270deg, #f8fafc 270deg 360deg)'
                                                                                        : col.swatch,
                                                                            }}
                                                                        />
                                                                        <span className="truncate">
                                                                            {
                                                                                col.label
                                                                            }
                                                                        </span>
                                                                    </button>
                                                                );
                                                            },
                                                        )}
                                                    </div>

                                                    <div className="mt-2.5 flex flex-wrap gap-1">
                                                        {STUDIO_OBJECT_FINISHES.map(
                                                            (fin) => {
                                                                const activeFin =
                                                                    (viewerConfig.objectFinish ||
                                                                        'original') ===
                                                                    fin.id;
                                                                return (
                                                                    <button
                                                                        key={
                                                                            fin.id
                                                                        }
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setViewerConfig(
                                                                                (
                                                                                    prev,
                                                                                ) => ({
                                                                                    ...prev,
                                                                                    objectFinish:
                                                                                        fin.id,
                                                                                }),
                                                                            )
                                                                        }
                                                                        className={`cursor-pointer rounded-md px-2 py-1 text-[10px] font-semibold transition-colors ${
                                                                            activeFin
                                                                                ? 'bg-td-blue-bright text-td-canvas'
                                                                                : 'border border-[#DCE4F0] bg-white text-td-steel hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-text-soft'
                                                                        }`}
                                                                    >
                                                                        {
                                                                            fin.label
                                                                        }
                                                                    </button>
                                                                );
                                                            },
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="border-t border-[#EDF2F8] pt-3 dark:border-td-surface">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-[11px] font-bold">
                                                            Warna Latar Belakang (Polos)
                                                        </p>
                                                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-2 py-1 text-[10px] font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-ink">
                                                            <input
                                                                type="color"
                                                                value={
                                                                    /^#[0-9A-Fa-f]{6}$/.test(
                                                                        String(
                                                                            viewerConfig.background ||
                                                                                '',
                                                                        ),
                                                                    )
                                                                        ? viewerConfig.background
                                                                        : '#181C24'
                                                                }
                                                                onChange={(e) =>
                                                                    setViewerConfig(
                                                                        (
                                                                            prev,
                                                                        ) => ({
                                                                            ...prev,
                                                                            background:
                                                                                e.target.value.toUpperCase(),
                                                                        }),
                                                                    )
                                                                }
                                                                className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
                                                            />
                                                            <span>
                                                                Pilih Warna Bebas
                                                            </span>
                                                        </label>
                                                    </div>
                                                    <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                                                        {STUDIO_SOLID_COLORS.map(
                                                            (bg) => {
                                                                const isSelected =
                                                                    String(
                                                                        viewerConfig.background ||
                                                                            '',
                                                                    ).toUpperCase() ===
                                                                    String(
                                                                        bg.id,
                                                                    ).toUpperCase();
                                                                return (
                                                                    <button
                                                                        key={
                                                                            bg.id
                                                                        }
                                                                        type="button"
                                                                        title={
                                                                            bg.label
                                                                        }
                                                                        onClick={() =>
                                                                            setViewerConfig(
                                                                                (
                                                                                    prev,
                                                                                ) => ({
                                                                                    ...prev,
                                                                                    background:
                                                                                        bg.id,
                                                                                }),
                                                                            )
                                                                        }
                                                                        className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[10px] font-semibold transition-all ${
                                                                            isSelected
                                                                                ? 'border-td-blue-bright bg-[#EEF5FC] text-td-blue ring-1 ring-td-blue-bright dark:bg-td-blue/20 dark:text-td-blue-bright'
                                                                                : 'border-[#DCE4F0] bg-white text-td-steel hover:border-td-blue/60 dark:border-td-surface dark:bg-td-recessed dark:text-td-text'
                                                                        }`}
                                                                    >
                                                                        <span
                                                                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#C5D3E6]"
                                                                            style={{
                                                                                background:
                                                                                    bg.swatch ===
                                                                                    'transparent'
                                                                                        ? 'repeating-conic-gradient(#cbd5e1 0% 25%, #fff 0% 50%) 50% / 8px 8px'
                                                                                        : bg.swatch,
                                                                            }}
                                                                        />
                                                                        <span className="truncate">
                                                                            {
                                                                                bg.label
                                                                            }
                                                                        </span>
                                                                    </button>
                                                                );
                                                            },
                                                        )}
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="flex items-center justify-between text-[11px] font-bold">
                                                        <span>
                                                            Ambient Light
                                                        </span>
                                                        <span>
                                                            {Number(
                                                                viewerConfig.ambientIntensity,
                                                            ).toFixed(2)}
                                                        </span>
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="3"
                                                        step="0.05"
                                                        value={
                                                            viewerConfig.ambientIntensity
                                                        }
                                                        onChange={(e) =>
                                                            setViewerConfig(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    ambientIntensity:
                                                                        Number(
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        ),
                                                                }),
                                                            )
                                                        }
                                                        className="mt-1.5 w-full accent-td-blue-bright"
                                                    />
                                                </div>

                                                <div>
                                                    <div className="flex items-center justify-between text-[11px] font-bold">
                                                        <span>
                                                            Directional Key
                                                            Light
                                                        </span>
                                                        <span>
                                                            {Number(
                                                                viewerConfig.directionalIntensity,
                                                            ).toFixed(2)}
                                                        </span>
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="5"
                                                        step="0.1"
                                                        value={
                                                            viewerConfig.directionalIntensity
                                                        }
                                                        onChange={(e) =>
                                                            setViewerConfig(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    directionalIntensity:
                                                                        Number(
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        ),
                                                                }),
                                                            )
                                                        }
                                                        className="mt-1.5 w-full accent-td-blue-bright"
                                                    />
                                                </div>

                                                <div className="rounded-xl border border-[#DCE4F0] bg-white p-3 text-[11px] text-td-steel dark:border-td-surface dark:bg-td-recessed dark:text-td-text-soft">
                                                    <p className="font-bold text-td-canvas dark:text-td-ink">
                                                        Saved Camera Position
                                                    </p>
                                                    <p className="mt-1">
                                                        Pos: (
                                                        {
                                                            viewerConfig
                                                                .cameraPosition
                                                                .x
                                                        }
                                                        ,{' '}
                                                        {
                                                            viewerConfig
                                                                .cameraPosition
                                                                .y
                                                        }
                                                        ,{' '}
                                                        {
                                                            viewerConfig
                                                                .cameraPosition
                                                                .z
                                                        }
                                                        ) &middot; Target: (
                                                        {
                                                            viewerConfig
                                                                .cameraTarget.x
                                                        }
                                                        ,{' '}
                                                        {
                                                            viewerConfig
                                                                .cameraTarget.y
                                                        }
                                                        ,{' '}
                                                        {
                                                            viewerConfig
                                                                .cameraTarget.z
                                                        }
                                                        )
                                                    </p>
                                                </div>
                                            </>
                                        )}

                                        {studioTab === 'animation' && (
                                            <>
                                                {detectedAnimations.length >
                                                0 ? (
                                                    <div className="space-y-3.5">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setPlaybackState(
                                                                        playbackState ===
                                                                            'playing'
                                                                            ? 'paused'
                                                                            : 'playing',
                                                                    )
                                                                }
                                                                className="inline-flex h-9 cursor-pointer items-center rounded-lg bg-td-blue-bright px-3.5 text-xs font-semibold text-td-canvas hover:bg-[#5BA3E0]"
                                                            >
                                                                {playbackState ===
                                                                'playing'
                                                                    ? 'Pause'
                                                                    : 'Play'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setPlaybackState(
                                                                        'stopped',
                                                                    )
                                                                }
                                                                className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#C5D3E6] bg-white px-3.5 text-xs font-semibold text-td-canvas dark:border-td-steel dark:bg-td-recessed dark:text-td-ink"
                                                            >
                                                                Stop
                                                            </button>
                                                        </div>

                                                        <div>
                                                            <p className="text-[11px] font-bold">
                                                                Daftar Animasi
                                                                Terdeteksi
                                                            </p>
                                                            <ul className="mt-1.5 max-h-44 space-y-1.5 overflow-y-auto">
                                                                {detectedAnimations.map(
                                                                    (clip) => {
                                                                        const isSelected =
                                                                            (activeClipName ||
                                                                                viewerConfig
                                                                                    .animation
                                                                                    .defaultClip) ===
                                                                            clip.name;
                                                                        return (
                                                                            <li
                                                                                key={
                                                                                    clip.name
                                                                                }
                                                                            >
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => {
                                                                                        setActiveClipName(
                                                                                            clip.name,
                                                                                        );
                                                                                        setPlaybackState(
                                                                                            'playing',
                                                                                        );
                                                                                        setViewerConfig(
                                                                                            (
                                                                                                prev,
                                                                                            ) => ({
                                                                                                ...prev,
                                                                                                animation:
                                                                                                    {
                                                                                                        ...prev.animation,
                                                                                                        defaultClip:
                                                                                                            clip.name,
                                                                                                    },
                                                                                            }),
                                                                                        );
                                                                                    }}
                                                                                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                                                                                        isSelected
                                                                                            ? 'border-td-blue-bright bg-[#EEF5FC] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright'
                                                                                            : 'border-[#DCE4F0] bg-white text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-ink'
                                                                                    }`}
                                                                                >
                                                                                    <span className="truncate">
                                                                                        {
                                                                                            clip.name
                                                                                        }
                                                                                    </span>
                                                                                    <span className="shrink-0 text-[11px] opacity-75">
                                                                                        {
                                                                                            clip.duration
                                                                                        }
                                                                                        s
                                                                                    </span>
                                                                                </button>
                                                                            </li>
                                                                        );
                                                                    },
                                                                )}
                                                            </ul>
                                                        </div>

                                                        <div>
                                                            <div className="flex items-center justify-between text-[11px] font-bold">
                                                                <span>
                                                                    Animation
                                                                    Speed
                                                                </span>
                                                                <span>
                                                                    {Number(
                                                                        viewerConfig
                                                                            .animation
                                                                            .speed,
                                                                    ).toFixed(
                                                                        2,
                                                                    )}
                                                                    x
                                                                </span>
                                                            </div>
                                                            <input
                                                                type="range"
                                                                min="0.25"
                                                                max="3"
                                                                step="0.05"
                                                                value={
                                                                    viewerConfig
                                                                        .animation
                                                                        .speed
                                                                }
                                                                onChange={(e) =>
                                                                    setViewerConfig(
                                                                        (
                                                                            prev,
                                                                        ) => ({
                                                                            ...prev,
                                                                            animation:
                                                                                {
                                                                                    ...prev.animation,
                                                                                    speed: Number(
                                                                                        e
                                                                                            .target
                                                                                            .value,
                                                                                    ),
                                                                                },
                                                                        }),
                                                                    )
                                                                }
                                                                className="mt-1.5 w-full accent-td-blue-bright"
                                                            />
                                                        </div>

                                                        <div className="flex items-center gap-5">
                                                            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={Boolean(
                                                                        viewerConfig
                                                                            .animation
                                                                            .loop,
                                                                    )}
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setViewerConfig(
                                                                            (
                                                                                prev,
                                                                            ) => ({
                                                                                ...prev,
                                                                                animation:
                                                                                    {
                                                                                        ...prev.animation,
                                                                                        loop: e
                                                                                            .target
                                                                                            .checked,
                                                                                    },
                                                                            }),
                                                                        )
                                                                    }
                                                                    className="h-4 w-4 accent-td-blue-bright"
                                                                />
                                                                <span>
                                                                    Loop
                                                                </span>
                                                            </label>

                                                            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={Boolean(
                                                                        viewerConfig
                                                                            .animation
                                                                            .autoplay,
                                                                    )}
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setViewerConfig(
                                                                            (
                                                                                prev,
                                                                            ) => ({
                                                                                ...prev,
                                                                                animation:
                                                                                    {
                                                                                        ...prev.animation,
                                                                                        autoplay:
                                                                                            e
                                                                                                .target
                                                                                                .checked,
                                                                                    },
                                                                            }),
                                                                        )
                                                                    }
                                                                    className="h-4 w-4 accent-td-blue-bright"
                                                                />
                                                                <span>
                                                                    Autoplay
                                                                </span>
                                                            </label>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="rounded-xl border border-dashed border-[#C5D3E6] bg-white px-4 py-8 text-center text-xs text-td-steel dark:border-td-steel dark:bg-td-recessed dark:text-td-text-soft">
                                                        Tidak ada animation clip
                                                        yang terdeteksi pada
                                                        file GLB ini.
                                                    </div>
                                                )}
                                            </>
                                        )}

                                        {studioTab === 'files' && (
                                            <div className="space-y-2.5">
                                                <div className="flex items-center justify-between text-[11px]">
                                                    <span className="font-bold text-td-canvas dark:text-td-ink">
                                                        Daftar File Terlampir (
                                                        {model.files?.length ||
                                                            1}
                                                        )
                                                    </span>
                                                    <span className="font-semibold text-td-steel dark:text-td-text-soft">
                                                        Total: {model.fileSize}
                                                    </span>
                                                </div>

                                                {(model.files || []).map(
                                                    (fileItem) => {
                                                        const isPreviewing =
                                                            Boolean(
                                                                fileItem.preview_glb_url,
                                                            ) &&
                                                            activePreviewGlbUrl ===
                                                                fileItem.preview_glb_url;
                                                        return (
                                                            <div
                                                                key={
                                                                    fileItem.id
                                                                }
                                                                className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#DCE4F0] bg-white p-3 dark:border-td-surface dark:bg-td-recessed"
                                                            >
                                                                <div className="min-w-0 flex-1">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="rounded bg-td-blue-bright/15 px-1.5 py-0.5 text-[10px] font-bold text-td-blue uppercase dark:text-td-blue-bright">
                                                                            {
                                                                                fileItem.formatExt
                                                                            }
                                                                        </span>
                                                                        <p className="truncate text-xs font-semibold">
                                                                            {
                                                                                fileItem.name
                                                                            }
                                                                        </p>
                                                                    </div>
                                                                    <p className="mt-1 text-[11px] text-td-steel dark:text-td-text-soft">
                                                                        {
                                                                            fileItem.size_label
                                                                        }{' '}
                                                                        &middot;{' '}
                                                                        {
                                                                            fileItem.price
                                                                        }
                                                                        {fileItem.is_primary
                                                                            ? ' · Utama'
                                                                            : ''}
                                                                    </p>
                                                                </div>

                                                                {fileItem.preview_glb_url && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setActivePreviewGlbUrl(
                                                                                fileItem.preview_glb_url,
                                                                            )
                                                                        }
                                                                        className={`h-8 cursor-pointer rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${
                                                                            isPreviewing
                                                                                ? 'bg-td-blue-bright text-td-canvas'
                                                                                : 'border border-[#C5D3E6] bg-[#F7FAFE] text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-ink'
                                                                        }`}
                                                                    >
                                                                        {isPreviewing
                                                                            ? 'Sedang Dipreview'
                                                                            : 'Preview 3D'}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        );
                                                    },
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                )}
            </AdminLayout>
        </>
    );
}
