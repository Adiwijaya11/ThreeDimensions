import { Head, Link, router, usePage } from '@inertiajs/react';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import TextureFolderModal from '../../Components/Admin/TextureFolderModal';
import AdminLayout from '../../Layouts/AdminLayout';
import { readDroppedTextureEntries } from '../../utils/readDroppedFolder';

const ThreeViewer = lazy(() => import('../../Components/ThreeViewer'));

function CustomSelect({
    value,
    onChange,
    options,
    placeholder = 'Pilih...',
    searchable = false,
    searchPlaceholder = 'Cari...',
}) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const rootRef = useRef(null);

    useEffect(() => {
        if (!open) {
            return;
        }
        const handleOutside = (event) => {
            if (rootRef.current && !rootRef.current.contains(event.target)) {
                setOpen(false);
            }
        };
        const handleKey = (event) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        window.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            window.removeEventListener('keydown', handleKey);
        };
    }, [open]);

    const selected = options.find((o) => String(o.value) === String(value));
    const filtered = searchable && query.trim()
        ? options.filter((o) =>
              o.label.toLowerCase().includes(query.trim().toLowerCase()),
          )
        : options;

    return (
        <div ref={rootRef} className="relative mt-1.5">
            <button
                type="button"
                onClick={() => {
                    setOpen((prev) => !prev);
                    setQuery('');
                }}
                aria-expanded={open}
                className={`flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 text-left text-xs font-medium transition-colors sm:text-sm ${
                    open
                        ? 'border-td-blue bg-white ring-2 ring-td-blue-bright/20 dark:border-td-blue-bright dark:bg-td-canvas'
                        : 'border-[#C5D3E6] bg-white hover:border-td-blue/70 dark:border-td-steel dark:bg-td-canvas dark:hover:border-td-blue-bright/70'
                }`}
            >
                <span
                    className={`truncate ${
                        selected
                            ? 'text-td-canvas dark:text-td-ink'
                            : 'text-td-steel dark:text-td-text-soft'
                    }`}
                >
                    {selected ? selected.label : placeholder}
                </span>
                <svg
                    width="15"
                    height="15"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    className={`shrink-0 text-td-steel transition-transform duration-200 dark:text-td-text-soft ${
                        open ? 'rotate-180' : ''
                    }`}
                >
                    <path
                        d="M4 6l4 4 4-4"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </button>

            {open && (
                <div className="absolute right-0 left-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-[#DCE4F0] bg-white shadow-xl dark:border-td-steel/70 dark:bg-td-recessed">
                    {searchable && (
                        <div className="border-b border-[#EDF2F8] p-2 dark:border-td-surface">
                            <input
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={searchPlaceholder}
                                autoFocus
                                className="h-8 w-full rounded-lg border border-[#DCE4F0] bg-[#F7FAFE] px-2.5 text-xs text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                            />
                        </div>
                    )}
                    <ul className="max-h-52 overflow-y-auto p-1.5">
                        {filtered.length > 0 ? (
                            filtered.map((opt) => {
                                const isActive =
                                    String(opt.value) === String(value);
                                return (
                                    <li key={opt.value}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onChange(opt.value);
                                                setOpen(false);
                                            }}
                                            className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                                                isActive
                                                    ? 'bg-[#EEF5FC] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright'
                                                    : 'text-td-canvas hover:bg-[#F4F7FB] dark:text-td-ink dark:hover:bg-td-surface'
                                            }`}
                                        >
                                            <span className="truncate">
                                                {opt.label}
                                            </span>
                                            {isActive && (
                                                <svg
                                                    width="14"
                                                    height="14"
                                                    viewBox="0 0 16 16"
                                                    fill="none"
                                                    aria-hidden="true"
                                                    className="shrink-0"
                                                >
                                                    <path
                                                        d="M3.5 8.5L6.5 11.5L12.5 5"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            )}
                                        </button>
                                    </li>
                                );
                            })
                        ) : (
                            <li className="px-3 py-4 text-center text-xs text-td-steel dark:text-td-text-soft">
                                Tidak ditemukan
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}

async function verifyClientModelSignature(file) {
    const ext = file.name.split('.').pop()?.toLowerCase();
    const allowed = ['blend', 'glb', 'gltf', 'fbx', 'obj', 'stl', 'png'];
    if (!allowed.includes(ext)) {
        return 'Format file harus .blend, .glb, .gltf, .fbx, .obj, .stl, atau .png.';
    }
    const headerSlice = await file.slice(0, 24).arrayBuffer();
    const bytes = new Uint8Array(headerSlice);
    if (bytes.length < 7) {
        return 'File rusak atau terlalu kecil.';
    }
    const ascii = String.fromCharCode(...bytes);

    if (ext === 'glb') {
        if (!ascii.startsWith('glTF')) {
            return 'File .glb tidak valid (header biner glTF tidak cocok).';
        }
        return null;
    }

    if (ext === 'blend') {
        const isRawBlend = ascii.startsWith('BLENDER');
        const isGzip = bytes[0] === 0x1f && bytes[1] === 0x8b;
        const isZstd =
            bytes[0] === 0x28 &&
            bytes[1] === 0xb5 &&
            bytes[2] === 0x2f &&
            bytes[3] === 0xfd;
        if (!isRawBlend && !isGzip && !isZstd) {
            return 'File .blend tidak valid (signature BLENDER tidak ditemukan).';
        }
        return null;
    }

    if (ext === 'gltf') {
        const text = await file.slice(0, 4096).text();
        if (/<\?php|<script/i.test(text) || !text.trim().startsWith('{')) {
            return 'File .gltf tidak valid (bukan JSON glTF).';
        }
        return null;
    }

    if (ext === 'fbx') {
        if (ascii.toLowerCase().startsWith('kaydara fbx')) {
            return null;
        }
        const text = (await file.slice(0, 32768).text()).replace(/^\uFEFF/, '');
        const hasScript = /<\?php|<\?=|<script\b/i.test(text);
        const hasFbxMarker =
            /;\s*fbx|fbxheaderextension|fbxheaderversion|fbxversion|globalsettings\s*:|definitions\s*:|objects\s*:|connections\s*:/i.test(
                text,
            );
        if (hasScript || !hasFbxMarker) {
            return 'File .fbx tidak valid (bukan file FBX asli).';
        }
        return null;
    }

    if (ext === 'obj') {
        const text = await file.slice(0, 16384).text();
        if (
            text.includes('\0') ||
            /<\?php|<script/i.test(text) ||
            !/^\s*(v|vt|vn|f|o|g|mtllib|usemtl)\s+/m.test(text)
        ) {
            return 'File .obj tidak valid (bukan file Wavefront OBJ asli).';
        }
        return null;
    }

    if (ext === 'stl') {
        const text = await file.slice(0, 4096).text();
        const isAsciiStl =
            text.trimStart().startsWith('solid') &&
            !text.includes('\0') &&
            !/<\?php|<script/i.test(text);
        const isBinaryStl = file.size >= 84;
        if (!isAsciiStl && !isBinaryStl) {
            return 'File .stl tidak valid.';
        }
        return null;
    }

    if (ext === 'png') {
        const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
        const validPng = pngSig.every((byte, idx) => bytes[idx] === byte);
        if (!validPng) {
            return 'File .png tidak valid (signature PNG tidak cocok).';
        }
    }

    return null;
}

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

function formatRupiahInput(val) {
    const digits = String(val ?? '').replace(/\D/g, '');
    if (!digits) {
        return '';
    }
    return Number(digits).toLocaleString('id-ID');
}

function parseRupiahDigits(val) {
    return String(val ?? '').replace(/\D/g, '');
}

const DEFAULT_FORMAT_PRICE = {
    blend: 120000,
    fbx: 100000,
    glb: 80000,
    gltf: 80000,
    obj: 60000,
    stl: 60000,
    png: 40000,
};

const PREVIEW_PRIORITY = {
    glb: 1,
    blend: 2,
    fbx: 3,
    obj: 4,
    stl: 5,
    gltf: 6,
    png: 7,
};

function formatBytes(bytes) {
    if (!bytes) {
        return '0 KB';
    }
    if (bytes >= 1048576) {
        return `${(bytes / 1048576).toFixed(1)} MB`;
    }
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function UploadModel({ categories = [] }) {
    const { auth } = usePage().props;

    const [title, setTitle] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [description, setDescription] = useState('');
    const [tags, setTags] = useState('Blender, PBR, Cycles & Eevee');
    const [tier, setTier] = useState('premium');
    const [price, setPrice] = useState('150000');
    const [priceManuallyEdited, setPriceManuallyEdited] = useState(false);
    const [licenseType, setLicenseType] = useState('Royalty-Free Commercial');
    const [blenderVersion, setBlenderVersion] = useState('Blender 4.2+');
    const [textures, setTextures] = useState('4K PBR');
    const [renderEngine, setRenderEngine] = useState('Cycles & Eevee');
    const [uvMapped, setUvMapped] = useState(true);
    const [rigged, setRigged] = useState(false);
    const [publishNow, setPublishNow] = useState(false);
    const [customChecklist, setCustomChecklist] = useState(null);

    const [modelFiles, setModelFiles] = useState([]);
    const [selectedModelIds, setSelectedModelIds] = useState([]);
    const [licenseFiles, setLicenseFiles] = useState([]);
    const [selectedLicenseIds, setSelectedLicenseIds] = useState([]);
    const [textureFiles, setTextureFiles] = useState([]);
    const [selectedTextureIds, setSelectedTextureIds] = useState([]);
    const [pendingTextureFolder, setPendingTextureFolder] = useState(null);
    const [isDraggingTexture, setIsDraggingTexture] = useState(false);
    const [thumbnailFile, setThumbnailFile] = useState(null);
    const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState(null);
    const [localPreview, setLocalPreview] = useState({
        kind: 'none',
        url: '',
    });

    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadStage, setUploadStage] = useState('');
    const [uploadSuccess, setUploadSuccess] = useState(null);
    const [errorText, setErrorText] = useState('');

    const selectedCategoryName =
        categories.find((c) => String(c.id) === String(categoryId))?.name ||
        'Character';

    const primaryEntry =
        modelFiles.length > 0
            ? [...modelFiles].sort(
                  (a, b) =>
                      (PREVIEW_PRIORITY[a.ext] ?? 99) -
                      (PREVIEW_PRIORITY[b.ext] ?? 99),
              )[0]
            : null;

    useEffect(() => {
        if (!thumbnailFile) {
            setThumbnailPreviewUrl(null);
            return;
        }
        const url = URL.createObjectURL(thumbnailFile);
        setThumbnailPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [thumbnailFile]);

    useEffect(() => {
        if (!primaryEntry?.file) {
            setLocalPreview({ kind: 'none', url: '' });
            return;
        }
        if (primaryEntry.ext === 'glb' || primaryEntry.ext === 'gltf') {
            const url = URL.createObjectURL(primaryEntry.file);
            setLocalPreview({ kind: 'glb', url });
            return () => URL.revokeObjectURL(url);
        }
        if (primaryEntry.ext === 'png') {
            const url = URL.createObjectURL(primaryEntry.file);
            setLocalPreview({ kind: 'image', url });
            return () => URL.revokeObjectURL(url);
        }
        setLocalPreview({ kind: 'none', url: '' });
    }, [primaryEntry?.file, primaryEntry?.ext]);

    const totalFilesSize = modelFiles.reduce(
        (sum, item) => sum + (item.file?.size || 0),
        0,
    );
    const totalFilesPrice = modelFiles.reduce(
        (sum, item) => sum + (Number.parseFloat(item.price) || 0),
        0,
    );

    const fileExt = primaryEntry ? `.${primaryEntry.ext}` : '.blend';
    const formatsSummary =
        modelFiles.length > 0
            ? [...new Set(modelFiles.map((item) => `.${item.ext.toUpperCase()}`))].join(
                  ' · ',
              )
            : '.BLEND';

    const autoChecklist = [
        `File asli (${fileExt}) siap pakai`,
        `Tekstur ${textures} terpasang`,
        ...(uvMapped ? ['UV Map bersih & rapi'] : []),
        ...(rigged ? ['Rigged / Armature siap animasi'] : []),
        licenseType,
    ];
    const activeChecklist = customChecklist ?? autoChecklist;

    const handleChecklistItemChange = (index, value) => {
        const base = [...activeChecklist];
        base[index] = value;
        setCustomChecklist(base);
    };

    const handleAddChecklistItem = () => {
        if (activeChecklist.length >= 12) {
            return;
        }
        setCustomChecklist([...activeChecklist, '']);
    };

    const handleRemoveChecklistItem = (index) => {
        const base = activeChecklist.filter((_, idx) => idx !== index);
        setCustomChecklist(base);
    };

    const handleAddModelFiles = async (fileList) => {
        const incoming = Array.from(fileList || []);
        if (incoming.length === 0) {
            return;
        }
        setErrorText('');

        const validItems = [];
        for (const chosen of incoming) {
            if (modelFiles.length + validItems.length >= 15) {
                setErrorText('Maksimal 15 file per aset 3D.');
                break;
            }
            const sigErr = await verifyClientModelSignature(chosen);
            if (sigErr) {
                setErrorText(`${chosen.name}: ${sigErr}`);
                continue;
            }
            const ext = chosen.name.split('.').pop()?.toLowerCase() ?? 'glb';
            const suggestedPrice = String(DEFAULT_FORMAT_PRICE[ext] ?? 8);
            validItems.push({
                id: `${chosen.name}-${chosen.size}-${Math.random().toString(36).slice(2, 7)}`,
                file: chosen,
                ext,
                price: suggestedPrice,
            });
        }

        if (validItems.length === 0) {
            return;
        }

        setModelFiles((prev) => {
            const next = [...prev, ...validItems];
            if (!priceManuallyEdited) {
                const nextSum = next.reduce(
                    (sum, item) => sum + (Number.parseFloat(item.price) || 0),
                    0,
                );
                setPrice(String(nextSum));
            }
            return next;
        });
    };

    const handleRemoveModelFile = (id) => {
        setSelectedModelIds((prev) => prev.filter((sid) => sid !== id));
        setModelFiles((prev) => {
            const next = prev.filter((item) => item.id !== id);
            if (!priceManuallyEdited) {
                const nextSum = next.reduce(
                    (sum, item) => sum + (Number.parseFloat(item.price) || 0),
                    0,
                );
                setPrice(String(nextSum || 0));
            }
            return next;
        });
    };

    const handleBulkDeleteModelFiles = () => {
        if (selectedModelIds.length === 0) return;
        const removeSet = new Set(selectedModelIds);
        setModelFiles((prev) => {
            const next = prev.filter((item) => !removeSet.has(item.id));
            if (!priceManuallyEdited) {
                const nextSum = next.reduce(
                    (sum, item) => sum + (Number.parseFloat(item.price) || 0),
                    0,
                );
                setPrice(String(nextSum || 0));
            }
            return next;
        });
        setSelectedModelIds([]);
    };

    const handleBulkDeleteLicenses = () => {
        if (selectedLicenseIds.length === 0) return;
        const removeSet = new Set(selectedLicenseIds);
        setLicenseFiles((prev) => prev.filter((item) => !removeSet.has(item.id)));
        setSelectedLicenseIds([]);
    };

    const handleBulkDeleteTextures = () => {
        if (selectedTextureIds.length === 0) return;
        const removeSet = new Set(selectedTextureIds);
        setTextureFiles((prev) => prev.filter((item) => !removeSet.has(item.id)));
        setSelectedTextureIds([]);
    };

    const handleFilePriceChange = (id, newValue) => {
        setModelFiles((prev) => {
            const next = prev.map((item) =>
                item.id === id ? { ...item, price: newValue } : item,
            );
            if (!priceManuallyEdited) {
                const nextSum = next.reduce(
                    (sum, item) => sum + (Number.parseFloat(item.price) || 0),
                    0,
                );
                setPrice(String(nextSum));
            }
            return next;
        });
    };

    const handleLicenseFilesChange = (event) => {
        const chosenList = Array.from(event.target.files ?? []);
        event.target.value = '';
        if (chosenList.length === 0) {
            return;
        }
        const validLicenses = [];
        for (const chosen of chosenList) {
            const ext = chosen.name.split('.').pop()?.toLowerCase() ?? '';
            if (!['pdf', 'txt', 'md', 'docx'].includes(ext)) {
                setErrorText(
                    `${chosen.name}: File lisensi harus berformat .pdf, .txt, .md, atau .docx.`,
                );
                continue;
            }
            validLicenses.push({
                id: `${chosen.name}-${chosen.size}-${Math.random().toString(36).slice(2, 7)}`,
                file: chosen,
                ext,
            });
        }
        if (validLicenses.length > 0) {
            setErrorText('');
            setLicenseFiles((prev) => [...prev, ...validLicenses]);
        }
    };

    const handleRemoveLicenseFile = (id) => {
        setLicenseFiles((prev) => prev.filter((item) => item.id !== id));
    };

    const handleTextureFilesChange = (event, fromFolder = false) => {
        const chosenList = Array.from(event.target.files ?? []);
        event.target.value = '';
        if (chosenList.length === 0) {
            return;
        }
        const allowedTex = [
            'png',
            'jpg',
            'jpeg',
            'webp',
            'tga',
            'tif',
            'tiff',
            'exr',
            'hdr',
            'zip',
        ];
        const validTex = [];
        for (const chosen of chosenList) {
            const ext = chosen.name.split('.').pop()?.toLowerCase() ?? '';
            if (!allowedTex.includes(ext)) {
                if (!fromFolder) {
                    setErrorText(
                        `${chosen.name}: Format tekstur harus .png, .jpg, .webp, .tga, .tif, .exr, .hdr, atau .zip.`,
                    );
                }
                continue;
            }
            validTex.push({
                id: `${chosen.name}-${chosen.size}-${Math.random().toString(36).slice(2, 7)}`,
                file: chosen,
                ext,
                displayName: chosen.webkitRelativePath || chosen.name,
            });
        }
        if (validTex.length > 0) {
            setErrorText('');
            if (fromFolder) {
                const firstRel = validTex[0].displayName || '';
                const folderName = firstRel.includes('/')
                    ? firstRel.split('/')[0]
                    : 'Folder Tekstur';
                setPendingTextureFolder({
                    folderName,
                    files: validTex,
                    skippedCount: chosenList.length - validTex.length,
                });
            } else {
                setTextureFiles((prev) => [...prev, ...validTex]);
            }
        } else if (fromFolder) {
            setErrorText(
                'Tidak ada file tekstur valid (.png, .jpg, .webp, .tga, .tif, .exr, .hdr, .zip) di dalam folder yang dipilih.',
            );
        }
    };

    const handleTextureFolderDrop = async (event) => {
        event.preventDefault();
        setIsDraggingTexture(false);
        const { folderName, entries } = await readDroppedTextureEntries(
            event.dataTransfer,
        );
        if (entries.length === 0) return;

        const allowedTex = [
            'png',
            'jpg',
            'jpeg',
            'webp',
            'tga',
            'tif',
            'tiff',
            'exr',
            'hdr',
            'zip',
        ];
        const validTex = [];
        for (const item of entries) {
            const ext = item.file.name.split('.').pop()?.toLowerCase() ?? '';
            if (!allowedTex.includes(ext)) continue;
            validTex.push({
                id: `${item.file.name}-${item.file.size}-${Math.random().toString(36).slice(2, 7)}`,
                file: item.file,
                ext,
                displayName: item.relativePath || item.file.name,
            });
        }
        if (validTex.length > 0) {
            setErrorText('');
            setPendingTextureFolder({
                folderName,
                files: validTex,
                skippedCount: entries.length - validTex.length,
            });
        } else {
            setErrorText(
                'Tidak ada file tekstur valid di dalam folder yang di-drop.',
            );
        }
    };

    const handleRemoveTextureFile = (id) => {
        setTextureFiles((prev) => prev.filter((item) => item.id !== id));
    };

    const handleSectionSelect = (sectionId) => {
        router.visit(`/superadmin#${sectionId}`);
    };

    const handleSubmit = async (event, lang) => {
        event.preventDefault();
        setErrorText('');

        if (!title.trim() || modelFiles.length === 0) {
            setErrorText(
                lang === 'id'
                    ? 'Judul model dan minimal 1 file aset (.blend, .glb, .gltf, .fbx, .obj, .stl, atau .png) wajib diisi.'
                    : 'Model title and at least 1 asset file (.blend, .glb, .gltf, .fbx, .obj, .stl, or .png) are required.',
            );
            return;
        }

        const primaryExt = primaryEntry?.ext ?? '';
        const needsBlenderConversion = ['blend', 'fbx', 'obj', 'stl'].includes(
            primaryExt,
        );
        setUploading(true);
        setUploadProgress(0);
        setUploadStage(
            lang === 'id'
                ? `Mengunggah ${modelFiles.length} file ke server...`
                : `Uploading ${modelFiles.length} file(s) to server...`,
        );

        try {
            const formData = new FormData();
            formData.append('title', title.trim());
            if (categoryId) {
                formData.append('category_id', categoryId);
            }
            formData.append('description', description.trim());
            formData.append('tags', tags);
            formData.append('tier', tier);
            formData.append('price', tier === 'premium' ? price : '0');
            formData.append('license_type', licenseType);
            formData.append('blender_version', blenderVersion);
            formData.append('textures', textures);
            formData.append('render_engine', renderEngine);
            formData.append('uv_mapped', uvMapped ? '1' : '0');
            formData.append('rigged', rigged ? '1' : '0');
            formData.append('is_published', publishNow ? '1' : '0');
            activeChecklist
                .map((item) => item.trim())
                .filter(Boolean)
                .forEach((item, idx) => {
                    formData.append(`included_features[${idx}]`, item);
                });
            modelFiles.forEach((entry, idx) => {
                formData.append(`model_files[${idx}]`, entry.file);
                formData.append(
                    `file_prices[${idx}]`,
                    tier === 'premium' ? entry.price || '0' : '0',
                );
            });
            if (thumbnailFile) {
                formData.append('thumbnail', thumbnailFile);
            }
            licenseFiles.forEach((entry, idx) => {
                formData.append(`license_files[${idx}]`, entry.file);
            });
            textureFiles.forEach((entry, idx) => {
                formData.append(`texture_files[${idx}]`, entry.file);
                formData.append(
                    `texture_paths[${idx}]`,
                    entry.displayName || entry.file.name,
                );
            });

            const { ok, status, data } = await new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.open('POST', '/superadmin/models', true);
                xhr.setRequestHeader('Accept', 'application/json');
                xhr.setRequestHeader('X-XSRF-TOKEN', getCsrfToken());

                xhr.upload.onprogress = (e) => {
                    if (!e.lengthComputable) {
                        return;
                    }
                    const pct = Math.min(
                        100,
                        Math.round((e.loaded / e.total) * 100),
                    );
                    setUploadProgress(pct);
                    if (pct >= 100) {
                        setUploadStage(
                            needsBlenderConversion
                                ? lang === 'id'
                                    ? 'Memverifikasi & menyimpan file aset ke server...'
                                    : 'Verifying & saving asset files on server...'
                                : lang === 'id'
                                  ? 'Menyimpan file & konfigurasi model...'
                                  : 'Saving file & model configuration...',
                        );
                    }
                };

                xhr.onload = () => {
                    let parsed = {};
                    try {
                        parsed = JSON.parse(xhr.responseText || '{}');
                    } catch {
                        parsed = {};
                    }
                    resolve({
                        ok: xhr.status >= 200 && xhr.status < 300,
                        status: xhr.status,
                        data: parsed,
                    });
                };

                xhr.onerror = () => reject(new Error('network_error'));
                xhr.send(formData);
            });

            if (!ok) {
                if (status === 413) {
                    setErrorText(
                        'Total ukuran upload terlalu besar untuk batas server (413). Kurangi ukuran/jumlah file atau naikkan post_max_size di cPanel.',
                    );
                    return;
                }
                if (status === 419) {
                    setErrorText(
                        'Sesi halaman sudah kedaluwarsa (419). Silakan refresh halaman lalu coba upload lagi.',
                    );
                    return;
                }
                const allErrs = data?.errors
                    ? Object.values(data.errors).flat().filter(Boolean)
                    : [];
                setErrorText(
                    allErrs.length > 0
                        ? allErrs.join(' | ')
                        : data?.message ||
                              `Gagal mengunggah model 3D (HTTP ${status || 'Error'}).`,
                );
                return;
            }

            setUploadProgress(100);
            const studioUrl =
                data?.model?.db_id && data?.model?.source_format !== 'png'
                    ? `/superadmin/models/${data.model.db_id}/studio`
                    : null;
            setUploadSuccess({
                title: data?.model?.title || title.trim(),
                studioUrl,
                listUrl: '/superadmin#models',
                filesCount: modelFiles.length,
                texturesCount: textureFiles.length,
                licensesCount: licenseFiles.length,
            });
        } catch {
            setErrorText(
                lang === 'id'
                    ? 'Terjadi kesalahan jaringan saat mengunggah model.'
                    : 'Network error while uploading model.',
            );
        } finally {
            setUploading(false);
        }
    };

    return (
        <>
            <Head title="Upload 3D Model | Superadmin" />

            <AdminLayout
                user={auth?.user}
                activeSection="models"
                onSelectSection={handleSectionSelect}
                searchQuery=""
                onSearchChange={() => {}}
            >
                {({ lang }) => (
                    <div className="space-y-6">
                        {/* Refined Page Header Card */}
                        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <Link
                                        href="/superadmin#models"
                                        className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#C5D3E6] bg-[#F4F7FB] px-3.5 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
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

                                    <h1 className="mt-4 font-display text-xl font-bold tracking-tight text-td-canvas sm:text-2xl dark:text-td-ink">
                                        {lang === 'id'
                                            ? 'Unggah Aset 3D Baru'
                                            : 'Upload New 3D Asset'}
                                    </h1>
                                    <p className="mt-1 max-w-2xl text-xs leading-relaxed text-td-steel sm:text-sm dark:text-td-text">
                                        {lang === 'id'
                                            ? 'Unggah file .blend, .glb, .gltf, .fbx, .obj, .stl, atau .png dan lengkapi detail teknisnya sebelum melanjutkan ke Live 3D Studio.'
                                            : 'Upload a .blend, .glb, .gltf, .fbx, .obj, .stl, or .png file and complete its technical details before opening Live 3D Studio.'}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                    {[
                                        '.BLEND',
                                        '.GLB',
                                        '.GLTF',
                                        '.FBX',
                                        '.OBJ',
                                        '.STL',
                                        '.PNG',
                                    ].map((ext) => (
                                        <span
                                            key={ext}
                                            className="rounded-lg border border-[#DCE4F0] bg-[#F7FAFE] px-2.5 py-1 text-[11px] font-bold text-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-blue-bright"
                                        >
                                            {ext}
                                        </span>
                                    ))}
                                    <span className="rounded-lg bg-[#EEF4FB] px-2.5 py-1 text-[11px] font-semibold text-td-steel dark:bg-td-surface dark:text-td-text-soft">
                                        Max 100 MB
                                    </span>
                                </div>
                            </div>
                        </div>

                        {errorText && (
                            <div
                                role="alert"
                                className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]"
                            >
                                {errorText}
                            </div>
                        )}

                        <form
                            onSubmit={(e) => handleSubmit(e, lang)}
                            className="grid grid-cols-1 gap-6 xl:grid-cols-12"
                        >
                            {/* Left Column: Complete Form Sections */}
                            <div className="space-y-5 xl:col-span-8">
                                {/* 1. File Upload Section */}
                                <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                                    <h2 className="text-sm font-bold sm:text-base">
                                        {lang === 'id'
                                            ? '1. File Model 3D'
                                            : '1. 3D Model Files'}
                                    </h2>

                                    <div className="mt-4">
                                        <div>
                                            <label className="block text-xs font-semibold">
                                                {lang === 'id'
                                                    ? 'File Aset (Bisa Banyak File) *'
                                                    : 'Asset Files (Multi-File Supported) *'}
                                            </label>
                                            <label className="mt-1.5 flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#B7C6DA] bg-[#F7FAFE] p-4 text-center transition-colors hover:border-td-blue dark:border-td-steel dark:bg-td-canvas/60 dark:hover:border-td-blue-bright">
                                                <input
                                                    type="file"
                                                    multiple
                                                    accept=".blend,.glb,.gltf,.fbx,.obj,.stl,.png"
                                                    onChange={async (e) => {
                                                        await handleAddModelFiles(
                                                            e.target.files,
                                                        );
                                                        e.target.value = '';
                                                    }}
                                                    className="sr-only"
                                                />
                                                {modelFiles.length > 0 ? (
                                                    <>
                                                        <span className="rounded-lg bg-td-blue-bright px-2.5 py-1 text-[11px] font-bold text-td-canvas uppercase">
                                                            {modelFiles.length}{' '}
                                                            File Dipilih
                                                        </span>
                                                        <p className="mt-2 max-w-full truncate text-xs font-bold">
                                                            {formatsSummary}
                                                        </p>
                                                        <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                            Total{' '}
                                                            {formatBytes(
                                                                totalFilesSize,
                                                            )}{' '}
                                                            &middot; Klik untuk
                                                            tambah file lagi
                                                        </p>
                                                    </>
                                                ) : (
                                                    <>
                                                        <p className="text-xs font-semibold text-td-canvas dark:text-td-ink">
                                                            {lang === 'id'
                                                                ? 'Pilih 1 atau banyak file sekaligus'
                                                                : 'Choose one or multiple files'}
                                                        </p>
                                                        <p className="mt-1 text-[11px] text-td-steel dark:text-td-text-soft">
                                                            .blend, .glb, .gltf,
                                                            .fbx, .obj, .stl,
                                                            .png &middot; Max
                                                            100 MB/file
                                                        </p>
                                                    </>
                                                )}
                                            </label>
                                        </div>
                                    </div>

                                    {modelFiles.length > 0 && (
                                        <div className="mt-4 space-y-2 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <p className="text-xs font-bold text-td-canvas dark:text-td-ink">
                                                    Daftar File Terlampir (
                                                    {modelFiles.length})
                                                </p>
                                                {tier === 'premium' && (
                                                    <span className="text-[11px] font-semibold text-td-blue dark:text-td-blue-bright">
                                                        Total Akumulasi: Rp{' '}
                                                        {Number(
                                                            totalFilesPrice || 0,
                                                        ).toLocaleString(
                                                            'id-ID',
                                                        )}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6EEF8] bg-[#FAFBFD] px-3 py-2 dark:border-td-surface dark:bg-td-canvas/40">
                                                <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-td-canvas dark:text-td-ink">
                                                    <input
                                                        type="checkbox"
                                                        checked={
                                                            modelFiles.length > 0 &&
                                                            selectedModelIds.length ===
                                                                modelFiles.length
                                                        }
                                                        onChange={(e) =>
                                                            setSelectedModelIds(
                                                                e.target.checked
                                                                    ? modelFiles.map(
                                                                          (m) => m.id,
                                                                      )
                                                                    : [],
                                                            )
                                                        }
                                                        className="h-3.5 w-3.5 rounded accent-td-blue"
                                                    />
                                                    <span>Pilih Semua ({modelFiles.length})</span>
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

                                            <div className="space-y-2">
                                                {modelFiles.map((entry) => {
                                                    const isPrimary =
                                                        primaryEntry?.id ===
                                                        entry.id;
                                                    const isChecked =
                                                        selectedModelIds.includes(
                                                            entry.id,
                                                        );
                                                    return (
                                                        <div
                                                            key={entry.id}
                                                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 py-2.5 dark:border-td-surface dark:bg-td-canvas/70"
                                                        >
                                                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isChecked}
                                                                    onChange={(e) =>
                                                                        setSelectedModelIds(
                                                                            (prev) =>
                                                                                e.target.checked
                                                                                    ? [...prev, entry.id]
                                                                                    : prev.filter(
                                                                                          (id) =>
                                                                                              id !==
                                                                                              entry.id,
                                                                                      ),
                                                                        )
                                                                    }
                                                                    className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded accent-td-blue"
                                                                />
                                                                <span className="shrink-0 rounded-md bg-td-blue-bright px-2 py-0.5 text-[10px] font-bold text-td-canvas uppercase">
                                                                    .{entry.ext}
                                                                </span>
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-xs font-semibold">
                                                                        {
                                                                            entry
                                                                                .file
                                                                                .name
                                                                        }
                                                                    </p>
                                                                    <p className="text-[10px] text-td-steel dark:text-td-text-soft">
                                                                        {formatBytes(
                                                                            entry
                                                                                .file
                                                                                .size,
                                                                        )}
                                                                        {isPrimary
                                                                            ? ' · Preview 3D Utama'
                                                                            : ''}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-2">
                                                                {tier ===
                                                                    'premium' && (
                                                                    <label className="flex items-center gap-1.5 text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                                                        <span>
                                                                            Rp
                                                                        </span>
                                                                        <input
                                                                            type="text"
                                                                            inputMode="numeric"
                                                                            value={formatRupiahInput(
                                                                                entry.price,
                                                                            )}
                                                                            onChange={(
                                                                                e,
                                                                            ) =>
                                                                                handleFilePriceChange(
                                                                                    entry.id,
                                                                                    parseRupiahDigits(
                                                                                        e
                                                                                            .target
                                                                                            .value,
                                                                                    ),
                                                                                )
                                                                            }
                                                                            placeholder="0"
                                                                            className="h-8 w-24 rounded-lg border border-[#C5D3E6] bg-white px-2 text-xs font-bold text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-recessed dark:text-td-ink"
                                                                        />
                                                                    </label>
                                                                )}
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleRemoveModelFile(
                                                                            entry.id,
                                                                        )
                                                                    }
                                                                    aria-label={`Hapus ${entry.file.name}`}
                                                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE4F0] bg-white text-xs font-bold text-td-steel transition-colors hover:border-[#FCA5A5] hover:text-[#DC2626] dark:border-td-surface dark:bg-td-recessed dark:text-td-text-soft"
                                                                >
                                                                    ×
                                                                </button>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {/* Separate Uploads: License File & Texture Files (Hidden from Homepage Card) */}
                                    <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#EDF2F8] pt-5 sm:grid-cols-2 dark:border-td-surface">
                                        {/* License Files Upload (Multiple, Hidden from Homepage Card) */}
                                        <div className="rounded-xl border border-[#DCE4F0] bg-[#FAFBFD] p-4 dark:border-td-surface dark:bg-td-canvas/40">
                                            <div className="flex items-center justify-between gap-2">
                                                <label className="block text-xs font-bold text-td-canvas dark:text-td-ink">
                                                    {lang === 'id'
                                                        ? 'File Lisensi (Bisa Banyak File)'
                                                        : 'License Files (Multiple)'}
                                                </label>
                                                <span className="rounded-md bg-[#EEF5FC] px-2 py-0.5 text-[10px] font-semibold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                                    {licenseFiles.length > 0
                                                        ? `${licenseFiles.length} file`
                                                        : 'Hidden di Card'}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                Dokumen lisensi (.pdf, .txt, .md, .docx · Max 10 MB/file). Tidak tampil di card depan.
                                            </p>

                                            <label className="mt-3 flex min-h-[84px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#C5D3E6] bg-white px-3 py-3 text-center transition-colors hover:border-td-blue dark:border-td-steel dark:bg-td-recessed dark:hover:border-td-blue-bright">
                                                <input
                                                    type="file"
                                                    multiple
                                                    accept=".pdf,.txt,.md,.docx"
                                                    onChange={handleLicenseFilesChange}
                                                    className="sr-only"
                                                />
                                                <p className="text-xs font-semibold text-td-canvas dark:text-td-ink">
                                                    {licenseFiles.length > 0
                                                        ? `Tambah file lisensi (${licenseFiles.length} dipilih)`
                                                        : 'Pilih 1 atau banyak file lisensi'}
                                                </p>
                                                <p className="mt-0.5 text-[10px] text-td-steel dark:text-td-text-soft">
                                                    .pdf, .txt, .md, .docx
                                                </p>
                                            </label>

                                            {licenseFiles.length > 0 && (
                                                <div className="mt-2.5 space-y-2">
                                                    <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E6EEF8] bg-white px-2.5 py-1.5 dark:border-td-surface dark:bg-td-recessed">
                                                        <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold">
                                                            <input
                                                                type="checkbox"
                                                                checked={
                                                                    licenseFiles.length > 0 &&
                                                                    selectedLicenseIds.length ===
                                                                        licenseFiles.length
                                                                }
                                                                onChange={(e) =>
                                                                    setSelectedLicenseIds(
                                                                        e.target.checked
                                                                            ? licenseFiles.map(
                                                                                  (l) => l.id,
                                                                              )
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
                                                    <div className="max-h-36 space-y-1.5 overflow-y-auto pr-0.5">
                                                        {licenseFiles.map((lic) => (
                                                            <div
                                                                key={lic.id}
                                                                className="flex items-center justify-between gap-2 rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1.5 dark:border-td-surface dark:bg-td-recessed"
                                                            >
                                                                <div className="flex min-w-0 items-center gap-2">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={selectedLicenseIds.includes(
                                                                            lic.id,
                                                                        )}
                                                                        onChange={(e) =>
                                                                            setSelectedLicenseIds(
                                                                                (prev) =>
                                                                                    e.target.checked
                                                                                        ? [...prev, lic.id]
                                                                                        : prev.filter(
                                                                                              (id) =>
                                                                                                  id !==
                                                                                                  lic.id,
                                                                                          ),
                                                                            )
                                                                        }
                                                                        className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded accent-td-blue"
                                                                    />
                                                                    <span className="shrink-0 rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[9px] font-bold text-td-steel uppercase dark:bg-td-canvas dark:text-td-text-soft">
                                                                        .{lic.ext}
                                                                    </span>
                                                                    <p className="truncate text-[11px] font-semibold text-td-canvas dark:text-td-ink">
                                                                        {lic.file.name}
                                                                    </p>
                                                                </div>
                                                                <div className="flex shrink-0 items-center gap-2">
                                                                    <span className="text-[10px] text-td-steel">
                                                                        {formatBytes(lic.file.size)}
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleRemoveLicenseFile(lic.id)
                                                                        }
                                                                        aria-label={`Hapus ${lic.file.name}`}
                                                                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[#DCE4F0] text-xs font-bold text-td-steel hover:border-rose-300 hover:text-rose-600 dark:border-td-surface"
                                                                    >
                                                                        ×
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Texture Files Upload (Multiple + Drag & Drop Folder, Hidden from Homepage Card) */}
                                        <div
                                            onDragOver={(e) => {
                                                e.preventDefault();
                                                setIsDraggingTexture(true);
                                            }}
                                            onDragLeave={() =>
                                                setIsDraggingTexture(false)
                                            }
                                            onDrop={handleTextureFolderDrop}
                                            className={`rounded-xl border p-4 transition-colors ${
                                                isDraggingTexture
                                                    ? 'border-td-blue-bright bg-[#EEF5FC] ring-2 ring-td-blue-bright/25 dark:bg-td-blue/15'
                                                    : 'border-[#DCE4F0] bg-[#FAFBFD] dark:border-td-surface dark:bg-td-canvas/40'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <label className="block text-xs font-bold text-td-canvas dark:text-td-ink">
                                                    {lang === 'id'
                                                        ? 'File Tekstur (Folder / Banyak File)'
                                                        : 'Texture Files (Folder / Multiple)'}
                                                </label>
                                                <span className="rounded-md bg-[#EEF5FC] px-2 py-0.5 text-[10px] font-semibold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                                    {textureFiles.length > 0
                                                        ? `${textureFiles.length} file`
                                                        : 'Hidden di Card'}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                Tarik &amp; lepas (drag &amp; drop) folder langsung ke kotak ini agar tanpa popup browser, atau pilih lewat tombol di bawah.
                                            </p>

                                            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                <label className="flex min-h-[84px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-td-blue/60 bg-white px-3 py-3 text-center transition-colors hover:border-td-blue hover:bg-[#F5F9FF] dark:border-td-blue-bright/50 dark:bg-td-recessed dark:hover:border-td-blue-bright">
                                                    <input
                                                        type="file"
                                                        multiple
                                                        webkitdirectory=""
                                                        directory=""
                                                        onChange={(e) =>
                                                            handleTextureFilesChange(e, true)
                                                        }
                                                        className="sr-only"
                                                    />
                                                    <p className="text-xs font-bold text-td-blue dark:text-td-blue-bright">
                                                        Pilih Folder Tekstur
                                                    </p>
                                                    <p className="mt-0.5 text-[10px] text-td-steel dark:text-td-text-soft">
                                                        Unggah 1 folder sekaligus
                                                    </p>
                                                </label>

                                                <label className="flex min-h-[84px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#C5D3E6] bg-white px-3 py-3 text-center transition-colors hover:border-td-blue dark:border-td-steel dark:bg-td-recessed dark:hover:border-td-blue-bright">
                                                    <input
                                                        type="file"
                                                        multiple
                                                        accept=".png,.jpg,.jpeg,.webp,.tga,.tif,.tiff,.exr,.hdr,.zip"
                                                        onChange={(e) =>
                                                            handleTextureFilesChange(e, false)
                                                        }
                                                        className="sr-only"
                                                    />
                                                    <p className="text-xs font-semibold text-td-canvas dark:text-td-ink">
                                                        Pilih Banyak File
                                                    </p>
                                                    <p className="mt-0.5 text-[10px] text-td-steel dark:text-td-text-soft">
                                                        BaseColor, Normal, ORM
                                                    </p>
                                                </label>
                                            </div>

                                            {textureFiles.length > 0 && (
                                                <div className="mt-2.5 space-y-2">
                                                    <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E6EEF8] bg-white px-2.5 py-1.5 dark:border-td-surface dark:bg-td-recessed">
                                                        <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold">
                                                            <input
                                                                type="checkbox"
                                                                checked={
                                                                    textureFiles.length > 0 &&
                                                                    selectedTextureIds.length ===
                                                                        textureFiles.length
                                                                }
                                                                onChange={(e) =>
                                                                    setSelectedTextureIds(
                                                                        e.target.checked
                                                                            ? textureFiles.map(
                                                                                  (t) => t.id,
                                                                              )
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
                                                    <div className="max-h-36 space-y-1.5 overflow-y-auto pr-0.5">
                                                        {textureFiles.map((tex) => (
                                                            <div
                                                                key={tex.id}
                                                                className="flex items-center justify-between gap-2 rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1.5 dark:border-td-surface dark:bg-td-recessed"
                                                            >
                                                                <div className="flex min-w-0 items-center gap-2">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={selectedTextureIds.includes(
                                                                            tex.id,
                                                                        )}
                                                                        onChange={(e) =>
                                                                            setSelectedTextureIds(
                                                                                (prev) =>
                                                                                    e.target.checked
                                                                                        ? [...prev, tex.id]
                                                                                        : prev.filter(
                                                                                              (id) =>
                                                                                                  id !==
                                                                                                  tex.id,
                                                                                          ),
                                                                            )
                                                                        }
                                                                        className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded accent-td-blue"
                                                                    />
                                                                    <span className="shrink-0 rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[9px] font-bold text-td-steel uppercase dark:bg-td-canvas dark:text-td-text-soft">
                                                                        .{tex.ext}
                                                                    </span>
                                                                    <p
                                                                        title={tex.displayName || tex.file.name}
                                                                        className="truncate text-[11px] font-semibold text-td-canvas dark:text-td-ink"
                                                                    >
                                                                        {tex.displayName || tex.file.name}
                                                                    </p>
                                                                </div>
                                                                <div className="flex shrink-0 items-center gap-2">
                                                                    <span className="text-[10px] text-td-steel">
                                                                        {formatBytes(tex.file.size)}
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleRemoveTextureFile(tex.id)
                                                                        }
                                                                        aria-label={`Hapus ${tex.file.name}`}
                                                                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[#DCE4F0] text-xs font-bold text-td-steel hover:border-rose-300 hover:text-rose-600 dark:border-td-surface"
                                                                    >
                                                                        ×
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </section>

                                {/* 2. Informasi Dasar */}
                                <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                                    <h2 className="text-sm font-bold sm:text-base">
                                        {lang === 'id'
                                            ? '2. Informasi Dasar & Deskripsi'
                                            : '2. Basic Info & Description'}
                                    </h2>

                                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-xs font-semibold">
                                                {lang === 'id'
                                                    ? 'Judul Model *'
                                                    : 'Model Title *'}
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={title}
                                                onChange={(e) =>
                                                    setTitle(e.target.value)
                                                }
                                                placeholder="Stylized Studio Character"
                                                className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold">
                                                {lang === 'id'
                                                    ? 'Kategori'
                                                    : 'Category'}
                                            </label>
                                            <CustomSelect
                                                value={categoryId}
                                                onChange={setCategoryId}
                                                searchable
                                                placeholder={
                                                    lang === 'id'
                                                        ? '-- Pilih Kategori --'
                                                        : '-- Select Category --'
                                                }
                                                searchPlaceholder={
                                                    lang === 'id'
                                                        ? 'Cari kategori...'
                                                        : 'Search category...'
                                                }
                                                options={categories.map(
                                                    (cat) => ({
                                                        value: String(cat.id),
                                                        label: cat.name,
                                                    }),
                                                )}
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-semibold">
                                                {lang === 'id'
                                                    ? 'Deskripsi Lengkap'
                                                    : 'Full Description'}
                                            </label>
                                            <textarea
                                                rows={3}
                                                value={description}
                                                onChange={(e) =>
                                                    setDescription(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={
                                                    lang === 'id'
                                                        ? 'Jelaskan topologi, material PBR, kelengkapan rig, dan kegunaan aset 3D ini...'
                                                        : 'Describe topology, PBR materials, rigging, and use cases...'
                                                }
                                                className="mt-1.5 w-full rounded-xl border border-[#C5D3E6] bg-white p-3 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-semibold">
                                                Tags (pisahkan dengan koma)
                                            </label>
                                            <input
                                                type="text"
                                                value={tags}
                                                onChange={(e) =>
                                                    setTags(e.target.value)
                                                }
                                                placeholder="Character, Blender, PBR, Cycles & Eevee"
                                                className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            />
                                        </div>
                                    </div>

                                    {modelFiles.length > 0 && (
                                        <div className="mt-4 space-y-2 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <p className="text-xs font-bold text-td-canvas dark:text-td-ink">
                                                    Daftar File Terlampir (
                                                    {modelFiles.length})
                                                </p>
                                                {tier === 'premium' && (
                                                    <span className="text-[11px] font-semibold text-td-blue dark:text-td-blue-bright">
                                                        Total Akumulasi: Rp{' '}
                                                        {Number(
                                                            totalFilesPrice || 0,
                                                        ).toLocaleString(
                                                            'id-ID',
                                                        )}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6EEF8] bg-[#FAFBFD] px-3 py-2 dark:border-td-surface dark:bg-td-canvas/40">
                                                <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-td-canvas dark:text-td-ink">
                                                    <input
                                                        type="checkbox"
                                                        checked={
                                                            modelFiles.length > 0 &&
                                                            selectedModelIds.length ===
                                                                modelFiles.length
                                                        }
                                                        onChange={(e) =>
                                                            setSelectedModelIds(
                                                                e.target.checked
                                                                    ? modelFiles.map(
                                                                          (m) => m.id,
                                                                      )
                                                                    : [],
                                                            )
                                                        }
                                                        className="h-3.5 w-3.5 rounded accent-td-blue"
                                                    />
                                                    <span>Pilih Semua ({modelFiles.length})</span>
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

                                            <div className="space-y-2">
                                                {modelFiles.map((entry) => {
                                                    const isPrimary =
                                                        primaryEntry?.id ===
                                                        entry.id;
                                                    const isChecked =
                                                        selectedModelIds.includes(
                                                            entry.id,
                                                        );
                                                    return (
                                                        <div
                                                            key={entry.id}
                                                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 py-2.5 dark:border-td-surface dark:bg-td-canvas/70"
                                                        >
                                                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isChecked}
                                                                    onChange={(e) =>
                                                                        setSelectedModelIds(
                                                                            (prev) =>
                                                                                e.target.checked
                                                                                    ? [...prev, entry.id]
                                                                                    : prev.filter(
                                                                                          (id) =>
                                                                                              id !==
                                                                                              entry.id,
                                                                                      ),
                                                                        )
                                                                    }
                                                                    className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded accent-td-blue"
                                                                />
                                                                <span className="shrink-0 rounded-md bg-td-blue-bright px-2 py-0.5 text-[10px] font-bold text-td-canvas uppercase">
                                                                    .{entry.ext}
                                                                </span>
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-xs font-semibold">
                                                                        {
                                                                            entry
                                                                                .file
                                                                                .name
                                                                        }
                                                                    </p>
                                                                    <p className="text-[10px] text-td-steel dark:text-td-text-soft">
                                                                        {formatBytes(
                                                                            entry
                                                                                .file
                                                                                .size,
                                                                        )}
                                                                        {isPrimary
                                                                            ? ' · Preview 3D Utama'
                                                                            : ''}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-2">
                                                                {tier ===
                                                                    'premium' && (
                                                                    <label className="flex items-center gap-1.5 text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                                                        <span>
                                                                            Rp
                                                                        </span>
                                                                        <input
                                                                            type="text"
                                                                            inputMode="numeric"
                                                                            value={formatRupiahInput(
                                                                                entry.price,
                                                                            )}
                                                                            onChange={(
                                                                                e,
                                                                            ) =>
                                                                                handleFilePriceChange(
                                                                                    entry.id,
                                                                                    parseRupiahDigits(
                                                                                        e
                                                                                            .target
                                                                                            .value,
                                                                                    ),
                                                                                )
                                                                            }
                                                                            placeholder="0"
                                                                            className="h-8 w-24 rounded-lg border border-[#C5D3E6] bg-white px-2 text-xs font-bold text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-recessed dark:text-td-ink"
                                                                        />
                                                                    </label>
                                                                )}
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleRemoveModelFile(
                                                                            entry.id,
                                                                        )
                                                                    }
                                                                    aria-label={`Hapus ${entry.file.name}`}
                                                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE4F0] bg-white text-xs font-bold text-td-steel transition-colors hover:border-[#FCA5A5] hover:text-[#DC2626] dark:border-td-surface dark:bg-td-recessed dark:text-td-text-soft"
                                                                >
                                                                    ×
                                                                </button>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </section>

                                {/* 3. Harga, Lisensi & Spesifikasi Teknis */}
                                <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                                    <h2 className="text-sm font-bold sm:text-base">
                                        {lang === 'id'
                                            ? '3. Harga, Lisensi & Spesifikasi Teknis'
                                            : '3. Pricing, License & Technical Specs'}
                                    </h2>

                                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-xs font-semibold">
                                                Tier Aset
                                            </label>
                                            <div className="mt-1.5 grid grid-cols-2 gap-2">
                                                {[
                                                    {
                                                        id: 'free',
                                                        label: 'Gratis',
                                                    },
                                                    {
                                                        id: 'premium',
                                                        label: 'Premium',
                                                    },
                                                ].map((opt) => (
                                                    <button
                                                        key={opt.id}
                                                        type="button"
                                                        onClick={() =>
                                                            setTier(opt.id)
                                                        }
                                                        className={`h-10 cursor-pointer rounded-xl border text-xs font-semibold transition-colors ${
                                                            tier === opt.id
                                                                ? 'border-td-blue-bright bg-td-blue-bright text-td-canvas'
                                                                : 'border-[#C5D3E6] bg-[#F7FAFE] text-td-steel dark:border-td-steel dark:bg-td-canvas dark:text-td-text'
                                                        }`}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between gap-2">
                                                <label className="block text-xs font-semibold">
                                                    Harga Paket Lengkap (Rp)
                                                </label>
                                                {tier === 'premium' &&
                                                    priceManuallyEdited &&
                                                    modelFiles.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setPriceManuallyEdited(
                                                                    false,
                                                                );
                                                                setPrice(
                                                                    String(
                                                                        totalFilesPrice,
                                                                    ),
                                                                );
                                                            }}
                                                            className="cursor-pointer text-[11px] font-semibold text-td-blue hover:underline dark:text-td-blue-bright"
                                                        >
                                                            Ikuti Total (Rp{' '}
                                                            {Number(
                                                                totalFilesPrice ||
                                                                    0,
                                                            ).toLocaleString(
                                                                'id-ID',
                                                            )}
                                                            )
                                                        </button>
                                                    )}
                                            </div>
                                            {tier === 'premium' ? (
                                                <div className="relative mt-1.5">
                                                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-bold text-td-steel dark:text-td-text-soft">
                                                        Rp
                                                    </span>
                                                    <input
                                                        type="text"
                                                        inputMode="numeric"
                                                        value={formatRupiahInput(
                                                            price,
                                                        )}
                                                        onChange={(e) => {
                                                            setPriceManuallyEdited(
                                                                true,
                                                            );
                                                            setPrice(
                                                                parseRupiahDigits(
                                                                    e.target
                                                                        .value,
                                                                ),
                                                            );
                                                        }}
                                                        placeholder="0"
                                                        className="h-10 w-full rounded-xl border border-[#C5D3E6] bg-white pr-3 pl-9 text-sm font-bold focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="mt-1.5 flex h-10 w-full items-center rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-semibold text-td-steel dark:border-td-surface dark:bg-td-canvas/60 dark:text-td-text-soft">
                                                    Gratis (Rp 0)
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold">
                                                Lisensi
                                            </label>
                                            <CustomSelect
                                                value={licenseType}
                                                onChange={setLicenseType}
                                                options={[
                                                    {
                                                        value: 'Royalty-Free Commercial',
                                                        label: 'Royalty-Free Commercial',
                                                    },
                                                    {
                                                        value: 'Personal Use Only',
                                                        label: 'Personal Use Only',
                                                    },
                                                ]}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold">
                                                Versi Blender
                                            </label>
                                            <CustomSelect
                                                value={blenderVersion}
                                                onChange={setBlenderVersion}
                                                options={[
                                                    {
                                                        value: 'Blender 4.2+',
                                                        label: 'Blender 4.2+',
                                                    },
                                                    {
                                                        value: 'Blender 4.1+',
                                                        label: 'Blender 4.1+',
                                                    },
                                                    {
                                                        value: 'Blender 4.0+',
                                                        label: 'Blender 4.0+',
                                                    },
                                                    {
                                                        value: 'Blender 5.3+',
                                                        label: 'Blender 5.3+',
                                                    },
                                                ]}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold">
                                                Tekstur / Material
                                            </label>
                                            <CustomSelect
                                                value={textures}
                                                onChange={setTextures}
                                                options={[
                                                    {
                                                        value: '4K PBR',
                                                        label: '4K PBR',
                                                    },
                                                    {
                                                        value: '2K PBR',
                                                        label: '2K PBR',
                                                    },
                                                    {
                                                        value: '1K PBR',
                                                        label: '1K PBR',
                                                    },
                                                    {
                                                        value: 'Procedural',
                                                        label: 'Procedural',
                                                    },
                                                ]}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold">
                                                Render Engine
                                            </label>
                                            <CustomSelect
                                                value={renderEngine}
                                                onChange={setRenderEngine}
                                                options={[
                                                    {
                                                        value: 'Cycles & Eevee',
                                                        label: 'Cycles & Eevee',
                                                    },
                                                    {
                                                        value: 'Cycles',
                                                        label: 'Cycles',
                                                    },
                                                    {
                                                        value: 'Eevee',
                                                        label: 'Eevee',
                                                    },
                                                ]}
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                                            <input
                                                type="checkbox"
                                                checked={uvMapped}
                                                onChange={(e) =>
                                                    setUvMapped(
                                                        e.target.checked,
                                                    )
                                                }
                                                className="h-4 w-4 accent-td-blue-bright"
                                            />
                                            <span>UV Mapped (Unwrapped)</span>
                                        </label>

                                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                                            <input
                                                type="checkbox"
                                                checked={rigged}
                                                onChange={(e) =>
                                                    setRigged(e.target.checked)
                                                }
                                                className="h-4 w-4 accent-td-blue-bright"
                                            />
                                            <span>Rigged / Armature</span>
                                        </label>

                                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-td-blue dark:text-td-blue-bright">
                                            <input
                                                type="checkbox"
                                                checked={publishNow}
                                                onChange={(e) =>
                                                    setPublishNow(
                                                        e.target.checked,
                                                    )
                                                }
                                                className="h-4 w-4 accent-td-blue-bright"
                                            />
                                            <span>
                                                {lang === 'id'
                                                    ? 'Langsung Publish ke Frontend'
                                                    : 'Publish Immediately'}
                                            </span>
                                        </label>
                                    </div>

                                    {/* Editable Card Checklist */}
                                    <div className="mt-4 space-y-2.5 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div>
                                                <p className="text-xs font-bold text-td-canvas dark:text-td-ink">
                                                    {lang === 'id'
                                                        ? 'Checklist Keunggulan di Card'
                                                        : 'Card Checklist Highlights'}
                                                </p>
                                                <p className="text-[11px] text-td-steel dark:text-td-text-soft">
                                                    {lang === 'id'
                                                        ? 'Tampil langsung di card pratinjau & halaman detail produk.'
                                                        : 'Shown on the preview card and product detail page.'}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {customChecklist !== null && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setCustomChecklist(
                                                                null,
                                                            )
                                                        }
                                                        className="cursor-pointer rounded-lg border border-[#DCE4F0] px-2.5 py-1 text-[11px] font-semibold text-td-steel hover:border-td-blue hover:text-td-blue dark:border-td-surface dark:text-td-text-soft"
                                                    >
                                                        Reset Otomatis
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={
                                                        handleAddChecklistItem
                                                    }
                                                    disabled={
                                                        activeChecklist.length >=
                                                        12
                                                    }
                                                    className="cursor-pointer rounded-lg bg-[#EEF5FC] px-2.5 py-1 text-[11px] font-semibold text-td-blue hover:bg-[#DCEBFA] disabled:opacity-50 dark:bg-td-blue/20 dark:text-td-blue-bright"
                                                >
                                                    + Tambah Poin
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            {activeChecklist.map(
                                                (item, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="flex items-center gap-2"
                                                    >
                                                        <span className="text-xs font-bold text-td-blue dark:text-td-blue-bright">
                                                            &#10003;
                                                        </span>
                                                        <input
                                                            type="text"
                                                            maxLength={160}
                                                            value={item}
                                                            onChange={(e) =>
                                                                handleChecklistItemChange(
                                                                    idx,
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Contoh: Topologi quad siap animasi"
                                                            className="h-9 flex-1 rounded-xl border border-[#C5D3E6] bg-white px-3 text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleRemoveChecklistItem(
                                                                    idx,
                                                                )
                                                            }
                                                            aria-label="Hapus poin checklist"
                                                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] text-xs font-bold text-td-steel hover:border-[#FCA5A5] hover:text-[#DC2626] dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </div>

                                    {modelFiles.length > 0 && (
                                        <div className="mt-4 space-y-2 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <p className="text-xs font-bold text-td-canvas dark:text-td-ink">
                                                    Daftar File Terlampir (
                                                    {modelFiles.length})
                                                </p>
                                                {tier === 'premium' && (
                                                    <span className="text-[11px] font-semibold text-td-blue dark:text-td-blue-bright">
                                                        Total Akumulasi: Rp{' '}
                                                        {Number(
                                                            totalFilesPrice || 0,
                                                        ).toLocaleString(
                                                            'id-ID',
                                                        )}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6EEF8] bg-[#FAFBFD] px-3 py-2 dark:border-td-surface dark:bg-td-canvas/40">
                                                <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-td-canvas dark:text-td-ink">
                                                    <input
                                                        type="checkbox"
                                                        checked={
                                                            modelFiles.length > 0 &&
                                                            selectedModelIds.length ===
                                                                modelFiles.length
                                                        }
                                                        onChange={(e) =>
                                                            setSelectedModelIds(
                                                                e.target.checked
                                                                    ? modelFiles.map(
                                                                          (m) => m.id,
                                                                      )
                                                                    : [],
                                                            )
                                                        }
                                                        className="h-3.5 w-3.5 rounded accent-td-blue"
                                                    />
                                                    <span>Pilih Semua ({modelFiles.length})</span>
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

                                            <div className="space-y-2">
                                                {modelFiles.map((entry) => {
                                                    const isPrimary =
                                                        primaryEntry?.id ===
                                                        entry.id;
                                                    const isChecked =
                                                        selectedModelIds.includes(
                                                            entry.id,
                                                        );
                                                    return (
                                                        <div
                                                            key={entry.id}
                                                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 py-2.5 dark:border-td-surface dark:bg-td-canvas/70"
                                                        >
                                                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isChecked}
                                                                    onChange={(e) =>
                                                                        setSelectedModelIds(
                                                                            (prev) =>
                                                                                e.target.checked
                                                                                    ? [...prev, entry.id]
                                                                                    : prev.filter(
                                                                                          (id) =>
                                                                                              id !==
                                                                                              entry.id,
                                                                                      ),
                                                                        )
                                                                    }
                                                                    className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded accent-td-blue"
                                                                />
                                                                <span className="shrink-0 rounded-md bg-td-blue-bright px-2 py-0.5 text-[10px] font-bold text-td-canvas uppercase">
                                                                    .{entry.ext}
                                                                </span>
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-xs font-semibold">
                                                                        {
                                                                            entry
                                                                                .file
                                                                                .name
                                                                        }
                                                                    </p>
                                                                    <p className="text-[10px] text-td-steel dark:text-td-text-soft">
                                                                        {formatBytes(
                                                                            entry
                                                                                .file
                                                                                .size,
                                                                        )}
                                                                        {isPrimary
                                                                            ? ' · Preview 3D Utama'
                                                                            : ''}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-2">
                                                                {tier ===
                                                                    'premium' && (
                                                                    <label className="flex items-center gap-1.5 text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                                                        <span>
                                                                            Rp
                                                                        </span>
                                                                        <input
                                                                            type="text"
                                                                            inputMode="numeric"
                                                                            value={formatRupiahInput(
                                                                                entry.price,
                                                                            )}
                                                                            onChange={(
                                                                                e,
                                                                            ) =>
                                                                                handleFilePriceChange(
                                                                                    entry.id,
                                                                                    parseRupiahDigits(
                                                                                        e
                                                                                            .target
                                                                                            .value,
                                                                                    ),
                                                                                )
                                                                            }
                                                                            placeholder="0"
                                                                            className="h-8 w-24 rounded-lg border border-[#C5D3E6] bg-white px-2 text-xs font-bold text-td-canvas focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-recessed dark:text-td-ink"
                                                                        />
                                                                    </label>
                                                                )}
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleRemoveModelFile(
                                                                            entry.id,
                                                                        )
                                                                    }
                                                                    aria-label={`Hapus ${entry.file.name}`}
                                                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE4F0] bg-white text-xs font-bold text-td-steel transition-colors hover:border-[#FCA5A5] hover:text-[#DC2626] dark:border-td-surface dark:bg-td-recessed dark:text-td-text-soft"
                                                                >
                                                                    ×
                                                                </button>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </section>

                                {/* Upload Error Banner near Submit Button */}
                                {errorText && (
                                    <div
                                        role="alert"
                                        className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]"
                                    >
                                        {errorText}
                                    </div>
                                )}

                                {/* Upload Progress Bar */}
                                {uploading && (
                                    <div
                                        role="status"
                                        aria-live="polite"
                                        className="rounded-2xl border border-td-blue/30 bg-white p-4 dark:border-td-blue-bright/30 dark:bg-td-recessed"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-2.5">
                                                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-td-blue-bright border-t-transparent" />
                                                <span className="text-xs font-semibold">
                                                    {uploadStage}
                                                </span>
                                            </div>
                                            <span className="text-xs font-bold text-td-blue dark:text-td-blue-bright">
                                                {uploadProgress < 100
                                                    ? `${uploadProgress}%`
                                                    : 'Memproses...'}
                                            </span>
                                        </div>
                                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E6EEF8] dark:bg-td-surface">
                                            <div
                                                className={`h-full rounded-full bg-td-blue-bright transition-all duration-300 ${
                                                    uploadProgress >= 100
                                                        ? 'animate-pulse'
                                                        : ''
                                                }`}
                                                style={{
                                                    width: `${Math.max(8, uploadProgress)}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-wrap items-center justify-end gap-3">
                                    <Link
                                        href="/superadmin#models"
                                        className="inline-flex h-11 items-center rounded-xl border border-[#C5D3E6] bg-white px-5 text-xs font-semibold text-td-canvas hover:border-td-blue sm:text-sm dark:border-td-steel dark:bg-td-recessed dark:text-td-ink"
                                    >
                                        Batal
                                    </Link>
                                    <button
                                        type="submit"
                                        disabled={uploading}
                                        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-td-blue-bright px-6 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0] disabled:opacity-60 sm:text-sm"
                                    >
                                        {uploading && (
                                            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-td-canvas border-t-transparent" />
                                        )}
                                        <span>
                                            {uploading
                                                ? 'Mengunggah & Memproses...'
                                                : 'Simpan & Buka di Studio 3D'}
                                        </span>
                                    </button>
                                </div>
                            </div>

                            {/* Right Column: Live Detail Card Preview (mirrors /models/card-2) */}
                            <aside className="xl:col-span-4">
                                <div className="sticky top-24 rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-xs dark:border-td-surface dark:bg-td-recessed">
                                    <p className="text-[11px] font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                        {lang === 'id'
                                            ? 'Pratinjau Tampilan Produk'
                                            : 'Product Card Preview'}
                                    </p>

                                    <div className="relative mt-3 aspect-[4/3] overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#EDF2F8] dark:border-td-surface dark:bg-td-canvas">
                                        {thumbnailPreviewUrl ? (
                                            <img
                                                src={thumbnailPreviewUrl}
                                                alt="Thumbnail depan"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : localPreview.kind === 'glb' ? (
                                            <Suspense
                                                fallback={
                                                    <div className="flex h-full items-center justify-center text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                        Memuat Live 3D Preview...
                                                    </div>
                                                }
                                            >
                                                <ThreeViewer
                                                    glbUrl={localPreview.url}
                                                    mode="shaded"
                                                />
                                            </Suspense>
                                        ) : localPreview.kind === 'image' ? (
                                            <img
                                                src={localPreview.url}
                                                alt="Thumbnail preview"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full flex-col items-center justify-center px-4 text-center text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                <span>[Live 3D Preview]</span>
                                                <span className="mt-1 text-[11px] font-normal">
                                                    {primaryEntry
                                                        ? `Format .${primaryEntry.ext.toUpperCase()} siap diproses ke Studio 3D setelah simpan.`
                                                        : 'Unggah file .glb / .gltf untuk melihat preview 3D langsung di sini.'}
                                                </span>
                                            </div>
                                        )}

                                        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
                                            <span className="truncate rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-td-canvas dark:bg-td-surface/90 dark:text-td-ink">
                                                {modelFiles.length > 1
                                                    ? `${modelFiles.length} File`
                                                    : localPreview.kind === 'glb'
                                                      ? '3D Live'
                                                      : '3D'}
                                            </span>
                                            <span
                                                className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                                    tier === 'free'
                                                        ? 'bg-white/90 text-td-canvas dark:bg-td-surface/90 dark:text-td-ink'
                                                        : 'bg-td-blue-bright text-td-canvas'
                                                }`}
                                            >
                                                {tier === 'free'
                                                    ? 'Gratis'
                                                    : `Rp ${Number(price || 0).toLocaleString('id-ID')}`}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-3 flex items-center gap-2">
                                        <label className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center rounded-xl border border-[#C5D3E6] bg-[#F8FAFD] px-3 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-ink">
                                            <span>
                                                {thumbnailFile
                                                    ? 'Ganti Thumbnail Depan'
                                                    : 'Unggah Thumbnail Depan (Opsional)'}
                                            </span>
                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp"
                                                onChange={(e) => {
                                                    const chosen = e.target.files?.[0];
                                                    e.target.value = '';
                                                    if (chosen) {
                                                        setThumbnailFile(chosen);
                                                    }
                                                }}
                                                className="sr-only"
                                            />
                                        </label>
                                        {thumbnailFile && (
                                            <button
                                                type="button"
                                                onClick={() => setThumbnailFile(null)}
                                                aria-label="Hapus thumbnail"
                                                className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-xl border border-[#DCE4F0] bg-white px-3 text-xs font-semibold text-td-steel hover:border-rose-300 hover:text-rose-600 dark:border-td-surface dark:bg-td-canvas"
                                            >
                                                Hapus
                                            </button>
                                        )}
                                    </div>

                                    <div className="mt-4">
                                        <span className="rounded-full bg-[#EEF5FC] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-td-blue uppercase dark:bg-td-blue/20 dark:text-td-blue-bright">
                                            {selectedCategoryName}
                                        </span>
                                        <h3 className="mt-2 font-display text-lg font-bold">
                                            {title.trim() ||
                                                'Stylized Studio Character'}
                                        </h3>
                                        <p className="mt-1 text-xs text-td-steel dark:text-td-text-soft">
                                            {blenderVersion} &middot; {textures}{' '}
                                            &middot; {renderEngine}
                                        </p>
                                    </div>

                                    <ul className="mt-4 space-y-2 border-t border-[#EDF2F8] pt-4 text-xs text-td-steel dark:border-td-surface dark:text-td-text">
                                        {activeChecklist
                                            .map((item) => item.trim())
                                            .filter(Boolean)
                                            .map((item, idx) => (
                                                <li key={idx}>
                                                    &#10003; {item}
                                                </li>
                                            ))}
                                    </ul>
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
                    setTextureFiles((prev) => [...prev, ...confirmedFiles]);
                    setPendingTextureFolder(null);
                }}
            />

            {/* Polished Upload Progress & Success Popup Modal */}
            {(uploading || uploadSuccess) && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Status Unggah Model 3D"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#181C24]/55 p-4 backdrop-blur-xs"
                >
                    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-2xl dark:border-td-surface dark:bg-td-recessed">
                        {uploadSuccess ? (
                            <div className="p-6 text-center">
                                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#15803D] ring-4 ring-[#16A34A]/15 dark:bg-[#143324] dark:text-[#86EFAC]">
                                    <svg
                                        width="28"
                                        height="28"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M5 13l4 4L19 7"
                                            stroke="currentColor"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </span>
                                <h3 className="mt-4 font-display text-lg font-bold text-td-canvas dark:text-td-ink">
                                    Upload Berhasil!
                                </h3>
                                <p className="mt-1 text-xs leading-relaxed text-td-steel dark:text-td-text-soft">
                                    Model{' '}
                                    <strong className="text-td-canvas dark:text-td-ink">
                                        {uploadSuccess.title}
                                    </strong>{' '}
                                    telah tersimpan dengan aman di server.
                                </p>

                                <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                    <span className="rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] px-2.5 py-1 dark:border-td-surface dark:bg-td-canvas">
                                        {uploadSuccess.filesCount} File Aset
                                    </span>
                                    {uploadSuccess.texturesCount > 0 && (
                                        <span className="rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] px-2.5 py-1 dark:border-td-surface dark:bg-td-canvas">
                                            {uploadSuccess.texturesCount} Tekstur
                                        </span>
                                    )}
                                    {uploadSuccess.licensesCount > 0 && (
                                        <span className="rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] px-2.5 py-1 dark:border-td-surface dark:bg-td-canvas">
                                            {uploadSuccess.licensesCount} Lisensi
                                        </span>
                                    )}
                                </div>

                                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                                    {uploadSuccess.studioUrl && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.visit(
                                                    uploadSuccess.studioUrl,
                                                )
                                            }
                                            className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright px-4 text-xs font-bold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                                        >
                                            Lanjut ke Studio 3D
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.visit(uploadSuccess.listUrl)
                                        }
                                        className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-4 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                                    >
                                        Daftar Model
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="p-6">
                                <div className="flex items-center gap-3.5">
                                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EEF5FC] text-td-blue dark:bg-td-blue/15 dark:text-td-blue-bright">
                                        <span className="h-6 w-6 animate-spin rounded-full border-2 border-td-blue-bright border-t-transparent" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-display text-base font-bold text-td-canvas dark:text-td-ink">
                                            Mengunggah Aset 3D
                                        </h3>
                                        <p className="mt-0.5 truncate text-xs text-td-steel dark:text-td-text-soft">
                                            {uploadStage ||
                                                'Mengirim file ke server...'}
                                        </p>
                                    </div>
                                    <span className="shrink-0 font-mono text-sm font-bold text-td-blue tabular-nums dark:text-td-blue-bright">
                                        {uploadProgress}%
                                    </span>
                                </div>

                                <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-[#EDF2F8] dark:bg-td-surface">
                                    <div
                                        className="h-full rounded-full bg-td-blue-bright transition-all duration-300"
                                        style={{
                                            width: `${Math.max(6, uploadProgress)}%`,
                                        }}
                                    />
                                </div>

                                <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                    <span className="rounded-lg border border-[#E6EEF8] bg-[#F8FAFD] px-2.5 py-1 dark:border-td-surface dark:bg-td-canvas">
                                        {modelFiles.length} Aset 3D
                                    </span>
                                    {textureFiles.length > 0 && (
                                        <span className="rounded-lg border border-[#E6EEF8] bg-[#F8FAFD] px-2.5 py-1 dark:border-td-surface dark:bg-td-canvas">
                                            {textureFiles.length} File Tekstur
                                        </span>
                                    )}
                                    {licenseFiles.length > 0 && (
                                        <span className="rounded-lg border border-[#E6EEF8] bg-[#F8FAFD] px-2.5 py-1 dark:border-td-surface dark:bg-td-canvas">
                                            {licenseFiles.length} File Lisensi
                                        </span>
                                    )}
                                </div>

                                <p className="mt-4 text-[11px] text-td-steel dark:text-td-text-soft">
                                    Mohon jangan tutup halaman ini sampai proses
                                    unggah dan validasi selesai.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
