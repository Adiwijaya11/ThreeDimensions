import { Head, Link, router, usePage } from '@inertiajs/react';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import Footer from '../Components/Footer';
import ModelCard from '../Components/ModelCard';
import Navbar from '../Components/Navbar';
import ThreeDChatbot from '../Components/ThreeDChatbot';
import { useCart } from '../hooks/useCart';
import { useLocale } from '../hooks/useLocale';
import { useTheme } from '../hooks/useTheme';

const ThreeViewer = lazy(() => import('../Components/ThreeViewer'));

const VIEW_MODES = [
    { id: 'shaded', labelId: 'Shaded', labelEn: 'Shaded' },
    { id: 'wireframe', labelId: 'Wireframe', labelEn: 'Wireframe' },
    { id: 'clay', labelId: 'Clay', labelEn: 'Clay' },
];

export default function ModelDetail({ modelId }) {
    const { auth } = usePage().props;
    const isAuthenticated = Boolean(auth?.user);
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLocale();

    const [apiModel, setApiModel] = useState(null);
    const [allApiModels, setAllApiModels] = useState([]);
    const [apiLoading, setApiLoading] = useState(true);
    const [apiNotFound, setApiNotFound] = useState(false);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/models', { headers: { Accept: 'application/json' } })
            .then((res) => (res.ok ? res.json() : { data: [] }))
            .then((json) => {
                if (!cancelled && Array.isArray(json?.data)) {
                    setAllApiModels(json.data);
                }
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        let cancelled = false;
        setApiLoading(true);
        setApiNotFound(false);

        fetch(`/api/models/${encodeURIComponent(modelId)}`, {
            headers: { Accept: 'application/json' },
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error('not_found');
                }
                return res.json();
            })
            .then((json) => {
                if (!cancelled) {
                    setApiModel(json?.data ?? null);
                    setApiLoading(false);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setApiModel(null);
                    setApiNotFound(true);
                    setApiLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [modelId]);

    const model = apiModel ?? {
        id: modelId,
        title: apiLoading ? 'Memuat aset...' : 'Aset 3D tidak ditemukan',
        category: '3D Model',
        formatExt: '.glb',
        fileSize: '-',
        tier: 'free',
        price: 'Gratis',
        price_value: 0,
        downloads: '0',
        author: 'Creator',
        authorInitial: 'C',
        polygons: '-',
        blenderVersion: '-',
        textures: '-',
        files: [],
    };
    const modelFiles = Array.isArray(model.files) ? model.files : [];
    const hasMultipleFiles = modelFiles.length > 1;
    const [selectedFileId, setSelectedFileId] = useState('all');

    const selectedFile =
        hasMultipleFiles && selectedFileId !== 'all'
            ? modelFiles.find((f) => f.id === selectedFileId) ?? null
            : null;

    const activePriceValue = selectedFile
        ? Number(selectedFile.price_value ?? 0)
        : Number(model.price_value ?? 0);
    const isFree =
        model.tier === 'free' || (selectedFile ? activePriceValue <= 0 : false);
    const activePriceLabel = isFree
        ? lang === 'id'
            ? 'Gratis'
            : 'Free'
        : selectedFile
          ? selectedFile.price
          : model.price;
    const activeFormatLabel = selectedFile
        ? selectedFile.formatExt
        : hasMultipleFiles
          ? `${modelFiles.length} File`
          : model.formatExt;
    const activePreviewGlbUrl =
        selectedFile?.preview_glb_url ||
        model.previewGlbUrl ||
        model.glb_url;
    const canPreview3D = Boolean(activePreviewGlbUrl);
    const activePreviewImage =
        selectedFile?.ext === 'png' && selectedFile?.url
            ? selectedFile.url
            : model.previewImage;

    const [viewMode, setViewMode] = useState('shaded');
    const [detailTab, setDetailTab] = useState('description');
    const [copiedShare, setCopiedShare] = useState(false);
    const [hasThreeMounted, setHasThreeMounted] = useState(false);
    const [showThreePreview, setShowThreePreview] = useState(false);
    const [isThreeReady, setIsThreeReady] = useState(false);
    const closeThreeTimerRef = useRef(null);
    const [savedIds, setSavedIds] = useState([]);
    const [downloadedNotice, setDownloadedNotice] = useState(false);
    const [loginPromptModel, setLoginPromptModel] = useState(null);
    const [loginPromptAction, setLoginPromptAction] = useState('save');
    const [isClosingLoginPrompt, setIsClosingLoginPrompt] = useState(false);
    const closeLoginTimerRef = useRef(null);
    const { addToCart, removeFromCart, isInCart } = useCart();

    const [ratingSummary, setRatingSummary] = useState({
        average: Number(model.ratingAvg ?? 0),
        count: Number(model.ratingCount ?? 0),
    });
    const [reviews, setReviews] = useState([]);
    const [userRating, setUserRating] = useState(null);
    const [selectedStars, setSelectedStars] = useState(0);
    const [hoverStars, setHoverStars] = useState(0);
    const [isSubmittingRating, setIsSubmittingRating] = useState(false);
    const [ratingFeedback, setRatingFeedback] = useState('');
    const [ratingError, setRatingError] = useState('');

    const openLoginPrompt = (targetModel, actionType = 'save') => {
        if (closeLoginTimerRef.current) {
            clearTimeout(closeLoginTimerRef.current);
            closeLoginTimerRef.current = null;
        }
        setIsClosingLoginPrompt(false);
        setLoginPromptAction(actionType);
        setLoginPromptModel(targetModel);
    };

    const closeLoginPrompt = () => {
        if (!loginPromptModel || isClosingLoginPrompt) {
            return;
        }
        setIsClosingLoginPrompt(true);
        closeLoginTimerRef.current = setTimeout(() => {
            setLoginPromptModel(null);
            setIsClosingLoginPrompt(false);
            closeLoginTimerRef.current = null;
        }, 520);
    };

    useEffect(() => {
        return () => {
            if (closeLoginTimerRef.current) {
                clearTimeout(closeLoginTimerRef.current);
            }
            if (closeThreeTimerRef.current) {
                clearTimeout(closeThreeTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (closeThreeTimerRef.current) {
            clearTimeout(closeThreeTimerRef.current);
            closeThreeTimerRef.current = null;
        }
        setShowThreePreview(false);
        setHasThreeMounted(false);
        setIsThreeReady(false);
        setViewMode('shaded');
        setDetailTab('description');
        setSelectedFileId('all');
        setRatingFeedback('');
        setRatingError('');
    }, [modelId]);

    useEffect(() => {
        let active = true;

        fetch(`/api/models/${encodeURIComponent(modelId)}/ratings`, {
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
            },
        })
            .then((response) => (response.ok ? response.json() : null))
            .then((payload) => {
                if (!active || !payload) {
                    return;
                }
                setRatingSummary({
                    average:
                        typeof payload.average === 'number'
                            ? payload.average
                            : 0,
                    count:
                        typeof payload.count === 'number' ? payload.count : 0,
                });
                setReviews(
                    Array.isArray(payload.reviews) ? payload.reviews : [],
                );
                if (payload.user_rating) {
                    setUserRating(payload.user_rating);
                    setSelectedStars(Number(payload.user_rating.rating ?? 0));
                } else {
                    setUserRating(null);
                    setSelectedStars(0);
                }
            })
            .catch(() => {});

        return () => {
            active = false;
        };
    }, [modelId]);

    const getXsrfToken = () => {
        const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
        if (match) {
            return decodeURIComponent(match[1]);
        }
        return (
            document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content') ?? ''
        );
    };

    const handleSelectStar = (starValue) => {
        if (!isAuthenticated) {
            openLoginPrompt(model, 'rating');
            return;
        }
        setSelectedStars(starValue);
        setRatingError('');
        setRatingFeedback('');
    };

    const handleSubmitRating = async (event) => {
        event.preventDefault();
        if (!isAuthenticated) {
            openLoginPrompt(model, 'rating');
            return;
        }
        if (selectedStars < 1 || selectedStars > 5) {
            setRatingError(
                lang === 'id'
                    ? 'Pilih minimal 1 bintang terlebih dahulu.'
                    : 'Please select at least 1 star.',
            );
            return;
        }

        setIsSubmittingRating(true);
        setRatingError('');
        setRatingFeedback('');

        try {
            const response = await fetch(
                `/models/${encodeURIComponent(modelId)}/ratings`,
                {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-XSRF-TOKEN': getXsrfToken(),
                    },
                    body: JSON.stringify({
                        rating: selectedStars,
                    }),
                },
            );

            if (response.status === 401 || response.status === 419) {
                openLoginPrompt(model, 'rating');
                return;
            }

            const payload = await response.json().catch(() => ({}));
            if (!response.ok) {
                setRatingError(
                    payload?.message ??
                        (lang === 'id'
                            ? 'Gagal menyimpan rating. Silakan coba lagi.'
                            : 'Failed to save rating. Please try again.'),
                );
                return;
            }

            setRatingSummary({
                average:
                    typeof payload.average === 'number'
                        ? payload.average
                        : selectedStars,
                count:
                    typeof payload.count === 'number'
                        ? payload.count
                        : reviews.length + (userRating ? 0 : 1),
            });
            if (payload.user_rating) {
                setUserRating(payload.user_rating);
            }
            if (Array.isArray(payload.reviews)) {
                setReviews(payload.reviews);
            }
            setRatingFeedback(
                lang === 'id'
                    ? userRating
                        ? 'Rating Anda berhasil diperbarui.'
                        : 'Terima kasih! Rating Anda berhasil dikirim.'
                    : userRating
                      ? 'Your rating has been updated.'
                      : 'Thank you! Your rating has been submitted.',
            );
        } catch {
            setRatingError(
                lang === 'id'
                    ? 'Terjadi gangguan jaringan saat mengirim rating.'
                    : 'Network error while submitting rating.',
            );
        } finally {
            setIsSubmittingRating(false);
        }
    };

    const handleToggleThreePreview = () => {
        if (!canPreview3D) {
            return;
        }
        if (closeThreeTimerRef.current) {
            clearTimeout(closeThreeTimerRef.current);
            closeThreeTimerRef.current = null;
        }
        if (!showThreePreview) {
            setHasThreeMounted(true);
            setIsThreeReady(false);
            setShowThreePreview(true);
            return;
        }
        setShowThreePreview(false);
        closeThreeTimerRef.current = setTimeout(() => {
            setHasThreeMounted(false);
            setIsThreeReady(false);
            closeThreeTimerRef.current = null;
        }, 480);
    };

    useEffect(() => {
        if (!loginPromptModel) {
            return;
        }
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                closeLoginPrompt();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [loginPromptModel]);

    const handleToggleSave = (id) => {
        if (!auth?.user) {
            openLoginPrompt(model, 'save');
            return;
        }
        setSavedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
        );
    };

    const ownedFileIds = Array.isArray(model.owned_file_ids)
        ? model.owned_file_ids
        : [];
    const ownsFullBundle = Boolean(model.owns_full_bundle);

    const canDownloadFileDirectly = (fileItem) => {
        if (!fileItem) {
            return false;
        }
        const filePrice = Number(fileItem.price_value ?? 0);
        if (model.tier === 'free' || filePrice <= 0) {
            return true;
        }
        return ownsFullBundle || ownedFileIds.includes(fileItem.id);
    };

    const handleDownloadSingleFile = (fileItem) => {
        const directAllowed = canDownloadFileDirectly(fileItem);
        if (!auth?.user) {
            openLoginPrompt(model, directAllowed ? 'download' : 'buy');
            return;
        }
        if (!directAllowed) {
            router.visit(
                `/models/${encodeURIComponent(model.id)}/checkout?file=${encodeURIComponent(fileItem.id)}`,
            );
            return;
        }
        const downloadUrl =
            fileItem.download_endpoint ||
            `/models/${encodeURIComponent(model.id)}/download?file=${encodeURIComponent(fileItem.id)}`;
        window.location.assign(downloadUrl);
    };

    const handlePrimaryAction = () => {
        if (!auth?.user) {
            openLoginPrompt(model, isFree ? 'download' : 'buy');
            return;
        }
        if (selectedFile && canDownloadFileDirectly(selectedFile)) {
            handleDownloadSingleFile(selectedFile);
            return;
        }
        const query = selectedFile
            ? `?file=${encodeURIComponent(selectedFile.id)}`
            : '';
        router.visit(`/models/${encodeURIComponent(model.id)}/checkout${query}`);
    };

    const inCart = Boolean(auth?.user) && isInCart(model.id);

    const handleCartAction = () => {
        if (!auth?.user) {
            openLoginPrompt(model, 'cart');
            return;
        }
        if (inCart) {
            removeFromCart(model.id);
            return;
        }
        addToCart({
            ...model,
            price: activePriceLabel,
            price_value: activePriceValue,
            formatExt: activeFormatLabel,
        });
    };

    const handleShareModel = async () => {
        if (typeof window === 'undefined') {
            return;
        }
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(window.location.href);
            }
            setCopiedShare(true);
            setTimeout(() => setCopiedShare(false), 2000);
        } catch {
            // Clipboard unavailable
        }
    };

    const isSaved = Boolean(auth?.user) && savedIds.includes(model.id);

    const relatedModels = [
        ...allApiModels.filter(
            (item) => item.id !== model.id && item.category === model.category,
        ),
        ...allApiModels.filter(
            (item) => item.id !== model.id && item.category !== model.category,
        ),
    ].slice(0, 4);

    const licensePackage = model.licensePackage ?? {
        count: 0,
        formats: [],
        size_label: '0 B',
        locked: true,
    };
    const texturePackage = model.texturePackage ?? {
        count: 0,
        formats: [],
        size_label: '0 B',
        locked: true,
    };
    const realFormatsLabel =
        Array.isArray(model.formats_list) && model.formats_list.length > 0
            ? model.formats_list
                  .map((f) => String(f).replace(/^\./, '').toUpperCase())
                  .join(', ')
            : String(model.formatExt || '')
                  .replace(/^\./, '')
                  .toUpperCase() || '-';
    const realRenderEngine =
        model.renderEngine || model.metadata?.renderEngine || null;
    const realBlenderVersion =
        model.blenderVersion || model.metadata?.blenderVersion || null;
    const realTextures = model.textures || model.metadata?.textures || null;
    const realLicenseType =
        model.licenseType || model.metadata?.licenseType || null;
    const realPolygons = model.polygons || model.metadata?.polygons || null;
    const realTags = Array.isArray(model.tags) && model.tags.length > 0
        ? model.tags
        : Array.isArray(model.metadata?.tags)
          ? model.metadata.tags
          : [];

    const specs = [
        {
            label: lang === 'id' ? 'Format' : 'Formats',
            value:
                modelFiles.length > 1
                    ? `${modelFiles.length} Format`
                    : model.formatExt || '-',
        },
        {
            label: lang === 'id' ? 'Ukuran File' : 'File Size',
            value: model.fileSize || '-',
        },
        {
            label: lang === 'id' ? 'Poligon' : 'Topology',
            value: realPolygons || '-',
        },
        {
            label: lang === 'id' ? 'Versi Software' : 'Software',
            value: realBlenderVersion || '-',
        },
    ];

    const autoRealFeatures = [
        modelFiles.length > 0
            ? lang === 'id'
                ? `${modelFiles.length} file aset 3D (${realFormatsLabel}) · ${model.fileSize}`
                : `${modelFiles.length} 3D asset files (${realFormatsLabel}) · ${model.fileSize}`
            : null,
        texturePackage.count > 0
            ? lang === 'id'
                ? `Folder tekstur asli (${texturePackage.count} file · ${texturePackage.size_label}) termasuk di paket pembelian`
                : `Original texture folder (${texturePackage.count} files · ${texturePackage.size_label}) included on purchase`
            : realTextures
              ? lang === 'id'
                  ? `Material & tekstur: ${realTextures}`
                  : `Materials & textures: ${realTextures}`
              : null,
        licensePackage.count > 0
            ? lang === 'id'
                ? `Dokumen lisensi resmi (${licensePackage.count} file ${licensePackage.formats.join('/')}) termasuk di paket pembelian`
                : `Official license document (${licensePackage.count} ${licensePackage.formats.join('/')} file) included on purchase`
            : realLicenseType
              ? lang === 'id'
                  ? `Lisensi: ${realLicenseType}`
                  : `License: ${realLicenseType}`
              : null,
        realRenderEngine
            ? lang === 'id'
                ? `Render Engine: ${realRenderEngine}`
                : `Render Engine: ${realRenderEngine}`
            : null,
    ].filter(Boolean);

    const includedFeatures =
        Array.isArray(model.includedFeatures) &&
        model.includedFeatures.length > 0
            ? model.includedFeatures
            : autoRealFeatures;

    return (
        <div className="min-h-dvh bg-white pb-28 text-td-canvas transition-colors duration-300 sm:pb-0 dark:bg-td-canvas dark:text-td-ink">
            <Head title={model.title} />

            <Navbar
                tierFilter="all"
                onSelectTier={() => router.visit('/')}
                user={auth?.user}
                theme={theme}
                onToggleTheme={toggleTheme}
                lang={lang}
                setLang={setLang}
                alwaysSolid
            />

            {apiLoading ? (
                <main className="mx-auto flex min-h-[60vh] max-w-[1480px] items-center justify-center px-4 pt-28 pb-16">
                    <p className="rounded-full border border-[#DCE4F0] bg-[#F7FAFE] px-5 py-2 text-xs font-semibold text-td-steel dark:border-td-surface dark:bg-td-recessed dark:text-td-text-soft">
                        {lang === 'id'
                            ? 'Memuat data model 3D...'
                            : 'Loading 3D model...'}
                    </p>
                </main>
            ) : apiNotFound ? (
                <main className="mx-auto flex min-h-[60vh] max-w-[1480px] flex-col items-center justify-center px-4 pt-28 pb-16 text-center">
                    <h1 className="font-display text-2xl font-bold">
                        {lang === 'id'
                            ? 'Model 3D Tidak Tersedia'
                            : '3D Model Unavailable'}
                    </h1>
                    <p className="mt-2 max-w-md text-sm text-td-steel dark:text-td-text">
                        {lang === 'id'
                            ? 'Model ini belum dipublikasikan atau sudah dihapus oleh Superadmin.'
                            : 'This model is either unpublished or has been removed.'}
                    </p>
                    <Link
                        href="/"
                        className="mt-5 inline-flex h-11 items-center rounded-xl bg-td-blue-bright px-5 text-sm font-semibold text-td-canvas hover:bg-[#5BA3E0]"
                    >
                        {lang === 'id'
                            ? 'Kembali ke Katalog'
                            : 'Back to Catalog'}
                    </Link>
                </main>
            ) : (
            <main className="mx-auto max-w-[1480px] px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
                {/* Breadcrumb & Mobile Back */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <nav
                        aria-label="Breadcrumb"
                        className="flex min-w-0 items-center gap-2 text-xs font-medium text-td-steel sm:text-sm dark:text-td-text-soft"
                    >
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 font-semibold text-td-canvas transition-colors hover:text-td-blue dark:text-td-ink dark:hover:text-td-blue-bright"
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
                            <span>{lang === 'id' ? 'Beranda' : 'Home'}</span>
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span className="shrink-0">{model.category}</span>
                        <span aria-hidden="true" className="hidden sm:inline">
                            /
                        </span>
                        <span className="hidden truncate text-td-canvas sm:inline dark:text-td-ink">
                            {model.title}
                        </span>
                    </nav>

                    <span className="rounded-full border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-1 text-[11px] font-semibold text-td-steel dark:border-td-surface dark:bg-td-recessed dark:text-td-text-soft">
                        ID: {model.id}
                    </span>
                </div>

                {/* Main 2-Column Detail Layout */}
                <div className="mt-5 grid grid-cols-1 gap-6 lg:mt-7 lg:grid-cols-12 lg:gap-8">
                    {/* Left Column: 3D Preview Stage + Specs + Description */}
                    <div className="space-y-5 lg:col-span-7 lg:space-y-6">
                        <div className="overflow-hidden rounded-none border border-[#DCE4F0] bg-[#EDF2F8] dark:border-td-surface dark:bg-td-recessed">
                            <div className="relative aspect-[4/3] w-full sm:aspect-[16/10]">
                                {/* Top Badges */}
                                <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
                                    <span className="rounded-lg border border-[#DCE4F0] bg-white/90 px-2.5 py-1 text-xs font-semibold text-td-canvas backdrop-blur-xs dark:border-td-steel/60 dark:bg-td-surface/90 dark:text-td-ink">
                                        {model.formatExt} &middot;{' '}
                                        {model.fileSize}
                                    </span>

                                    <span
                                        className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                                            isFree
                                                ? 'border border-[#DCE4F0] bg-white/90 text-td-canvas dark:border-td-steel/60 dark:bg-td-surface/90 dark:text-td-ink'
                                                : 'bg-td-blue-bright text-td-canvas'
                                        }`}
                                    >
                                        {isFree
                                            ? lang === 'id'
                                                ? 'Gratis'
                                                : 'Free'
                                            : model.price}
                                    </span>
                                </div>

                                {/* Static Preview Layer (smoothly cross-fades with 3D viewport) */}
                                <div
                                    onClick={() => {
                                        if (canPreview3D && !showThreePreview) {
                                            handleToggleThreePreview();
                                        }
                                    }}
                                    className={`absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                        showThreePreview && isThreeReady
                                            ? 'pointer-events-none scale-[0.985] opacity-0'
                                            : canPreview3D
                                              ? 'cursor-pointer scale-100 opacity-100'
                                              : 'scale-100 opacity-100'
                                    }`}
                                >
                                    {activePreviewImage ? (
                                        <img
                                            src={activePreviewImage}
                                            alt={model.title}
                                            className={`h-full w-full object-cover transition-all duration-300 ${
                                                viewMode === 'clay'
                                                    ? 'brightness-105 contrast-125 grayscale sepia-[.12]'
                                                    : viewMode === 'wireframe'
                                                      ? 'brightness-75 contrast-150 saturate-0'
                                                      : ''
                                            }`}
                                        />
                                    ) : (
                                        <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center">
                                            <div
                                                className={`flex h-16 w-16 items-center justify-center rounded-none border border-dashed transition-colors sm:h-20 sm:w-20 ${
                                                    viewMode === 'clay'
                                                        ? 'border-td-steel/60 bg-white/60 text-td-slate-mid dark:bg-td-surface/60 dark:text-td-ink'
                                                        : 'border-[#B7C6DA] text-td-steel dark:border-td-steel dark:text-td-text-soft'
                                                }`}
                                            >
                                                <svg
                                                    width="32"
                                                    height="32"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    aria-hidden="true"
                                                >
                                                    <polygon
                                                        points="12,3 20.5,7.8 20.5,16.2 12,21 3.5,16.2 3.5,7.8"
                                                        stroke="currentColor"
                                                        strokeWidth="1.5"
                                                        strokeLinejoin="round"
                                                    />
                                                    <path
                                                        d="M3.5 7.8L12 12.5L20.5 7.8M12 12.5V21"
                                                        stroke="currentColor"
                                                        strokeWidth="1.5"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </div>
                                            <p className="mt-3 text-xs font-semibold tracking-wide text-td-steel sm:text-sm dark:text-td-text-soft">
                                                [3D Preview &middot;{' '}
                                                {viewMode
                                                    .charAt(0)
                                                    .toUpperCase() +
                                                    viewMode.slice(1)}
                                                ]
                                            </p>
                                        </div>
                                    )}

                                    {/* Viewport Overlay Passes (static preview only) */}
                                    {viewMode === 'wireframe' && (
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-0 z-10 bg-[#1B3352]/35 mix-blend-multiply dark:bg-[#1B3352]/45"
                                            style={{
                                                backgroundImage:
                                                    'linear-gradient(to right, rgba(69, 141, 204, 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(69, 141, 204, 0.35) 1px, transparent 1px)',
                                                backgroundSize: '20px 20px',
                                            }}
                                        />
                                    )}
                                    {viewMode === 'clay' && (
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-0 z-10 bg-[#E6DFD5]/25 mix-blend-multiply dark:bg-[#9BA7BD]/15"
                                        />
                                    )}
                                </div>

                                {/* Lazy Three.js Canvas Layer (mounted only when real GLB URL exists) */}
                                {hasThreeMounted && canPreview3D && (
                                    <div
                                        className={`absolute inset-0 z-10 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                            showThreePreview && isThreeReady
                                                ? 'scale-100 opacity-100'
                                                : 'pointer-events-none scale-[1.015] opacity-0'
                                        }`}
                                    >
                                        <Suspense fallback={null}>
                                            <ThreeViewer
                                                key={activePreviewGlbUrl}
                                                previewGlbUrl={
                                                    activePreviewGlbUrl
                                                }
                                                viewerConfig={
                                                    model.viewer_config
                                                }
                                                viewMode={viewMode}
                                                theme={theme}
                                                onReady={() =>
                                                    setIsThreeReady(true)
                                                }
                                            />
                                        </Suspense>
                                    </div>
                                )}

                                {/* Subtle loading pill while Three.js chunk initializes */}
                                {showThreePreview && !isThreeReady && (
                                    <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex -translate-y-1/2 justify-center">
                                        <span className="rounded-full border border-[#DCE4F0] bg-white/90 px-4 py-1.5 text-xs font-semibold text-td-canvas shadow-sm backdrop-blur-md dark:border-td-steel/70 dark:bg-td-surface/90 dark:text-td-ink">
                                            {lang === 'id'
                                                ? 'Memuat pratinjau 3D...'
                                                : 'Loading 3D preview...'}
                                        </span>
                                    </div>
                                )}

                                {/* Subtle orbit/zoom hint when 3D is active */}
                                {showThreePreview && isThreeReady && (
                                    <div className="pointer-events-none absolute top-14 left-3 z-20 hidden sm:block">
                                        <span className="rounded-full border border-[#DCE4F0]/80 bg-white/80 px-2.5 py-1 text-[10px] font-medium text-td-steel backdrop-blur-xs dark:border-td-steel/50 dark:bg-td-surface/75 dark:text-td-text-soft">
                                            {lang === 'id'
                                                ? 'Drag: Putar · Scroll: Zoom · Klik 2x: Reset'
                                                : 'Drag: Orbit · Scroll: Zoom · Double-click: Reset'}
                                        </span>
                                    </div>
                                )}

                                {/* Bottom Viewport Mode Switcher + On-Demand 3D Toggle */}
                                <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 sm:inset-x-4 sm:bottom-4">
                                    {canPreview3D ? (
                                        <button
                                            type="button"
                                            onClick={handleToggleThreePreview}
                                            className={`pointer-events-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold shadow-sm backdrop-blur-xs transition-all duration-300 active:scale-95 sm:h-9 sm:px-3.5 sm:text-xs ${
                                                showThreePreview
                                                    ? 'border-td-blue-bright bg-td-blue-bright text-td-canvas hover:bg-[#5BA3E0]'
                                                    : 'border-[#DCE4F0] bg-white/95 text-td-canvas hover:border-td-blue hover:text-td-blue dark:border-td-steel/70 dark:bg-td-surface/95 dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright'
                                            }`}
                                        >
                                            <svg
                                                width="14"
                                                height="14"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                aria-hidden="true"
                                            >
                                                <polygon
                                                    points="12,3 20.5,7.8 20.5,16.2 12,21 3.5,16.2 3.5,7.8"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                    strokeLinejoin="round"
                                                />
                                                <path
                                                    d="M3.5 7.8L12 12.5L20.5 7.8M12 12.5V21"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                            <span>
                                                {showThreePreview
                                                    ? lang === 'id'
                                                        ? 'Tutup 3D'
                                                        : 'Close 3D'
                                                    : lang === 'id'
                                                      ? 'Buka Preview 3D'
                                                      : 'Open 3D Preview'}
                                            </span>
                                        </button>
                                    ) : (
                                        <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-white/90 px-3 text-[11px] font-semibold text-td-steel backdrop-blur-xs sm:h-9 sm:px-3.5 sm:text-xs dark:border-td-steel/60 dark:bg-td-surface/90 dark:text-td-text-soft">
                                            {lang === 'id'
                                                ? 'Preview 3D Terkunci · Tersedia Setelah Pembelian'
                                                : '3D Preview Locked · Available After Purchase'}
                                        </span>
                                    )}

                                    {showThreePreview && (
                                        <div
                                            role="group"
                                            aria-label={
                                                lang === 'id'
                                                    ? 'Mode pratinjau 3D'
                                                    : '3D preview mode'
                                            }
                                            className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-[#DCE4F0] bg-white/95 p-1 shadow-sm backdrop-blur-xs transition-all duration-300 dark:border-td-steel/70 dark:bg-td-surface/95"
                                        >
                                            {VIEW_MODES.map((mode) => {
                                                const active =
                                                    viewMode === mode.id;
                                                return (
                                                    <button
                                                        key={mode.id}
                                                        type="button"
                                                        onClick={() =>
                                                            setViewMode(mode.id)
                                                        }
                                                        aria-pressed={active}
                                                        className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors sm:px-3.5 sm:text-xs ${
                                                            active
                                                                ? 'bg-td-blue-bright text-td-canvas'
                                                                : 'text-td-steel hover:text-td-canvas dark:text-td-text-soft dark:hover:text-td-ink'
                                                        }`}
                                                    >
                                                        {lang === 'id'
                                                            ? mode.labelId
                                                            : mode.labelEn}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* 4-Card Technical Specs */}
                        {hasMultipleFiles && (
                            <div className="flex flex-wrap items-center gap-2 rounded-none border border-[#DCE4F0] bg-[#F7FAFE] px-3.5 py-2.5 dark:border-td-surface dark:bg-td-recessed">
                                <span className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                    {lang === 'id'
                                        ? 'Pindah Preview File:'
                                        : 'Switch Preview File:'}
                                </span>
                                {modelFiles.map((fileItem, idx) => {
                                    const isActive = selectedFile
                                        ? selectedFile.id === fileItem.id
                                        : fileItem.is_primary;
                                    return (
                                        <button
                                            key={fileItem.id}
                                            type="button"
                                            onClick={() => {
                                                setSelectedFileId(fileItem.id);
                                                if (fileItem.ext === 'png') {
                                                    setShowThreePreview(false);
                                                    setIsThreeReady(false);
                                                } else {
                                                    setIsThreeReady(false);
                                                }
                                            }}
                                            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition-colors ${
                                                isActive
                                                    ? 'border-td-blue-bright bg-td-blue-bright text-td-canvas'
                                                    : 'border-[#DCE4F0] bg-white text-td-steel hover:border-td-blue hover:text-td-canvas dark:border-td-surface dark:bg-td-canvas dark:text-td-text dark:hover:text-td-ink'
                                            }`}
                                        >
                                            <span>
                                                File {idx + 1} (
                                                {fileItem.formatExt})
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {specs.map((spec) => (
                                <div
                                    key={spec.label}
                                    className="rounded-xl border border-[#DCE4F0] bg-[#F6F9FD] px-3.5 py-3 dark:border-td-surface dark:bg-td-recessed"
                                >
                                    <p className="text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                                        {spec.label}
                                    </p>
                                    <p className="mt-1 truncate text-sm font-bold text-td-canvas dark:text-td-ink">
                                        {spec.value}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* Tabbed Asset Information Card */}
                        <section
                            aria-labelledby="model-desc-heading"
                            className="overflow-hidden rounded-none border border-[#DCE4F0] bg-white dark:border-td-surface dark:bg-td-recessed"
                        >
                            <div
                                role="tablist"
                                aria-label={
                                    lang === 'id'
                                        ? 'Detail informasi aset'
                                        : 'Asset detail tabs'
                                }
                                className="flex border-b border-[#DCE4F0] bg-[#F7FAFE] px-2 pt-2 dark:border-td-surface dark:bg-td-canvas/60"
                            >
                                {[
                                    {
                                        id: 'description',
                                        label:
                                            lang === 'id'
                                                ? 'Deskripsi'
                                                : 'Description',
                                    },
                                    {
                                        id: 'specs',
                                        label:
                                            lang === 'id'
                                                ? 'Mesh & Material'
                                                : 'Mesh & Materials',
                                    },
                                    {
                                        id: 'license',
                                        label:
                                            lang === 'id'
                                                ? 'Paket & Lisensi'
                                                : 'Package & License',
                                    },
                                ].map((tab) => {
                                    const active = detailTab === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() => setDetailTab(tab.id)}
                                            className={`cursor-pointer border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                                                active
                                                    ? 'border-td-blue-bright text-td-canvas dark:text-td-ink'
                                                    : 'border-transparent text-td-steel hover:text-td-canvas dark:text-td-text-soft dark:hover:text-td-ink'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="p-5 sm:p-6">
                                {detailTab === 'description' && (
                                    <div>
                                        <h2
                                            id="model-desc-heading"
                                            className="font-display text-base font-bold text-td-canvas sm:text-lg dark:text-td-ink"
                                        >
                                            {lang === 'id'
                                                ? 'Tentang Model Ini'
                                                : 'About This Model'}
                                        </h2>
                                        <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-td-steel dark:text-td-text">
                                            {(lang === 'id'
                                                ? model.descriptionId
                                                : model.descriptionEn) ||
                                                model.description ||
                                                (lang === 'id'
                                                    ? 'Belum ada deskripsi tambahan untuk aset ini.'
                                                    : 'No additional description provided for this asset.')}
                                        </p>

                                        <div className="mt-4 flex flex-wrap gap-2">
                                            {Array.from(
                                                new Set(
                                                    [
                                                        model.category,
                                                        ...(Array.isArray(
                                                            model.formats_list,
                                                        )
                                                            ? model.formats_list
                                                            : [
                                                                  model.formatExt,
                                                              ]),
                                                        realTextures,
                                                        realRenderEngine,
                                                        ...realTags,
                                                    ].filter(Boolean),
                                                ),
                                            ).map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="rounded-full border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-1 text-xs font-medium text-td-steel dark:border-td-surface dark:bg-td-surface dark:text-td-text"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {detailTab === 'specs' && (
                                    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {[
                                            {
                                                k:
                                                    lang === 'id'
                                                        ? 'Format Tersedia'
                                                        : 'Available Formats',
                                                v: realFormatsLabel,
                                            },
                                            {
                                                k:
                                                    lang === 'id'
                                                        ? 'Total Ukuran Aset'
                                                        : 'Total Asset Size',
                                                v: model.fileSize || '-',
                                            },
                                            {
                                                k:
                                                    lang === 'id'
                                                        ? 'Geometri / Poligon'
                                                        : 'Geometry / Polygons',
                                                v: realPolygons || '-',
                                            },
                                            {
                                                k:
                                                    lang === 'id'
                                                        ? 'Material & Tekstur'
                                                        : 'Materials & Textures',
                                                v:
                                                    realTextures ||
                                                    (texturePackage.count > 0
                                                        ? `${texturePackage.count} file (${texturePackage.size_label})`
                                                        : '-'),
                                            },
                                            {
                                                k:
                                                    lang === 'id'
                                                        ? 'Render Engine'
                                                        : 'Render Engine',
                                                v: realRenderEngine || '-',
                                            },
                                            {
                                                k:
                                                    lang === 'id'
                                                        ? 'Versi Software'
                                                        : 'Software Version',
                                                v: realBlenderVersion || '-',
                                            },
                                        ].map((row) => (
                                            <div
                                                key={row.k}
                                                className="rounded-xl border border-[#EDF2F8] bg-[#F8FAFD] px-3.5 py-2.5 dark:border-td-surface dark:bg-td-canvas/60"
                                            >
                                                <dt className="text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                                                    {row.k}
                                                </dt>
                                                <dd className="mt-0.5 text-xs font-bold text-td-canvas sm:text-sm dark:text-td-ink">
                                                    {row.v}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                )}

                                {detailTab === 'license' && (
                                    <div className="space-y-4">
                                        {/* Real Uploaded 3D Files */}
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-xs font-bold tracking-wide text-td-steel uppercase dark:text-td-text-soft">
                                                    {lang === 'id'
                                                        ? `File Model 3D (${modelFiles.length})`
                                                        : `3D Model Files (${modelFiles.length})`}
                                                </p>
                                                <span className="text-xs font-semibold text-td-canvas dark:text-td-ink">
                                                    {model.fileSize}
                                                </span>
                                            </div>
                                            <div className="space-y-1.5">
                                                {modelFiles.map((fileItem) => (
                                                    <div
                                                        key={fileItem.id}
                                                        className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-3.5 py-2.5 dark:border-td-surface dark:bg-td-canvas/60"
                                                    >
                                                        <div className="flex min-w-0 items-center gap-2.5">
                                                            <span className="shrink-0 rounded-md bg-[#EEF5FC] px-2 py-0.5 font-mono text-[10px] font-bold text-td-blue uppercase dark:bg-td-surface dark:text-td-blue-bright">
                                                                {(
                                                                    fileItem.ext ||
                                                                    'FILE'
                                                                ).toUpperCase()}
                                                            </span>
                                                            <span className="truncate text-xs font-semibold text-td-canvas dark:text-td-ink">
                                                                {fileItem.name}
                                                            </span>
                                                        </div>
                                                        <span className="shrink-0 font-mono text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                                            {fileItem.size_label}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Real Uploaded Texture Folder (Locked until purchase) */}
                                        {texturePackage.count > 0 && (
                                            <div className="flex flex-col gap-2.5 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-td-surface dark:bg-td-canvas/60">
                                                <div className="flex min-w-0 items-start gap-3">
                                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE4F0] bg-white text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-ink">
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                                            <rect x="4" y="11" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
                                                            <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                                        </svg>
                                                    </span>
                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <p className="text-xs font-bold text-td-canvas sm:text-sm dark:text-td-ink">
                                                                {lang === 'id'
                                                                    ? 'Folder Tekstur PBR'
                                                                    : 'PBR Texture Folder'}
                                                            </p>
                                                            <span className="rounded-md bg-td-canvas px-1.5 py-0.5 text-[10px] font-bold text-white dark:bg-td-ink dark:text-td-canvas">
                                                                {texturePackage.count} file
                                                            </span>
                                                        </div>
                                                        <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                            {lang === 'id'
                                                                ? 'Terkunci · Otomatis didapat dalam paket pembelian (unduh folder .zip).'
                                                                : 'Locked · Included automatically in your purchase package (.zip folder).'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="w-fit shrink-0 rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-ink">
                                                    {texturePackage.size_label}
                                                </span>
                                            </div>
                                        )}

                                        {/* Real Uploaded License Files (Locked until purchase) */}
                                        <div className="flex flex-col gap-2.5 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-td-surface dark:bg-td-canvas/60">
                                            <div className="flex min-w-0 items-start gap-3">
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE4F0] bg-white text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-ink">
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                                        <rect x="4" y="11" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
                                                        <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                                    </svg>
                                                </span>
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <p className="text-xs font-bold text-td-canvas sm:text-sm dark:text-td-ink">
                                                            {licensePackage.count > 0
                                                                ? lang === 'id'
                                                                    ? `Dokumen Lisensi Resmi (${licensePackage.count} file)`
                                                                    : `Official License Document (${licensePackage.count} files)`
                                                                : realLicenseType ||
                                                                  (lang === 'id'
                                                                      ? 'Lisensi Standar Aset'
                                                                      : 'Standard Asset License')}
                                                        </p>
                                                        {licensePackage.formats.length > 0 && (
                                                            <span className="rounded-md bg-[#EEF5FC] px-1.5 py-0.5 font-mono text-[10px] font-bold text-td-blue dark:bg-td-surface dark:text-td-blue-bright">
                                                                {licensePackage.formats.join(' · ')}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                        {licensePackage.count > 0
                                                            ? lang === 'id'
                                                                ? 'File lisensi tidak dapat dilihat sebelum pembelian — otomatis didapat di paket pembelian.'
                                                                : 'License file cannot be previewed before purchase — automatically included in your purchase package.'
                                                            : lang === 'id'
                                                              ? 'Belum ada file lisensi tambahan yang diunggah untuk aset ini.'
                                                              : 'No separate license document uploaded for this asset.'}
                                                    </p>
                                                </div>
                                            </div>
                                            {licensePackage.count > 0 && (
                                                <span className="w-fit shrink-0 rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-ink">
                                                    {licensePackage.size_label}
                                                </span>
                                            )}
                                        </div>

                                        {realLicenseType && (
                                            <p className="text-xs leading-relaxed text-td-steel sm:text-sm dark:text-td-text">
                                                <strong className="text-td-canvas dark:text-td-ink">
                                                    {realLicenseType}:
                                                </strong>{' '}
                                                {lang === 'id'
                                                    ? 'Hak penggunaan penuh sesuai dokumen lisensi yang disertakan dalam paket pembelian. Tidak diperbolehkan untuk dijual kembali sebagai aset mentah.'
                                                    : 'Usage rights follow the license document included in your purchase package. Resale as a standalone raw asset is prohibited.'}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Rating Bintang Section */}
                        <section
                            id="model-ratings"
                            className="mt-5 rounded-none border border-[#DCE4F0] bg-white p-5 shadow-xs sm:p-6 dark:border-td-surface dark:bg-td-recessed"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF2F8] pb-4 dark:border-td-surface">
                                <div>
                                    <h2 className="font-display text-base font-bold text-td-canvas sm:text-lg dark:text-td-ink">
                                        {lang === 'id'
                                            ? 'Rating Aset'
                                            : 'Asset Rating'}
                                    </h2>
                                    <p className="mt-0.5 text-xs text-td-steel dark:text-td-text-soft">
                                        {lang === 'id'
                                            ? 'Penilaian bintang dari pengguna yang sudah masuk.'
                                            : 'Star ratings from signed-in users.'}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2.5 rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3.5 py-2 dark:border-td-surface dark:bg-td-canvas/60">
                                    <span className="font-display text-xl font-bold text-td-canvas dark:text-td-ink">
                                        {ratingSummary.count > 0
                                            ? Number(
                                                  ratingSummary.average || 0,
                                              ).toFixed(1)
                                            : '0.0'}
                                    </span>
                                    <div className="flex flex-col">
                                        <div
                                            className="flex items-center gap-0.5 text-amber-500 dark:text-amber-400"
                                            aria-hidden="true"
                                        >
                                            {[1, 2, 3, 4, 5].map((idx) => (
                                                <svg
                                                    key={idx}
                                                    width="13"
                                                    height="13"
                                                    viewBox="0 0 24 24"
                                                    fill={
                                                        ratingSummary.count > 0 &&
                                                        idx <=
                                                            Math.round(
                                                                ratingSummary.average ||
                                                                    0,
                                                            )
                                                            ? 'currentColor'
                                                            : 'none'
                                                    }
                                                >
                                                    <path
                                                        d="M12 2.75l2.83 5.74 6.34.92-4.58 4.47 1.08 6.31L12 17.2l-5.67 2.99 1.08-6.31L2.83 9.41l6.34-.92L12 2.75Z"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            ))}
                                        </div>
                                        <span className="text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                                            {ratingSummary.count > 0
                                                ? lang === 'id'
                                                    ? `${ratingSummary.count} penilaian`
                                                    : `${ratingSummary.count} ratings`
                                                : lang === 'id'
                                                  ? 'Belum ada penilaian'
                                                  : 'No ratings yet'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Interactive Star Rating Form */}
                            <form
                                onSubmit={handleSubmitRating}
                                className="mt-4 rounded-xl border border-[#E4ECF6] bg-[#F9FBFE] p-4 dark:border-td-surface dark:bg-td-canvas/50"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-td-canvas sm:text-sm dark:text-td-ink">
                                        {userRating
                                            ? lang === 'id'
                                                ? 'Perbarui Rating Anda'
                                                : 'Update Your Rating'
                                            : lang === 'id'
                                              ? 'Beri Rating Bintang'
                                              : 'Rate This Asset'}
                                    </span>
                                    {!isAuthenticated && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF5FC] px-2.5 py-0.5 text-[11px] font-semibold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                            {lang === 'id'
                                                ? 'Wajib Masuk'
                                                : 'Login Required'}
                                        </span>
                                    )}
                                </div>

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-1.5">
                                        {[1, 2, 3, 4, 5].map((starValue) => {
                                            const isActive =
                                                starValue <=
                                                (hoverStars || selectedStars);
                                            return (
                                                <button
                                                    key={starValue}
                                                    type="button"
                                                    onClick={() =>
                                                        handleSelectStar(
                                                            starValue,
                                                        )
                                                    }
                                                    onMouseEnter={() => {
                                                        if (isAuthenticated) {
                                                            setHoverStars(
                                                                starValue,
                                                            );
                                                        }
                                                    }}
                                                    onMouseLeave={() =>
                                                        setHoverStars(0)
                                                    }
                                                    aria-label={
                                                        lang === 'id'
                                                            ? `Beri ${starValue} bintang`
                                                            : `Rate ${starValue} stars`
                                                    }
                                                    className={`cursor-pointer rounded-lg p-1 transition-transform duration-150 hover:scale-110 ${
                                                        isActive
                                                            ? 'text-amber-500 dark:text-amber-400'
                                                            : 'text-[#C5D3E6] hover:text-amber-400 dark:text-td-steel'
                                                    }`}
                                                >
                                                    <svg
                                                        width="26"
                                                        height="26"
                                                        viewBox="0 0 24 24"
                                                        fill={
                                                            isActive
                                                                ? 'currentColor'
                                                                : 'none'
                                                        }
                                                        aria-hidden="true"
                                                    >
                                                        <path
                                                            d="M12 2.75l2.83 5.74 6.34.92-4.58 4.47 1.08 6.31L12 17.2l-5.67 2.99 1.08-6.31L2.83 9.41l6.34-.92L12 2.75Z"
                                                            stroke="currentColor"
                                                            strokeWidth="1.8"
                                                            strokeLinejoin="round"
                                                        />
                                                    </svg>
                                                </button>
                                            );
                                        })}
                                        {selectedStars > 0 && (
                                            <span className="ml-2 text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                {selectedStars}/5
                                            </span>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmittingRating}
                                        className="inline-flex h-9 cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright px-4 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {isSubmittingRating
                                            ? lang === 'id'
                                                ? 'Menyimpan...'
                                                : 'Saving...'
                                            : !isAuthenticated
                                              ? lang === 'id'
                                                  ? 'Masuk untuk Beri Rating'
                                                  : 'Sign In to Rate'
                                              : userRating
                                                ? lang === 'id'
                                                    ? 'Perbarui Rating'
                                                    : 'Update Rating'
                                                : lang === 'id'
                                                  ? 'Kirim Rating'
                                                  : 'Submit Rating'}
                                    </button>
                                </div>

                                {ratingError && (
                                    <p className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                                        {ratingError}
                                    </p>
                                )}
                                {ratingFeedback && (
                                    <p className="mt-2.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                        {ratingFeedback}
                                    </p>
                                )}
                            </form>

                            {/* Raters List (Stars Only) */}
                            {reviews.length > 0 && (
                                <div className="mt-4 space-y-2">
                                    {reviews.map((review) => (
                                        <div
                                            key={review.id}
                                            className="flex items-center justify-between gap-2 rounded-xl border border-[#EDF2F8] bg-[#FCFDFF] px-3.5 py-2.5 dark:border-td-surface dark:bg-td-canvas/40"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-td-blue/15 text-xs font-bold text-td-blue dark:bg-td-blue-bright/20 dark:text-td-blue-bright">
                                                    {(review.user_name ??
                                                        'U')[0].toUpperCase()}
                                                </span>
                                                <div>
                                                    <p className="text-xs font-semibold text-td-canvas dark:text-td-ink">
                                                        {review.user_name}
                                                    </p>
                                                    {review.created_at && (
                                                        <p className="text-[10px] text-td-steel dark:text-td-text-soft">
                                                            {new Date(
                                                                review.created_at,
                                                            ).toLocaleDateString(
                                                                lang === 'id'
                                                                    ? 'id-ID'
                                                                    : 'en-US',
                                                                {
                                                                    day: 'numeric',
                                                                    month: 'short',
                                                                    year: 'numeric',
                                                                },
                                                            )}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-0.5 text-amber-500 dark:text-amber-400">
                                                {[1, 2, 3, 4, 5].map(
                                                    (starIdx) => (
                                                        <svg
                                                            key={starIdx}
                                                            width="13"
                                                            height="13"
                                                            viewBox="0 0 24 24"
                                                            fill={
                                                                starIdx <=
                                                                review.rating
                                                                    ? 'currentColor'
                                                                    : 'none'
                                                            }
                                                            aria-hidden="true"
                                                        >
                                                            <path
                                                                d="M12 2.75l2.83 5.74 6.34.92-4.58 4.47 1.08 6.31L12 17.2l-5.67 2.99 1.08-6.31L2.83 9.41l6.34-.92L12 2.75Z"
                                                                stroke="currentColor"
                                                                strokeWidth="1.8"
                                                                strokeLinejoin="round"
                                                            />
                                                        </svg>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Right Column: Sticky Summary, Actions, Creator, Included */}
                    <div className="lg:col-span-5">
                        <div className="space-y-5 lg:sticky lg:top-24">
                            <div className="rounded-none border border-[#DCE4F0] bg-white p-5 shadow-xs sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    {model.category ? (
                                        <span className="rounded-full bg-[#EEF5FC] px-3 py-1 text-[11px] font-semibold tracking-wide text-td-blue uppercase dark:bg-td-blue/20 dark:text-td-blue-bright">
                                            {model.category}
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-[#F4F7FB] px-3 py-1 text-[11px] font-semibold tracking-wide text-td-steel uppercase dark:bg-td-surface dark:text-td-text-soft">
                                            {model.tier === 'free'
                                                ? lang === 'id'
                                                    ? 'Gratis'
                                                    : 'Free'
                                                : 'Premium'}
                                        </span>
                                    )}
                                    <div className="flex items-center gap-3">
                                        <a
                                            href="#model-ratings"
                                            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500 transition-opacity hover:opacity-80 dark:text-amber-400"
                                        >
                                            <svg
                                                width="13"
                                                height="13"
                                                viewBox="0 0 24 24"
                                                fill={
                                                    ratingSummary.count > 0
                                                        ? 'currentColor'
                                                        : 'none'
                                                }
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                aria-hidden="true"
                                            >
                                                <path d="M12 2.75l2.83 5.74 6.34.92-4.58 4.47 1.08 6.31L12 17.2l-5.67 2.99 1.08-6.31L2.83 9.41l6.34-.92L12 2.75Z" />
                                            </svg>
                                            <span className="text-td-canvas dark:text-td-ink">
                                                {ratingSummary.count > 0
                                                    ? Number(
                                                          ratingSummary.average ||
                                                              0,
                                                      ).toFixed(1)
                                                    : '0.0'}
                                            </span>
                                            <span className="font-normal text-td-steel dark:text-td-text-soft">
                                                ({ratingSummary.count})
                                            </span>
                                        </a>
                                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-td-steel dark:text-td-text-soft">
                                            <svg
                                                width="14"
                                                height="14"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    d="M12 4v11m0 0-4-4m4 4 4-4M5 19.5h14"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                            <span>
                                                {Number(
                                                    model.downloads_count ??
                                                        model.downloads ??
                                                        0,
                                                )}{' '}
                                                {lang === 'id'
                                                    ? 'unduhan'
                                                    : 'downloads'}
                                            </span>
                                        </span>
                                    </div>
                                </div>

                                <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-td-canvas sm:text-[28px] sm:leading-tight dark:text-td-ink">
                                    {model.title}
                                </h1>

                                {[
                                    realBlenderVersion,
                                    realPolygons,
                                    realTextures,
                                ].filter(Boolean).length > 0 && (
                                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-td-steel dark:text-td-text-soft">
                                        {[
                                            realBlenderVersion,
                                            realPolygons,
                                            realTextures,
                                        ]
                                            .filter(Boolean)
                                            .map((metaItem, idx) => (
                                                <span
                                                    key={metaItem}
                                                    className="inline-flex items-center gap-2"
                                                >
                                                    {idx > 0 && (
                                                        <span aria-hidden="true">
                                                            &middot;
                                                        </span>
                                                    )}
                                                    <span
                                                        className={
                                                            idx === 0
                                                                ? 'inline-flex items-center rounded-md bg-[#F4F7FB] px-2 py-0.5 font-semibold text-td-canvas dark:bg-td-surface dark:text-td-ink'
                                                                : ''
                                                        }
                                                    >
                                                        {metaItem}
                                                    </span>
                                                </span>
                                            ))}
                                    </div>
                                )}

                                {modelFiles.length > 0 && (
                                    <div className="mt-4 space-y-2.5 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-xs font-semibold text-td-canvas dark:text-td-ink">
                                                {lang === 'id'
                                                    ? 'File Tersedia'
                                                    : 'Available Files'}
                                            </p>
                                            <span className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                                {lang === 'id'
                                                    ? `Total Ukuran: ${model.fileSize}`
                                                    : `Total Size: ${model.fileSize}`}
                                            </span>
                                        </div>

                                        <div className="space-y-1.5">
                                            {hasMultipleFiles && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedFileId('all')
                                                    }
                                                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                                                        selectedFileId === 'all'
                                                            ? 'border-td-blue-bright bg-[#EEF5FC] text-td-canvas dark:bg-td-blue/20 dark:text-td-ink'
                                                            : 'border-[#DCE4F0] bg-[#F7FAFE] text-td-steel hover:border-td-blue dark:border-td-surface dark:bg-td-canvas/60 dark:text-td-text'
                                                    }`}
                                                >
                                                    <span className="font-semibold">
                                                        {lang === 'id'
                                                            ? `Paket Lengkap (${modelFiles.length} Format)`
                                                            : `Full Bundle (${modelFiles.length} Formats)`}
                                                    </span>
                                                    <span className="font-bold text-td-canvas dark:text-td-ink">
                                                        {model.tier === 'free'
                                                            ? lang === 'id'
                                                                ? 'Gratis'
                                                                : 'Free'
                                                            : ownsFullBundle
                                                              ? lang === 'id'
                                                                  ? 'Dimiliki'
                                                                  : 'Owned'
                                                              : model.price}
                                                    </span>
                                                </button>
                                            )}

                                            {modelFiles.map((fileItem) => {
                                                const directAllowed =
                                                    canDownloadFileDirectly(
                                                        fileItem,
                                                    );
                                                const isSelected =
                                                    selectedFileId ===
                                                    fileItem.id;
                                                return (
                                                    <div
                                                        key={fileItem.id}
                                                        onClick={() =>
                                                            setSelectedFileId(
                                                                fileItem.id,
                                                            )
                                                        }
                                                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                                                            isSelected
                                                                ? 'border-td-blue-bright bg-[#EEF5FC] text-td-canvas dark:bg-td-blue/20 dark:text-td-ink'
                                                                : 'border-[#DCE4F0] bg-[#F7FAFE] text-td-steel hover:border-td-blue dark:border-td-surface dark:bg-td-canvas/60 dark:text-td-text'
                                                        }`}
                                                    >
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <span className="shrink-0 rounded bg-td-blue-bright/15 px-1.5 py-0.5 text-[10px] font-bold text-td-blue uppercase dark:text-td-blue-bright">
                                                                {(
                                                                    fileItem.ext ||
                                                                    fileItem.formatExt?.replace(
                                                                        /^\./,
                                                                        '',
                                                                    ) ||
                                                                    'FILE'
                                                                ).toUpperCase()}
                                                            </span>
                                                            <span className="truncate font-medium text-td-canvas dark:text-td-ink">
                                                                {fileItem.size_label}
                                                            </span>
                                                        </div>

                                                        <div className="flex shrink-0 items-center gap-2">
                                                            <span className="font-bold text-td-canvas dark:text-td-ink">
                                                                {model.tier ===
                                                                    'free' ||
                                                                fileItem.price_value <=
                                                                    0
                                                                    ? lang ===
                                                                      'id'
                                                                        ? 'Gratis'
                                                                        : 'Free'
                                                                    : directAllowed
                                                                      ? lang ===
                                                                        'id'
                                                                          ? 'Dimiliki'
                                                                          : 'Owned'
                                                                      : fileItem.price}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={(
                                                                    e,
                                                                ) => {
                                                                    e.stopPropagation();
                                                                    handleDownloadSingleFile(
                                                                        fileItem,
                                                                    );
                                                                }}
                                                                className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${
                                                                    directAllowed
                                                                        ? 'bg-td-blue-bright text-td-canvas hover:bg-[#5BA3E0]'
                                                                        : 'border border-[#C5D3E6] bg-white text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink'
                                                                }`}
                                                            >
                                                                {directAllowed
                                                                    ? lang ===
                                                                      'id'
                                                                        ? 'Unduh'
                                                                        : 'Download'
                                                                    : lang ===
                                                                      'id'
                                                                      ? 'Beli'
                                                                      : 'Buy'}
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                <div className="mt-4 flex items-baseline justify-between border-y border-[#EDF2F8] py-3.5 dark:border-td-surface">
                                    <span className="text-xs font-medium text-td-steel dark:text-td-text-soft">
                                        {lang === 'id' ? 'Harga Aset' : 'Price'}
                                    </span>
                                    <span className="font-display text-2xl font-bold text-td-canvas dark:text-td-ink">
                                        {activePriceLabel}
                                    </span>
                                </div>

                                {/* Primary Action Buttons (Desktop & Tablet) */}
                                <div className="mt-5 hidden gap-2.5 sm:flex">
                                    <button
                                        type="button"
                                        onClick={handlePrimaryAction}
                                        className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-td-blue-bright px-5 text-sm font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0] active:scale-[0.99]"
                                    >
                                        {isFree
                                            ? lang === 'id'
                                                ? `Unduh ${activeFormatLabel} Gratis`
                                                : `Download Free ${activeFormatLabel}`
                                            : lang === 'id'
                                              ? `Beli & Unduh (${activePriceLabel})`
                                              : `Buy & Download (${activePriceLabel})`}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleToggleSave(model.id)
                                        }
                                        aria-pressed={isSaved}
                                        aria-label={
                                            isSaved
                                                ? lang === 'id'
                                                    ? 'Tersimpan'
                                                    : 'Saved'
                                                : lang === 'id'
                                                  ? 'Simpan model'
                                                  : 'Save model'
                                        }
                                        className={`inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors ${
                                            isSaved
                                                ? 'border-td-blue bg-[#EEF5FC] text-td-blue dark:border-td-blue-bright dark:bg-td-blue/20 dark:text-td-blue-bright'
                                                : 'border-[#C5D3E6] bg-[#F4F7FB] text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright'
                                        }`}
                                    >
                                        <svg
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            fill={
                                                isSaved
                                                    ? 'currentColor'
                                                    : 'none'
                                            }
                                            aria-hidden="true"
                                        >
                                            <path
                                                d="M6.5 3.5h11a1.5 1.5 0 0 1 1.5 1.5v15.5l-7-4-7 4V5a1.5 1.5 0 0 1 1.5-1.5Z"
                                                stroke="currentColor"
                                                strokeWidth="1.9"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                        <span>
                                            {isSaved
                                                ? lang === 'id'
                                                    ? 'Tersimpan'
                                                    : 'Saved'
                                                : lang === 'id'
                                                  ? 'Simpan'
                                                  : 'Save'}
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleShareModel}
                                        title={
                                            copiedShare
                                                ? lang === 'id'
                                                    ? 'Tautan disalin'
                                                    : 'Link copied'
                                                : lang === 'id'
                                                  ? 'Bagikan model'
                                                  : 'Share model'
                                        }
                                        aria-label={
                                            lang === 'id'
                                                ? 'Bagikan model'
                                                : 'Share model'
                                        }
                                        className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#C5D3E6] bg-[#F4F7FB] text-td-canvas transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                                    >
                                        {copiedShare ? (
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 16 16"
                                                fill="none"
                                                aria-hidden="true"
                                                className="text-[#16A34A]"
                                            >
                                                <path
                                                    d="M3.5 8.5L6.5 11.5L12.5 5"
                                                    stroke="currentColor"
                                                    strokeWidth="1.9"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        ) : (
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
                                                    stroke="currentColor"
                                                    strokeWidth="1.9"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                                <path
                                                    d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
                                                    stroke="currentColor"
                                                    strokeWidth="1.9"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        )}
                                    </button>
                                </div>

                                {!isFree && (
                                    <button
                                        type="button"
                                        onClick={handleCartAction}
                                        aria-pressed={inCart}
                                        className={`mt-2.5 hidden h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors sm:inline-flex ${
                                            inCart
                                                ? 'border-td-blue bg-[#EEF5FC] text-td-blue dark:border-td-blue-bright dark:bg-td-blue/20 dark:text-td-blue-bright'
                                                : 'border-[#C5D3E6] bg-[#F4F7FB] text-td-canvas hover:border-td-blue hover:bg-[#EEF5FC] dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:bg-[#313949]'
                                        }`}
                                    >
                                        <svg
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            aria-hidden="true"
                                        >
                                            <path
                                                d="M3.5 4.5h2.2l2.1 9.8a1.5 1.5 0 0 0 1.47 1.18h8.18a1.5 1.5 0 0 0 1.46-1.15l1.39-5.83H6.8"
                                                stroke="currentColor"
                                                strokeWidth="1.85"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                            <circle
                                                cx="10"
                                                cy="19.5"
                                                r="1.4"
                                                fill="currentColor"
                                            />
                                            <circle
                                                cx="17.5"
                                                cy="19.5"
                                                r="1.4"
                                                fill="currentColor"
                                            />
                                        </svg>
                                        <span>
                                            {inCart
                                                ? lang === 'id'
                                                    ? 'Sudah di Keranjang'
                                                    : 'In Cart'
                                                : lang === 'id'
                                                  ? 'Tambah ke Keranjang'
                                                  : 'Add to Cart'}
                                        </span>
                                    </button>
                                )}

                                {downloadedNotice && (
                                    <p className="mt-3 rounded-xl border border-td-blue/30 bg-[#EEF5FC] px-3.5 py-2.5 text-xs font-medium text-td-blue dark:border-td-blue-bright/30 dark:bg-td-blue/15 dark:text-td-blue-bright">
                                        {lang === 'id'
                                            ? `File ${model.title} (${model.formatExt}) siap diunduh.`
                                            : `${model.title} (${model.formatExt}) is ready for download.`}
                                    </p>
                                )}

                                {/* Included checklist */}
                                <ul className="mt-5 space-y-2.5">
                                    {includedFeatures.map((feature) => (
                                        <li
                                            key={feature}
                                            className="flex items-start gap-2.5 text-xs leading-relaxed text-td-steel sm:text-sm dark:text-td-text"
                                        >
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 16 16"
                                                fill="none"
                                                aria-hidden="true"
                                                className="mt-0.5 shrink-0 text-td-blue dark:text-td-blue-bright"
                                            >
                                                <path
                                                    d="M3.5 8.5L6.5 11.5L12.5 5"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Related Models Section */}
                <section
                    aria-labelledby="related-models-heading"
                    className="mt-12 border-t border-[#DCE4F0] pt-8 sm:mt-16 sm:pt-10 dark:border-td-surface"
                >
                    <div className="flex items-center justify-between gap-3">
                        <h2
                            id="related-models-heading"
                            className="font-display text-lg font-bold tracking-tight text-td-canvas sm:text-2xl dark:text-td-ink"
                        >
                            {lang === 'id'
                                ? 'Model 3D Terkait'
                                : 'Related 3D Models'}
                        </h2>
                        <Link
                            href="/"
                            className="text-xs font-semibold text-td-blue hover:underline sm:text-sm dark:text-td-blue-bright"
                        >
                            {lang === 'id' ? 'Lihat Semua' : 'View All'}
                        </Link>
                    </div>

                    {/* Mobile horizontal rail (max 6 cards) */}
                    <div className="-mx-4 mt-3 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pt-2 pb-3 sm:hidden">
                        {relatedModels.map((item) => (
                            <div
                                key={item.id}
                                className="w-[43.5%] min-w-[156px] max-w-[200px] shrink-0 snap-start"
                            >
                                <ModelCard
                                    model={item}
                                    lang={lang}
                                    isLoggedIn={Boolean(auth?.user)}
                                    isSaved={savedIds.includes(item.id)}
                                    onToggleSave={handleToggleSave}
                                    onRequireAuth={openLoginPrompt}
                                />
                            </div>
                        ))}
                    </div>

                    {/* Desktop/Tablet grid */}
                    <div className="hidden sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 xl:gap-5">
                        {relatedModels.map((item) => (
                            <ModelCard
                                key={item.id}
                                model={item}
                                lang={lang}
                                isLoggedIn={Boolean(auth?.user)}
                                isSaved={savedIds.includes(item.id)}
                                onToggleSave={handleToggleSave}
                                onRequireAuth={openLoginPrompt}
                            />
                        ))}
                    </div>
                </section>
            </main>
            )}

            <Footer lang={lang} user={auth?.user} />

            {/* Floating Mobile Bottom Action Dock */}
            <div className="pointer-events-none fixed inset-x-3 bottom-3 z-30 pb-[env(safe-area-inset-bottom)] sm:hidden">
                <div className="pointer-events-auto mx-auto flex max-w-md flex-col gap-2.5 rounded-none border border-[#DCE4F0] bg-white/95 p-3 shadow-[0_14px_34px_-10px_rgba(24,28,36,0.22)] backdrop-blur-md dark:border-td-steel/60 dark:bg-td-recessed/95 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]">
                    <div className="flex items-baseline justify-between gap-2 px-0.5">
                        <p className="truncate font-display text-lg leading-none font-bold text-td-canvas dark:text-td-ink">
                            {isFree
                                ? lang === 'id'
                                    ? 'Gratis'
                                    : 'Free'
                                : activePriceLabel}
                        </p>
                        <p className="shrink-0 text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                            {activeFormatLabel} &middot;{' '}
                            {selectedFile
                                ? selectedFile.size_label
                                : model.fileSize}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => handleToggleSave(model.id)}
                            aria-pressed={isSaved}
                            aria-label={
                                isSaved
                                    ? lang === 'id'
                                        ? 'Tersimpan'
                                        : 'Saved'
                                    : lang === 'id'
                                      ? 'Simpan model'
                                      : 'Save model'
                            }
                            className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-all duration-150 active:scale-95 ${
                                isSaved
                                    ? 'border-td-blue bg-[#EEF5FC] text-td-blue dark:border-td-blue-bright dark:bg-td-blue/20 dark:text-td-blue-bright'
                                    : 'border-[#DCE4F0] bg-[#F4F7FB] text-td-steel hover:border-td-blue hover:text-td-blue dark:border-td-steel/60 dark:bg-td-surface dark:text-td-text dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright'
                            }`}
                        >
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill={isSaved ? 'currentColor' : 'none'}
                                aria-hidden="true"
                            >
                                <path
                                    d="M6.5 3.5h11a1.5 1.5 0 0 1 1.5 1.5v15.5l-7-4-7 4V5a1.5 1.5 0 0 1 1.5-1.5Z"
                                    stroke="currentColor"
                                    strokeWidth="1.9"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </button>

                        {!isFree && (
                            <button
                                type="button"
                                onClick={handleCartAction}
                                aria-pressed={inCart}
                                aria-label={
                                    inCart
                                        ? lang === 'id'
                                            ? 'Hapus dari keranjang'
                                            : 'Remove from cart'
                                        : lang === 'id'
                                          ? 'Tambah ke keranjang'
                                          : 'Add to cart'
                                }
                                className={`relative inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-all duration-150 active:scale-95 ${
                                    inCart
                                        ? 'border-td-blue bg-[#EEF5FC] text-td-blue dark:border-td-blue-bright dark:bg-td-blue/20 dark:text-td-blue-bright'
                                        : 'border-[#DCE4F0] bg-[#F4F7FB] text-td-steel hover:border-td-blue hover:text-td-blue dark:border-td-steel/60 dark:bg-td-surface dark:text-td-text dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright'
                                }`}
                            >
                                <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M3.5 4.5h2.2l2.1 9.8a1.5 1.5 0 0 0 1.47 1.18h8.18a1.5 1.5 0 0 0 1.46-1.15l1.39-5.83H6.8"
                                        stroke="currentColor"
                                        strokeWidth="1.85"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <circle
                                        cx="10"
                                        cy="19.5"
                                        r="1.4"
                                        fill="currentColor"
                                    />
                                    <circle
                                        cx="17.5"
                                        cy="19.5"
                                        r="1.4"
                                        fill="currentColor"
                                    />
                                </svg>
                                {inCart && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute top-2 right-2 h-2 w-2 rounded-full bg-td-blue-bright"
                                    />
                                )}
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={handlePrimaryAction}
                            className="inline-flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright px-4 text-sm font-semibold whitespace-nowrap text-td-canvas shadow-xs transition-colors hover:bg-[#5BA3E0] active:scale-[0.98]"
                        >
                            {isFree
                                ? lang === 'id'
                                    ? 'Unduh Gratis'
                                    : 'Download'
                                : lang === 'id'
                                  ? 'Beli Sekarang'
                                  : 'Buy Now'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Login Required Popup when Guest clicks Save or Download */}
            {loginPromptModel && (
                <div
                    className={`fixed inset-0 z-50 flex items-end justify-center overflow-hidden p-3 transition-all duration-200 sm:items-center sm:p-4 ${
                        isClosingLoginPrompt
                            ? 'bg-transparent backdrop-blur-none'
                            : 'bg-td-canvas/75 backdrop-blur-xs'
                    }`}
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            closeLoginPrompt();
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="detail-login-prompt-title"
                        className={`w-full max-w-sm rounded-none border border-[#DCE4F0] bg-white p-5 text-td-canvas shadow-2xl sm:p-6 dark:border-td-steel dark:bg-td-surface dark:text-td-ink ${
                            isClosingLoginPrompt
                                ? 'animate-sheet-down'
                                : 'animate-sheet-rise'
                        }`}
                    >
                        <div
                            aria-hidden="true"
                            className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#DCE4F0] sm:hidden dark:bg-td-steel/70"
                        />
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF5FC] text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                {loginPromptAction === 'cart' && (
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M3.5 4.5h2.2l2.1 9.8a1.5 1.5 0 0 0 1.47 1.18h8.18a1.5 1.5 0 0 0 1.46-1.15l1.39-5.83H6.8"
                                            stroke="currentColor"
                                            strokeWidth="1.9"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                        <circle
                                            cx="10"
                                            cy="19.5"
                                            r="1.4"
                                            fill="currentColor"
                                        />
                                        <circle
                                            cx="17.5"
                                            cy="19.5"
                                            r="1.4"
                                            fill="currentColor"
                                        />
                                    </svg>
                                )}
                                {loginPromptAction === 'buy' && (
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M6 7h12l-1 13H7L6 7Z"
                                            stroke="currentColor"
                                            strokeWidth="1.9"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M9 7V6a3 3 0 0 1 6 0v1"
                                            stroke="currentColor"
                                            strokeWidth="1.9"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                )}
                                {loginPromptAction === 'download' && (
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M12 4v11m0 0-4-4m4 4 4-4M5 19.5h14"
                                            stroke="currentColor"
                                            strokeWidth="1.9"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                )}
                                {loginPromptAction === 'save' && (
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M6.5 3.5h11a1.5 1.5 0 0 1 1.5 1.5v15.5l-7-4-7 4V5a1.5 1.5 0 0 1 1.5-1.5Z"
                                            stroke="currentColor"
                                            strokeWidth="1.9"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                )}
                                {loginPromptAction === 'rating' && (
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M12 2.75l2.83 5.74 6.34.92-4.58 4.47 1.08 6.31L12 17.2l-5.67 2.99 1.08-6.31L2.83 9.41l6.34-.92L12 2.75Z"
                                            stroke="currentColor"
                                            strokeWidth="1.9"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={closeLoginPrompt}
                                aria-label={
                                    lang === 'id'
                                        ? 'Tutup dialog'
                                        : 'Close dialog'
                                }
                                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F4F7FB] text-td-steel transition-colors hover:border-td-blue hover:text-td-canvas dark:border-td-steel/70 dark:bg-td-recessed dark:text-td-text dark:hover:border-td-blue-bright dark:hover:text-td-ink"
                            >
                                <svg
                                    width="16"
                                    height="16"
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
                            id="detail-login-prompt-title"
                            className="mt-4 font-display text-lg font-bold tracking-tight"
                        >
                            {loginPromptAction === 'buy'
                                ? lang === 'id'
                                    ? 'Masuk untuk Membeli'
                                    : 'Sign In to Buy'
                                : loginPromptAction === 'cart'
                                  ? lang === 'id'
                                      ? 'Masuk untuk Keranjang'
                                      : 'Sign In for Cart'
                                  : loginPromptAction === 'download'
                                    ? lang === 'id'
                                        ? 'Masuk untuk Mengunduh'
                                        : 'Sign In to Download'
                                    : loginPromptAction === 'rating'
                                      ? lang === 'id'
                                          ? 'Masuk untuk Memberi Rating'
                                          : 'Sign In to Rate'
                                      : lang === 'id'
                                        ? 'Masuk untuk Menyimpan'
                                        : 'Sign In to Save'}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-td-steel dark:text-td-text">
                            {loginPromptAction === 'buy'
                                ? lang === 'id'
                                    ? `Masuk ke akun Anda terlebih dahulu untuk membeli "${loginPromptModel.title}".`
                                    : `Please sign in first to purchase "${loginPromptModel.title}".`
                                : loginPromptAction === 'cart'
                                  ? lang === 'id'
                                      ? `Masuk ke akun Anda terlebih dahulu untuk menambahkan "${loginPromptModel.title}" ke keranjang.`
                                      : `Please sign in first to add "${loginPromptModel.title}" to your cart.`
                                  : loginPromptAction === 'download'
                                    ? lang === 'id'
                                        ? `Masuk ke akun Anda terlebih dahulu untuk mengunduh "${loginPromptModel.title}".`
                                        : `Please sign in first to download "${loginPromptModel.title}".`
                                    : loginPromptAction === 'rating'
                                      ? lang === 'id'
                                          ? `Masuk ke akun Anda terlebih dahulu untuk memberi rating pada "${loginPromptModel.title}".`
                                          : `Please sign in first to rate "${loginPromptModel.title}".`
                                      : lang === 'id'
                                        ? `Masuk ke akun Anda terlebih dahulu untuk menyimpan "${loginPromptModel.title}".`
                                        : `Please sign in first to save "${loginPromptModel.title}".`}
                        </p>

                        <div className="mt-5 flex flex-col gap-2.5">
                            <Link
                                href="/login?fresh=1"
                                className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-td-blue-bright px-4 text-sm font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                            >
                                {lang === 'id' ? 'Masuk Sekarang' : 'Sign In'}
                            </Link>
                            <Link
                                href="/register"
                                className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-[#C5D3E6] bg-[#F4F7FB] px-4 text-sm font-semibold text-td-canvas transition-colors hover:border-td-blue hover:bg-[#EEF5FC] dark:border-td-steel dark:bg-td-recessed dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:bg-[#313949]"
                            >
                                {lang === 'id'
                                    ? 'Buat Akun Gratis'
                                    : 'Create Free Account'}
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            <ThreeDChatbot
                models={allApiModels}
                lang={lang}
                liftOnMobile
            />
        </div>
    );
}
