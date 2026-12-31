<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\ModelOrder;
use App\Models\ModelRating;
use App\Models\ThreeDModel;
use App\Services\ThumbnailOptimizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\Process\Process;

class ThreeDModelController extends Controller
{
    public function __construct(private ThumbnailOptimizer $thumbnailOptimizer) {}

    public function create(): Response
    {
        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Admin/UploadModel', [
            'categories' => $categories,
        ]);
    }

    public function edit(ThreeDModel $threeDModel): Response
    {
        $threeDModel->load(['category:id,name,slug', 'user:id,name']);
        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Admin/EditModel', [
            'model' => $threeDModel->toFrontendArray(true),
            'categories' => $categories,
        ]);
    }

    public function studio(ThreeDModel $threeDModel): Response
    {
        $this->ensureFilePreviewsReady($threeDModel);
        $threeDModel->load(['category:id,name,slug', 'user:id,name']);
        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Admin/ModelStudio', [
            'model' => $threeDModel->toFrontendArray(true),
            'categories' => $categories,
        ]);
    }

    public function previewGlb(ThreeDModel $threeDModel): StreamedResponse
    {
        return $this->streamModelGlb($threeDModel);
    }

    public function publicPreviewGlb(Request $request, string $slug): StreamedResponse
    {
        $model = ThreeDModel::query()
            ->where('is_published', true)
            ->where(function ($query) use ($slug): void {
                $query->where('slug', $slug);
                if (ctype_digit($slug)) {
                    $query->orWhere('id', (int) $slug);
                }
            })
            ->firstOrFail();

        $isPaid = $model->tier === 'premium' && (float) $model->price > 0;
        if ($isPaid) {
            $user = $request->user();
            $allowed = $user && (
                $user->isSuperadmin()
                || ModelOrder::query()
                    ->where('user_id', $user->id)
                    ->where('status', 'paid')
                    ->where(function ($q) use ($model): void {
                        $q->where('model_slug', $model->slug)
                            ->orWhere('model_slug', 'like', $model->slug.'::file:%');
                    })
                    ->exists()
            );

            if (! $allowed) {
                abort(403, 'Preview 3D penuh hanya tersedia untuk aset gratis atau setelah pembelian.');
            }
        }

        return $this->streamModelGlb($model);
    }

    private function streamModelGlb(ThreeDModel $threeDModel): StreamedResponse
    {
        $candidatePath = null;
        $preferredDisk = null;

        $metaFiles = is_array($threeDModel->metadata['files'] ?? null) ? $threeDModel->metadata['files'] : [];
        foreach ($metaFiles as $entry) {
            if (! is_array($entry) || empty($entry['path'])) {
                continue;
            }
            $ext = strtolower((string) ($entry['ext'] ?? pathinfo((string) $entry['path'], PATHINFO_EXTENSION)));
            if ($ext === 'glb') {
                $candidatePath = (string) $entry['path'];
                $preferredDisk = is_string($entry['disk'] ?? null) ? $entry['disk'] : 'local';
                break;
            }
        }

        if ($candidatePath === null && $threeDModel->glb_path) {
            $candidatePath = (string) $threeDModel->glb_path;
            $preferredDisk = 'local';
        }

        if ($candidatePath === null || str_contains($candidatePath, '..')) {
            abort(404, 'File GLB tidak ditemukan.');
        }

        $cleanPath = ltrim(str_replace('\\', '/', $candidatePath), '/');
        $resolvedDisk = null;
        foreach (array_unique(array_filter([$preferredDisk, 'local', 'public'])) as $diskName) {
            if (Storage::disk($diskName)->exists($cleanPath)) {
                $resolvedDisk = $diskName;
                break;
            }
        }

        if ($resolvedDisk === null) {
            abort(404, 'File GLB tidak ditemukan di storage.');
        }

        $disk = Storage::disk($resolvedDisk);
        $size = $disk->size($cleanPath);

        return response()->stream(function () use ($disk, $cleanPath): void {
            $stream = $disk->readStream($cleanPath);
            if (! is_resource($stream)) {
                return;
            }
            try {
                while (! feof($stream)) {
                    $chunk = fread($stream, 8192);
                    if ($chunk === false) {
                        break;
                    }
                    echo $chunk;
                }
            } finally {
                fclose($stream);
            }
        }, 200, [
            'Content-Type' => 'model/gltf-binary',
            'Content-Length' => (string) $size,
            'Cache-Control' => 'private, max-age=3600',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function publicIndex(): JsonResponse
    {
        $ratingsBySlug = Schema::hasTable('model_ratings')
            ? ModelRating::query()
                ->selectRaw('model_slug, ROUND(AVG(rating), 1) as avg_rating, COUNT(*) as total_ratings')
                ->groupBy('model_slug')
                ->get()
                ->mapWithKeys(fn (ModelRating $row): array => [
                    $row->model_slug => [
                        'average' => (float) $row->avg_rating,
                        'count' => (int) $row->total_ratings,
                    ],
                ])
                ->all()
            : [];

        $models = ThreeDModel::query()
            ->select([
                'id',
                'user_id',
                'category_id',
                'title',
                'slug',
                'tier',
                'price',
                'source_format',
                'thumbnail_path',
                'file_size_bytes',
                'downloads_count',
                'is_published',
                'metadata',
                'viewer_config',
                'created_at',
            ])
            ->with(['category:id,name,slug', 'user:id,name'])
            ->where('is_published', true)
            ->latest()
            ->get()
            ->map(function (ThreeDModel $model) use ($ratingsBySlug): array {
                $payload = $model->toCatalogArray();
                $rating = $ratingsBySlug[$model->slug] ?? null;
                $payload['ratingAvg'] = $rating && $rating['count'] > 0 ? $rating['average'] : 0;
                $payload['ratingCount'] = $rating['count'] ?? 0;

                return $payload;
            });

        return response()
            ->json(['data' => $models])
            ->header('Cache-Control', 'no-cache, must-revalidate');
    }

    public function publicShow(Request $request, string $slug): JsonResponse
    {
        $model = ThreeDModel::query()
            ->with(['category:id,name,slug', 'user:id,name'])
            ->where('is_published', true)
            ->where(function ($query) use ($slug): void {
                $query->where('slug', $slug);
                if (ctype_digit($slug)) {
                    $query->orWhere('id', (int) $slug);
                }
            })
            ->first();

        if (! $model) {
            return response()->json([
                'message' => 'Model 3D tidak ditemukan atau belum dipublikasikan.',
            ], 404);
        }

        $payload = $model->toFrontendArray(false);

        $ownsFullBundle = false;
        $ownedFileIds = [];

        if ($request->user()) {
            $paidSlugs = ModelOrder::query()
                ->where('user_id', $request->user()->id)
                ->where('status', 'paid')
                ->where(function ($q) use ($model): void {
                    $q->where('model_slug', $model->slug)
                        ->orWhere('model_slug', 'like', $model->slug.'::file:%');
                })
                ->pluck('model_slug')
                ->all();

            $ownsFullBundle = in_array($model->slug, $paidSlugs, true);
            $prefix = $model->slug.'::file:';
            foreach ($paidSlugs as $paidSlug) {
                if (str_starts_with($paidSlug, $prefix)) {
                    $ownedFileIds[] = substr($paidSlug, strlen($prefix));
                }
            }
        }

        $payload['owns_full_bundle'] = $ownsFullBundle;
        $payload['owned_file_ids'] = array_values(array_unique($ownedFileIds));

        $canPreviewOwnedPaid = $ownsFullBundle
            || count($ownedFileIds) > 0
            || ($request->user()?->isSuperadmin() ?? false);

        if ($canPreviewOwnedPaid && empty($payload['previewGlbUrl'])) {
            $previewRoute = '/models/'.$model->slug.'/preview-glb';
            $payload['glb_url'] = $previewRoute;
            $payload['previewGlbUrl'] = $previewRoute;
            if (is_array($payload['files'] ?? null)) {
                $payload['files'] = array_map(static function (array $f) use ($previewRoute, $ownsFullBundle, $ownedFileIds, $request): array {
                    if ($ownsFullBundle || ($request->user()?->isSuperadmin() ?? false) || in_array($f['id'] ?? '', $ownedFileIds, true)) {
                        $f['preview_glb_url'] = $previewRoute;
                    }

                    return $f;
                }, $payload['files']);
            }
        }

        return response()
            ->json(['data' => $payload])
            ->header('Cache-Control', 'private, no-cache');
    }

    private function ensureFilePreviewsReady(ThreeDModel $model): void
    {
        $metadata = is_array($model->metadata) ? $model->metadata : [];
        $files = is_array($metadata['files'] ?? null) ? $metadata['files'] : [];
        if (count($files) <= 1) {
            return;
        }

        $disk = Storage::disk('public');
        $changed = false;

        foreach ($files as $idx => $entry) {
            if (! is_array($entry) || empty($entry['path'])) {
                continue;
            }
            $ext = strtolower((string) ($entry['ext'] ?? pathinfo((string) $entry['path'], PATHINFO_EXTENSION)));
            if ($ext === 'glb') {
                if (empty($entry['preview_glb_path'])) {
                    $files[$idx]['preview_glb_path'] = $entry['path'];
                    $changed = true;
                }

                continue;
            }

            if (! in_array($ext, ['blend', 'fbx', 'obj', 'stl'], true)) {
                continue;
            }

            if (! empty($entry['preview_glb_path']) && $disk->exists((string) $entry['preview_glb_path'])) {
                continue;
            }

            if (! empty($entry['is_primary']) && $model->glb_path && $disk->exists($model->glb_path)) {
                $files[$idx]['preview_glb_path'] = $model->glb_path;
                $changed = true;

                continue;
            }

            if (! $disk->exists((string) $entry['path'])) {
                continue;
            }

            $disk->makeDirectory('models/glb');
            $glbRelative = 'models/glb/'.$model->slug.'-'.($idx + 1).'.glb';
            $err = $this->convertSourceToGlb(
                $disk->path((string) $entry['path']),
                $disk->path($glbRelative),
                $ext,
            );
            if ($err === null) {
                $files[$idx]['preview_glb_path'] = $glbRelative;
                $changed = true;
            }
        }

        if ($changed) {
            $metadata['files'] = $files;
            $model->metadata = $metadata;
            $model->save();
        }
    }

    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate(
            [
                'title' => ['required', 'string', 'max:160'],
                'category_id' => ['nullable', 'integer', 'exists:categories,id'],
                'description' => ['nullable', 'string', 'max:2000'],
                'tier' => ['required', Rule::in(['free', 'premium'])],
                'price' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
                'blender_version' => ['nullable', 'string', 'max:40'],
                'textures' => ['nullable', 'string', 'max:60'],
                'render_engine' => ['nullable', 'string', 'max:60'],
                'license_type' => ['nullable', 'string', 'max:80'],
                'tags' => ['nullable', 'string', 'max:300'],
                'uv_mapped' => ['nullable', 'boolean'],
                'rigged' => ['nullable', 'boolean'],
                'is_published' => ['nullable', 'boolean'],
                'included_features' => ['nullable', 'array', 'max:12'],
                'included_features.*' => ['nullable', 'string', 'max:160'],
                'model_file' => ['required_without:model_files', 'nullable', 'file', 'max:102400'],
                'model_files' => ['required_without:model_file', 'nullable', 'array', 'min:1', 'max:15'],
                'model_files.*' => ['file', 'max:102400'],
                'file_prices' => ['nullable', 'array'],
                'file_prices.*' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
                'license_file' => ['nullable', 'file', 'max:10240'],
                'license_files' => ['nullable', 'array', 'max:10'],
                'license_files.*' => ['file', 'max:10240'],
                'texture_files' => ['nullable', 'array', 'max:100'],
                'texture_files.*' => ['file', 'max:51200'],
                'texture_paths' => ['nullable', 'array', 'max:100'],
                'texture_paths.*' => ['nullable', 'string', 'max:260'],
                'thumbnail' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            ],
            [
                'title.required' => 'Judul model 3D wajib diisi.',
                'model_file.required_without' => 'Unggah minimal satu file aset (.blend, .glb, .gltf, .fbx, .obj, .stl, atau .png).',
                'model_files.required_without' => 'Unggah minimal satu file aset (.blend, .glb, .gltf, .fbx, .obj, .stl, atau .png).',
                'model_file.max' => 'Ukuran setiap file model maksimal 100 MB.',
                'model_files.*.max' => 'Ukuran setiap file model maksimal 100 MB.',
                'license_file.max' => 'Ukuran file lisensi maksimal 10 MB.',
                'license_files.*.max' => 'Ukuran setiap file lisensi maksimal 10 MB.',
                'texture_files.*.max' => 'Ukuran setiap file tekstur maksimal 50 MB.',
                'thumbnail.image' => 'Thumbnail harus berupa file gambar.',
            ],
        );

        $uploadedFiles = $request->file('model_files');
        if (! is_array($uploadedFiles) || $uploadedFiles === []) {
            $singleFile = $request->file('model_file');
            $uploadedFiles = $singleFile ? [$singleFile] : [];
        }

        if ($uploadedFiles === []) {
            return $this->errorResponse($request, [
                'model_file' => 'Unggah minimal satu file aset 3D.',
            ]);
        }

        $allowedExtensions = ['blend', 'glb', 'gltf', 'fbx', 'obj', 'stl', 'png'];

        foreach ($uploadedFiles as $idx => $uploaded) {
            $ext = strtolower($uploaded->getClientOriginalExtension());
            if (! in_array($ext, $allowedExtensions, true)) {
                return $this->errorResponse($request, [
                    'model_file' => 'File ke-'.($idx + 1)." (.{$ext}) tidak didukung. Gunakan .blend, .glb, .gltf, .fbx, .obj, .stl, atau .png.",
                ]);
            }

            $contentError = $this->validateModelFileContents($uploaded->getRealPath(), $ext);
            if ($contentError !== null) {
                return $this->errorResponse($request, [
                    'model_file' => $contentError,
                ]);
            }
        }

        if ($request->hasFile('thumbnail') && ! $this->isValidRasterImage($request->file('thumbnail')->getRealPath())) {
            return $this->errorResponse($request, [
                'thumbnail' => 'File gambar thumbnail tidak valid atau disamarkan.',
            ]);
        }

        // Validate optional license files (single or multiple)
        $allowedLicenseExts = ['pdf', 'txt', 'md', 'docx'];
        $uploadedLicenses = $request->file('license_files');
        if (! is_array($uploadedLicenses)) {
            $singleLicense = $request->file('license_file');
            $uploadedLicenses = $singleLicense ? [$singleLicense] : [];
        }
        foreach ($uploadedLicenses as $lIdx => $licFile) {
            $licExt = strtolower($licFile->getClientOriginalExtension());
            if (! in_array($licExt, $allowedLicenseExts, true)) {
                return $this->errorResponse($request, [
                    'license_files' => 'File lisensi ke-'.($lIdx + 1).' harus berformat .pdf, .txt, .md, atau .docx.',
                ]);
            }
            $licBytes = @file_get_contents($licFile->getRealPath(), false, null, 0, 8192);
            if ($licBytes === false || preg_match('/<\?php|<\?=|<script\b|__halt_compiler/i', $licBytes)) {
                return $this->errorResponse($request, [
                    'license_files' => 'File lisensi ke-'.($lIdx + 1).' ditolak karena mengandung kode berbahaya.',
                ]);
            }
        }

        // Validate optional texture files (multiple)
        $allowedTextureExts = ['png', 'jpg', 'jpeg', 'webp', 'tga', 'tif', 'tiff', 'exr', 'hdr', 'zip'];
        $rasterTextureExts = ['png', 'jpg', 'jpeg', 'webp'];
        $uploadedTextures = $request->file('texture_files');
        if (! is_array($uploadedTextures)) {
            $uploadedTextures = [];
        }
        foreach ($uploadedTextures as $tIdx => $texFile) {
            $tExt = strtolower($texFile->getClientOriginalExtension());
            if (! in_array($tExt, $allowedTextureExts, true)) {
                return $this->errorResponse($request, [
                    'texture_files' => 'File tekstur ke-'.($tIdx + 1)." (.{$tExt}) tidak didukung. Gunakan .png, .jpg, .webp, .tga, .tif, .exr, .hdr, atau .zip.",
                ]);
            }
            if (in_array($tExt, $rasterTextureExts, true) && ! $this->isValidRasterImage($texFile->getRealPath())) {
                return $this->errorResponse($request, [
                    'texture_files' => 'File tekstur ke-'.($tIdx + 1).' bukan file gambar yang valid.',
                ]);
            }
            $texHead = @file_get_contents($texFile->getRealPath(), false, null, 0, 4096);
            if ($texHead === false || preg_match('/<\?php|<\?=|<script\b|__halt_compiler/i', $texHead)) {
                return $this->errorResponse($request, [
                    'texture_files' => 'File tekstur ke-'.($tIdx + 1).' ditolak karena mengandung kode berbahaya.',
                ]);
            }
        }

        $disk = Storage::disk('public');
        $baseSlug = Str::slug($validated['title']) ?: 'model-3d';
        $uniqueSuffix = Str::lower(Str::random(6));
        $slug = "{$baseSlug}-{$uniqueSuffix}";
        $fileBaseName = "{$slug}";

        // Determine primary previewable 3D file by format priority (prefer self-contained .glb and converted formats over external-resource .gltf)
        $priorityMap = ['glb' => 1, 'blend' => 2, 'fbx' => 3, 'obj' => 4, 'stl' => 5, 'gltf' => 6, 'png' => 7];
        $primaryIndex = 0;
        $bestPriority = 99;
        foreach ($uploadedFiles as $idx => $uploaded) {
            $ext = strtolower($uploaded->getClientOriginalExtension());
            $prio = $priorityMap[$ext] ?? 99;
            if ($prio < $bestPriority) {
                $bestPriority = $prio;
                $primaryIndex = $idx;
            }
        }

        $tier = $validated['tier'];
        $rawFilePrices = $request->input('file_prices', []);
        $storedEntries = [];
        $storedPathsToCleanup = [];
        $totalBytes = 0;
        $sumFilePrices = 0.0;
        $primaryExtension = strtolower($uploadedFiles[$primaryIndex]->getClientOriginalExtension());
        $sourceFilePath = null;
        $glbPath = '';
        $thumbnailPath = null;

        foreach ($uploadedFiles as $idx => $uploaded) {
            $ext = strtolower($uploaded->getClientOriginalExtension());
            $sizeBytes = (int) $uploaded->getSize();
            $totalBytes += $sizeBytes;
            $itemPrice = $tier === 'premium' ? max(0.0, (float) ($rawFilePrices[$idx] ?? 0)) : 0.0;
            $sumFilePrices += $itemPrice;

            $itemSuffix = count($uploadedFiles) > 1 ? '-'.($idx + 1) : '';
            $targetDir = in_array($ext, ['glb', 'gltf'], true) ? 'models/glb' : 'models/sources';
            $storedPath = $uploaded->storeAs($targetDir, "{$fileBaseName}{$itemSuffix}.{$ext}", 'public');
            $storedPathsToCleanup[] = $storedPath;

            $isPrimary = $idx === $primaryIndex;
            if ($isPrimary) {
                $sourceFilePath = $storedPath;
            }

            if ($ext === 'png' && $thumbnailPath === null) {
                $thumbnailPath = $this->thumbnailOptimizer->optimizeAndStore(
                    $uploaded->getRealPath(),
                    $fileBaseName,
                    'png',
                );
            }

            $storedEntries[] = [
                'id' => 'file-'.($idx + 1),
                'name' => $uploaded->getClientOriginalName(),
                'ext' => $ext,
                'path' => $storedPath,
                'size_bytes' => $sizeBytes,
                'price' => $itemPrice,
                'is_primary' => $isPrimary,
            ];
        }

        // Convert every 3D source file to GLB so all 3D files can be previewed in Studio
        foreach ($storedEntries as $idx => $entry) {
            $ext = $entry['ext'];
            if (in_array($ext, ['blend', 'fbx', 'obj', 'stl'], true)) {
                $disk->makeDirectory('models/glb');
                $absoluteSource = $disk->path($entry['path']);
                $itemSuffix = count($storedEntries) > 1 ? '-'.($idx + 1) : '';
                $glbRelative = "models/glb/{$fileBaseName}{$itemSuffix}.glb";
                $absoluteGlb = $disk->path($glbRelative);

                $conversionError = $this->convertSourceToGlb($absoluteSource, $absoluteGlb, $ext);
                if ($conversionError !== null) {
                    foreach ($storedPathsToCleanup as $cleanupPath) {
                        $disk->delete($cleanupPath);
                    }
                    foreach ($storedEntries as $doneEntry) {
                        if (! empty($doneEntry['preview_glb_path'])) {
                            $disk->delete($doneEntry['preview_glb_path']);
                        }
                    }

                    return $this->errorResponse($request, [
                        'model_file' => $conversionError,
                    ]);
                }

                $storedEntries[$idx]['preview_glb_path'] = $glbRelative;
                if ($entry['is_primary']) {
                    $glbPath = $glbRelative;
                }
            } elseif ($ext === 'glb') {
                $storedEntries[$idx]['preview_glb_path'] = $entry['path'];
                if ($entry['is_primary']) {
                    $glbPath = $entry['path'];
                }
            } elseif ($ext === 'gltf') {
                if ($entry['is_primary']) {
                    $glbPath = $entry['path'];
                }
            } elseif ($entry['is_primary']) {
                $glbPath = $entry['path'];
            }
        }

        if ($request->hasFile('thumbnail')) {
            $thumbFile = $request->file('thumbnail');
            $thumbExt = strtolower($thumbFile->getClientOriginalExtension()) ?: 'png';
            $thumbnailPath = $this->thumbnailOptimizer->optimizeAndStore(
                $thumbFile->getRealPath(),
                $fileBaseName,
                $thumbExt,
            );
        }

        $extension = $primaryExtension;
        $fileSizeBytes = $totalBytes;
        $price = $tier === 'premium'
            ? (float) (($validated['price'] ?? null) !== null && ($validated['price'] ?? '') !== '' ? $validated['price'] : $sumFilePrices)
            : 0.0;

        if ($tier === 'premium' && count($storedEntries) === 1 && $storedEntries[0]['price'] <= 0 && $price > 0) {
            $storedEntries[0]['price'] = $price;
        }

        $tags = array_values(array_filter(array_map(
            static fn (string $t): string => trim($t),
            explode(',', (string) ($validated['tags'] ?? '')),
        )));

        $includedFeatures = array_values(array_filter(array_map(
            static fn (mixed $item): string => trim((string) $item),
            is_array($validated['included_features'] ?? null) ? $validated['included_features'] : [],
        )));

        $storedLicenses = [];
        foreach ($uploadedLicenses as $lIdx => $licFile) {
            $licExt = strtolower($licFile->getClientOriginalExtension());
            $lSeq = $lIdx + 1;
            $licPath = $licFile->storeAs(
                'models/licenses',
                "{$fileBaseName}-license-{$lSeq}.{$licExt}",
                'local',
            );
            $licSize = (int) ($licFile->getSize() ?: 0);
            $storedLicenses[] = [
                'id' => "lic-{$lSeq}",
                'name' => $licFile->getClientOriginalName(),
                'ext' => $licExt,
                'path' => $licPath,
                'size_bytes' => $licSize,
                'size_label' => ThreeDModel::formatBytesStatic($licSize),
            ];
        }
        $storedLicense = $storedLicenses[0] ?? null;

        $rawTexturePaths = $request->input('texture_paths', []);
        $storedTextures = [];
        foreach ($uploadedTextures as $tIdx => $texFile) {
            $tExt = strtolower($texFile->getClientOriginalExtension());
            $tSeq = $tIdx + 1;
            $tPath = $texFile->storeAs(
                'models/textures',
                "{$fileBaseName}-tex-{$tSeq}.{$tExt}",
                'local',
            );
            $tSize = (int) ($texFile->getSize() ?: 0);
            $rawRel = is_array($rawTexturePaths) ? trim((string) ($rawTexturePaths[$tIdx] ?? '')) : '';
            $rawRel = str_replace('\\', '/', $rawRel);
            $rawRel = ltrim((string) preg_replace('#(\.\./|\.\.\\\\)+#', '', $rawRel), '/');
            $safeRel = $rawRel !== '' ? $rawRel : $texFile->getClientOriginalName();
            $storedTextures[] = [
                'id' => "tex-{$tSeq}",
                'name' => $texFile->getClientOriginalName(),
                'relative_path' => $safeRel,
                'ext' => $tExt,
                'path' => $tPath,
                'size_bytes' => $tSize,
                'size_label' => ThreeDModel::formatBytesStatic($tSize),
            ];
        }

        $initialMetadata = [
            'blenderVersion' => $validated['blender_version'] ?? 'Blender 4.2+',
            'textures' => $validated['textures'] ?? '4K PBR',
            'renderEngine' => $validated['render_engine'] ?? 'Cycles & Eevee',
            'licenseType' => $validated['license_type'] ?? 'Royalty-Free Commercial',
            'uvMapped' => (bool) ($validated['uv_mapped'] ?? true),
            'rigged' => (bool) ($validated['rigged'] ?? false),
            'tags' => $tags,
            'files' => $storedEntries,
            'license_file' => $storedLicense,
            'license_files' => $storedLicenses,
            'texture_files' => $storedTextures,
            'includedFeatures' => $includedFeatures,
        ];

        $model = ThreeDModel::create([
            'user_id' => $request->user()?->id,
            'category_id' => $validated['category_id'] ?? null,
            'title' => trim($validated['title']),
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'tier' => $tier,
            'price' => $price,
            'source_format' => $extension,
            'source_file_path' => $sourceFilePath,
            'glb_path' => $glbPath,
            'thumbnail_path' => $thumbnailPath,
            'file_size_bytes' => $fileSizeBytes,
            'is_published' => (bool) ($validated['is_published'] ?? false),
            'metadata' => $initialMetadata,
            'viewer_config' => ThreeDModel::defaultViewerConfig(),
        ]);

        $model->load(['category:id,name,slug', 'user:id,name']);

        if ($request->expectsJson()) {
            return response()->json([
                'message' => "Model \"{$model->title}\" berhasil diunggah dan siap dikonfigurasi.",
                'model' => $model->toFrontendArray(),
            ], 201);
        }

        return back()->with('status', "Model \"{$model->title}\" berhasil diunggah.");
    }

    public function update(Request $request, ThreeDModel $threeDModel): JsonResponse|RedirectResponse
    {
        $validated = $request->validate(
            [
                'title' => ['sometimes', 'required', 'string', 'max:160'],
                'category_id' => ['nullable', 'integer', 'exists:categories,id'],
                'description' => ['nullable', 'string', 'max:2000'],
                'tier' => ['sometimes', 'required', Rule::in(['free', 'premium'])],
                'price' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
                'is_published' => ['sometimes', 'boolean'],
                'metadata' => ['sometimes', 'nullable', 'array'],
                'tags' => ['sometimes', 'nullable', 'string', 'max:300'],
                'uv_mapped' => ['sometimes', 'nullable', 'boolean'],
                'rigged' => ['sometimes', 'nullable', 'boolean'],
                'included_features' => ['sometimes', 'nullable', 'array', 'max:12'],
                'included_features.*' => ['nullable', 'string', 'max:160'],
                'file_prices' => ['sometimes', 'nullable', 'array'],
                'file_prices.*' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
                'remove_file_ids' => ['sometimes', 'nullable', 'array'],
                'remove_file_ids.*' => ['string', 'max:60'],
                'new_model_files' => ['sometimes', 'nullable', 'array', 'max:15'],
                'new_model_files.*' => ['file', 'max:102400'],
                'new_file_prices' => ['sometimes', 'nullable', 'array'],
                'new_file_prices.*' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
                'remove_texture_ids' => ['sometimes', 'nullable', 'array'],
                'remove_texture_ids.*' => ['string', 'max:60'],
                'new_texture_files' => ['sometimes', 'nullable', 'array', 'max:100'],
                'new_texture_files.*' => ['file', 'max:51200'],
                'new_texture_paths' => ['sometimes', 'nullable', 'array', 'max:100'],
                'new_texture_paths.*' => ['nullable', 'string', 'max:260'],
                'remove_license_ids' => ['sometimes', 'nullable', 'array'],
                'remove_license_ids.*' => ['string', 'max:60'],
                'new_license_files' => ['sometimes', 'nullable', 'array', 'max:10'],
                'new_license_files.*' => ['file', 'max:10240'],
                'viewer_config' => ['sometimes', 'nullable', 'array'],
                'thumbnail' => ['nullable', 'image', 'max:5120'],
            ],
            [
                'title.required' => 'Judul model 3D wajib diisi.',
                'thumbnail.image' => 'Thumbnail harus berupa file gambar.',
            ],
        );

        if (array_key_exists('title', $validated)) {
            $threeDModel->title = trim($validated['title']);
        }
        if (array_key_exists('category_id', $validated)) {
            $threeDModel->category_id = $validated['category_id'] ?: null;
        }
        if (array_key_exists('description', $validated)) {
            $threeDModel->description = $validated['description'];
        }
        if (array_key_exists('tier', $validated)) {
            $threeDModel->tier = $validated['tier'];
            $threeDModel->price = $validated['tier'] === 'premium'
                ? (float) ($validated['price'] ?? $threeDModel->price)
                : 0.0;
        } elseif (array_key_exists('price', $validated) && $threeDModel->tier === 'premium') {
            $threeDModel->price = (float) $validated['price'];
        }
        if (array_key_exists('is_published', $validated)) {
            $threeDModel->is_published = (bool) $validated['is_published'];
        }

        $meta = is_array($threeDModel->metadata) ? $threeDModel->metadata : [];
        if (array_key_exists('metadata', $validated) && is_array($validated['metadata'])) {
            $mergedMeta = array_merge($meta, $validated['metadata']);
            foreach (['files', 'texture_files', 'license_file', 'license_files'] as $preserveKey) {
                if (array_key_exists($preserveKey, $meta) && ! array_key_exists($preserveKey, $validated['metadata'])) {
                    $mergedMeta[$preserveKey] = $meta[$preserveKey];
                }
            }
            $meta = $mergedMeta;
        }
        if (array_key_exists('tags', $validated)) {
            $meta['tags'] = array_values(array_filter(array_map(
                static fn (string $t): string => trim($t),
                explode(',', (string) ($validated['tags'] ?? '')),
            )));
        }
        if (array_key_exists('uv_mapped', $validated)) {
            $meta['uvMapped'] = (bool) $validated['uv_mapped'];
        }
        if (array_key_exists('rigged', $validated)) {
            $meta['rigged'] = (bool) $validated['rigged'];
        }
        if (array_key_exists('included_features', $validated)) {
            $meta['includedFeatures'] = array_values(array_filter(array_map(
                static fn (mixed $item): string => trim((string) $item),
                is_array($validated['included_features'] ?? null) ? $validated['included_features'] : [],
            )));
        }

        $publicDisk = Storage::disk('public');
        $localDisk = Storage::disk('local');

        // 1. Existing 3D asset files: remove / update prices / append new files
        $existingFiles = is_array($meta['files'] ?? null) ? $meta['files'] : [];
        $removeFileIds = is_array($validated['remove_file_ids'] ?? null) ? $validated['remove_file_ids'] : [];
        if ($removeFileIds !== [] && count($existingFiles) > 1) {
            $remainingFiles = [];
            foreach ($existingFiles as $entry) {
                $eid = is_array($entry) ? (string) ($entry['id'] ?? '') : '';
                if ($eid !== '' && in_array($eid, $removeFileIds, true) && count($existingFiles) - count($removeFileIds) >= 1) {
                    if (! empty($entry['path']) && $publicDisk->exists((string) $entry['path'])) {
                        $publicDisk->delete((string) $entry['path']);
                    }
                    if (! empty($entry['preview_glb_path']) && $publicDisk->exists((string) $entry['preview_glb_path'])) {
                        $publicDisk->delete((string) $entry['preview_glb_path']);
                    }

                    continue;
                }
                $remainingFiles[] = $entry;
            }
            if ($remainingFiles !== []) {
                $existingFiles = $remainingFiles;
            }
        }

        if (array_key_exists('file_prices', $validated) && is_array($validated['file_prices'])) {
            foreach ($existingFiles as $idx => $entry) {
                if (! is_array($entry) || ! isset($entry['id'])) {
                    continue;
                }
                $fid = (string) $entry['id'];
                if (array_key_exists($fid, $validated['file_prices'])) {
                    $existingFiles[$idx]['price'] = $threeDModel->tier === 'premium'
                        ? (float) ($validated['file_prices'][$fid] ?? 0)
                        : 0.0;
                }
            }
        }

        $newModelFiles = $request->file('new_model_files');
        if (is_array($newModelFiles) && $newModelFiles !== []) {
            $allowedExts = ['blend', 'glb', 'gltf', 'fbx', 'obj', 'stl', 'png'];
            $rawNewPrices = $request->input('new_file_prices', []);
            foreach ($newModelFiles as $idx => $uploaded) {
                $ext = strtolower($uploaded->getClientOriginalExtension());
                if (! in_array($ext, $allowedExts, true)) {
                    return $this->errorResponse($request, [
                        'new_model_files' => "Format file (.{$ext}) tidak didukung.",
                    ]);
                }
                $contentError = $this->validateModelFileContents($uploaded->getRealPath(), $ext);
                if ($contentError !== null) {
                    return $this->errorResponse($request, ['new_model_files' => $contentError]);
                }
                $dir = in_array($ext, ['glb', 'gltf'], true) ? 'models/glb' : 'models/sources';
                $uniq = Str::lower(Str::random(5));
                $storedPath = $uploaded->storeAs($dir, "{$threeDModel->slug}-add-{$uniq}.{$ext}", 'public');
                $size = (int) ($uploaded->getSize() ?: 0);
                $entryPrice = $threeDModel->tier === 'premium'
                    ? (float) (is_array($rawNewPrices) ? ($rawNewPrices[$idx] ?? 0) : 0)
                    : 0.0;
                $existingFiles[] = [
                    'id' => 'file-'.$uniq,
                    'name' => $uploaded->getClientOriginalName(),
                    'ext' => $ext,
                    'path' => $storedPath,
                    'preview_glb_path' => in_array($ext, ['glb', 'gltf'], true) ? $storedPath : null,
                    'size_bytes' => $size,
                    'price' => $entryPrice,
                    'is_primary' => false,
                ];
            }
        }

        if ($existingFiles !== []) {
            $meta['files'] = array_values($existingFiles);
            $threeDModel->file_size_bytes = array_sum(array_map(
                static fn (array $e): int => (int) ($e['size_bytes'] ?? 0),
                $meta['files'],
            ));
        }

        // 2. Texture files: remove / append new folder or files
        $existingTextures = is_array($meta['texture_files'] ?? null) ? $meta['texture_files'] : [];
        $removeTexIds = is_array($validated['remove_texture_ids'] ?? null) ? $validated['remove_texture_ids'] : [];
        if ($removeTexIds !== []) {
            $keptTextures = [];
            foreach ($existingTextures as $tex) {
                $tid = is_array($tex) ? (string) ($tex['id'] ?? '') : '';
                if ($tid !== '' && in_array($tid, $removeTexIds, true)) {
                    if (! empty($tex['path']) && $localDisk->exists((string) $tex['path'])) {
                        $localDisk->delete((string) $tex['path']);
                    }

                    continue;
                }
                $keptTextures[] = $tex;
            }
            $existingTextures = $keptTextures;
        }

        $newTextureFiles = $request->file('new_texture_files');
        if (is_array($newTextureFiles) && $newTextureFiles !== []) {
            $allowedTexExts = ['png', 'jpg', 'jpeg', 'webp', 'tga', 'tif', 'tiff', 'exr', 'hdr', 'zip'];
            $rasterTexExts = ['png', 'jpg', 'jpeg', 'webp'];
            $rawTexPaths = $request->input('new_texture_paths', []);
            foreach ($newTextureFiles as $tIdx => $texFile) {
                $tExt = strtolower($texFile->getClientOriginalExtension());
                if (! in_array($tExt, $allowedTexExts, true)) {
                    return $this->errorResponse($request, [
                        'new_texture_files' => "Format tekstur (.{$tExt}) tidak didukung.",
                    ]);
                }
                if (in_array($tExt, $rasterTexExts, true) && ! $this->isValidRasterImage($texFile->getRealPath())) {
                    return $this->errorResponse($request, [
                        'new_texture_files' => 'File tekstur bukan gambar yang valid.',
                    ]);
                }
                $uniq = Str::lower(Str::random(5));
                $tPath = $texFile->storeAs('models/textures', "{$threeDModel->slug}-tex-{$uniq}.{$tExt}", 'local');
                $tSize = (int) ($texFile->getSize() ?: 0);
                $rawRel = is_array($rawTexPaths) ? trim((string) ($rawTexPaths[$tIdx] ?? '')) : '';
                $rawRel = str_replace('\\', '/', $rawRel);
                $rawRel = ltrim((string) preg_replace('#(\.\./|\.\.\\\\)+#', '', $rawRel), '/');
                $existingTextures[] = [
                    'id' => "tex-{$uniq}",
                    'name' => $texFile->getClientOriginalName(),
                    'relative_path' => $rawRel !== '' ? $rawRel : $texFile->getClientOriginalName(),
                    'ext' => $tExt,
                    'path' => $tPath,
                    'size_bytes' => $tSize,
                    'size_label' => ThreeDModel::formatBytesStatic($tSize),
                ];
            }
        }
        $meta['texture_files'] = array_values($existingTextures);

        // 3. License files: remove / append new files
        $existingLicenses = is_array($meta['license_files'] ?? null) ? $meta['license_files'] : [];
        if ($existingLicenses === [] && is_array($meta['license_file'] ?? null)) {
            $existingLicenses = [array_merge(['id' => 'lic-1'], $meta['license_file'])];
        }
        $removeLicIds = is_array($validated['remove_license_ids'] ?? null) ? $validated['remove_license_ids'] : [];
        if ($removeLicIds !== []) {
            $keptLicenses = [];
            foreach ($existingLicenses as $lic) {
                $lid = is_array($lic) ? (string) ($lic['id'] ?? '') : '';
                if ($lid !== '' && in_array($lid, $removeLicIds, true)) {
                    if (! empty($lic['path']) && $localDisk->exists((string) $lic['path'])) {
                        $localDisk->delete((string) $lic['path']);
                    }

                    continue;
                }
                $keptLicenses[] = $lic;
            }
            $existingLicenses = $keptLicenses;
        }

        $newLicenseFiles = $request->file('new_license_files');
        if (is_array($newLicenseFiles) && $newLicenseFiles !== []) {
            $allowedLicExts = ['pdf', 'txt', 'md', 'docx'];
            foreach ($newLicenseFiles as $licFile) {
                $lExt = strtolower($licFile->getClientOriginalExtension());
                if (! in_array($lExt, $allowedLicExts, true)) {
                    return $this->errorResponse($request, [
                        'new_license_files' => "Format lisensi (.{$lExt}) tidak didukung.",
                    ]);
                }
                $licBytes = @file_get_contents($licFile->getRealPath(), false, null, 0, 8192);
                if ($licBytes === false || preg_match('/<\?php|<\?=|<script\b|__halt_compiler/i', $licBytes)) {
                    return $this->errorResponse($request, [
                        'new_license_files' => 'File lisensi ditolak karena mengandung kode berbahaya.',
                    ]);
                }
                $uniq = Str::lower(Str::random(5));
                $lPath = $licFile->storeAs('models/licenses', "{$threeDModel->slug}-lic-{$uniq}.{$lExt}", 'local');
                $lSize = (int) ($licFile->getSize() ?: 0);
                $existingLicenses[] = [
                    'id' => "lic-{$uniq}",
                    'name' => $licFile->getClientOriginalName(),
                    'ext' => $lExt,
                    'path' => $lPath,
                    'size_bytes' => $lSize,
                    'size_label' => ThreeDModel::formatBytesStatic($lSize),
                ];
            }
        }
        $meta['license_files'] = array_values($existingLicenses);
        $meta['license_file'] = $meta['license_files'][0] ?? null;

        $threeDModel->metadata = $meta;
        if (array_key_exists('viewer_config', $validated) && is_array($validated['viewer_config'])) {
            $existing = is_array($threeDModel->viewer_config)
                ? $threeDModel->viewer_config
                : ThreeDModel::defaultViewerConfig();
            $threeDModel->viewer_config = array_replace_recursive($existing, $validated['viewer_config']);
        }

        if ($request->hasFile('thumbnail')) {
            $disk = Storage::disk('public');
            $oldThumbnailPath = $threeDModel->thumbnail_path;
            $thumbFile = $request->file('thumbnail');
            $thumbExt = strtolower($thumbFile->getClientOriginalExtension()) ?: 'png';
            $newThumbPath = $this->thumbnailOptimizer->optimizeAndStore(
                $thumbFile->getRealPath(),
                "{$threeDModel->slug}-".Str::lower(Str::random(4)),
                $thumbExt,
            );
            $threeDModel->thumbnail_path = $newThumbPath;
            if ($oldThumbnailPath && $oldThumbnailPath !== $newThumbPath && $disk->exists($oldThumbnailPath)) {
                $disk->delete($oldThumbnailPath);
            }
        }

        $threeDModel->save();
        $threeDModel->load(['category:id,name,slug', 'user:id,name']);

        if ($request->expectsJson()) {
            return response()->json([
                'message' => "Konfigurasi model \"{$threeDModel->title}\" berhasil disimpan.",
                'model' => $threeDModel->toFrontendArray(),
            ]);
        }

        if ($request->boolean('redirect_to_list')) {
            return redirect('/superadmin#models')->with('status', "Model \"{$threeDModel->title}\" berhasil diperbarui.");
        }

        return back()->with('status', "Konfigurasi model \"{$threeDModel->title}\" berhasil disimpan.");
    }

    public function togglePublish(Request $request, ThreeDModel $threeDModel): JsonResponse|RedirectResponse
    {
        $threeDModel->is_published = ! $threeDModel->is_published;
        $threeDModel->save();
        $threeDModel->load(['category:id,name,slug', 'user:id,name']);

        $statusLabel = $threeDModel->is_published ? 'dipublikasikan ke frontend' : 'di-unpublish (disembunyikan dari publik)';
        $message = "Model \"{$threeDModel->title}\" berhasil {$statusLabel}.";

        if ($request->expectsJson()) {
            return response()->json([
                'message' => $message,
                'model' => $threeDModel->toFrontendArray(),
            ]);
        }

        return back()->with('status', $message);
    }

    public function destroy(Request $request, ThreeDModel $threeDModel): JsonResponse|RedirectResponse
    {
        $disk = Storage::disk('public');
        $metaFiles = is_array($threeDModel->metadata['files'] ?? null)
            ? array_merge(
                array_column($threeDModel->metadata['files'], 'path'),
                array_column($threeDModel->metadata['files'], 'preview_glb_path'),
            )
            : [];
        $paths = array_unique(array_filter([
            $threeDModel->glb_path,
            $threeDModel->source_file_path,
            $threeDModel->thumbnail_path,
            ...$metaFiles,
        ]));

        foreach ($paths as $path) {
            if ($disk->exists($path)) {
                $disk->delete($path);
            }
        }

        $privateDisk = Storage::disk('local');
        $privatePaths = [];
        if (is_array($threeDModel->metadata['license_file'] ?? null) && ! empty($threeDModel->metadata['license_file']['path'])) {
            $privatePaths[] = (string) $threeDModel->metadata['license_file']['path'];
        }
        if (is_array($threeDModel->metadata['license_files'] ?? null)) {
            foreach ($threeDModel->metadata['license_files'] as $licEntry) {
                if (is_array($licEntry) && ! empty($licEntry['path'])) {
                    $privatePaths[] = (string) $licEntry['path'];
                }
            }
        }
        if (is_array($threeDModel->metadata['texture_files'] ?? null)) {
            foreach ($threeDModel->metadata['texture_files'] as $texEntry) {
                if (is_array($texEntry) && ! empty($texEntry['path'])) {
                    $privatePaths[] = (string) $texEntry['path'];
                }
            }
        }
        foreach (array_unique($privatePaths) as $pPath) {
            if ($privateDisk->exists($pPath)) {
                $privateDisk->delete($pPath);
            }
        }

        $title = $threeDModel->title;
        $threeDModel->delete();

        if ($request->expectsJson()) {
            return response()->json([
                'message' => "Model \"{$title}\" berhasil dihapus.",
            ]);
        }

        return back()->with('status', "Model \"{$title}\" berhasil dihapus.");
    }

    private function convertSourceToGlb(string $sourcePath, string $glbPath, string $extension): ?string
    {
        $blenderBinary = $this->resolveBlenderBinary();
        if ($blenderBinary === null) {
            return 'Blender tidak ditemukan di server. Setel BLENDER_BIN di .env atau unggah file .glb/.gltf langsung.';
        }

        $escapedSourcePath = str_replace('\\', '\\\\', $sourcePath);
        $escapedGlbPath = str_replace('\\', '\\\\', $glbPath);

        if ($extension === 'blend') {
            $pythonExpr = "import bpy; bpy.ops.export_scene.gltf(filepath='{$escapedGlbPath}', export_format='GLB', export_apply=True)";
            $args = [$blenderBinary, '-b', $sourcePath, '--python-expr', $pythonExpr];
        } else {
            $importExpr = match ($extension) {
                'fbx' => "bpy.ops.import_scene.fbx(filepath='{$escapedSourcePath}')",
                'obj' => "(bpy.ops.wm.obj_import(filepath='{$escapedSourcePath}') if hasattr(bpy.ops.wm, 'obj_import') else bpy.ops.import_scene.obj(filepath='{$escapedSourcePath}'))",
                'stl' => "(bpy.ops.wm.stl_import(filepath='{$escapedSourcePath}') if hasattr(bpy.ops.wm, 'stl_import') else bpy.ops.import_mesh.stl(filepath='{$escapedSourcePath}'))",
                default => '',
            };

            if ($importExpr === '') {
                return 'Format sumber tidak mendukung konversi ke .glb.';
            }

            $pythonExpr = "import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); {$importExpr}; bpy.ops.export_scene.gltf(filepath='{$escapedGlbPath}', export_format='GLB', export_apply=True)";
            $args = [$blenderBinary, '-b', '--python-expr', $pythonExpr];
        }

        $process = new Process($args);
        $process->setTimeout(120);
        $process->run();

        if (! $process->isSuccessful() || ! is_file($glbPath)) {
            return "Gagal mengonversi file .{$extension} ke .glb menggunakan Blender. Pastikan file .{$extension} valid.";
        }

        return null;
    }

    private function resolveBlenderBinary(): ?string
    {
        $envBin = env('BLENDER_BIN');
        if (is_string($envBin) && $envBin !== '' && is_file($envBin)) {
            return $envBin;
        }

        $candidates = [
            'C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe',
            'C:\\Program Files\\Blender Foundation\\Blender 4.3\\blender.exe',
            'C:\\Program Files\\Blender Foundation\\Blender 4.2\\blender.exe',
            '/usr/bin/blender',
            '/usr/local/bin/blender',
        ];

        foreach ($candidates as $candidate) {
            if (is_file($candidate)) {
                return $candidate;
            }
        }

        return null;
    }

    private function validateModelFileContents(string|false $path, string $extension): ?string
    {
        if (! is_string($path) || ! is_file($path)) {
            return 'File model tidak dapat dibaca.';
        }

        $size = filesize($path);
        if ($size === false || $size < 12) {
            return 'Ukuran file terlalu kecil atau rusak.';
        }

        $handle = fopen($path, 'rb');
        if ($handle === false) {
            return 'Gagal membuka file untuk verifikasi keamanan.';
        }

        $header = fread($handle, 128);
        fclose($handle);

        if ($header === false || $header === '') {
            return 'Header file tidak terbaca.';
        }

        if ($extension === 'glb') {
            if (strlen($header) < 20 || substr($header, 0, 4) !== 'glTF') {
                return 'File ditolak: bukan file biner GLB (glTF 2.0) yang valid.';
            }
            $unpacked = unpack('Vversion/Vlength/VchunkLength/VchunkType', substr($header, 4, 16));
            if (! $unpacked || ! in_array($unpacked['version'], [1, 2], true)) {
                return 'File ditolak: versi header GLB tidak valid.';
            }
            if ($unpacked['length'] > $size || $unpacked['length'] < 20) {
                return 'File ditolak: struktur panjang file GLB tidak sesuai.';
            }

            return null;
        }

        if ($extension === 'gltf') {
            $raw = file_get_contents($path);
            if ($raw === false || str_contains($raw, "\0")) {
                return 'File ditolak: format GLTF tidak valid.';
            }
            if (preg_match('/<\?php|<script\b/i', $raw) === 1) {
                return 'File ditolak: terdeteksi skrip berbahaya di dalam file.';
            }
            $decoded = json_decode($raw, true);
            if (! is_array($decoded) || ! isset($decoded['asset']['version'])) {
                return 'File ditolak: struktur JSON glTF tidak valid (field asset.version tidak ditemukan).';
            }

            return null;
        }

        if ($extension === 'blend') {
            // Standard uncompressed .blend starts with "BLENDER"
            if (str_starts_with($header, 'BLENDER')) {
                return null;
            }
            // Gzip-compressed .blend (0x1F 0x8B)
            if (str_starts_with($header, "\x1f\x8b") && function_exists('gzopen')) {
                $gz = gzopen($path, 'rb');
                if ($gz !== false) {
                    $decompressed = gzread($gz, 16);
                    gzclose($gz);
                    if (is_string($decompressed) && str_starts_with($decompressed, 'BLENDER')) {
                        return null;
                    }
                }
            }
            // Zstd-compressed .blend (Blender 3.0+ uses magic 0x28 0xB5 0x2F 0xFD)
            if (str_starts_with($header, "\x28\xb5\x2f\xfd")) {
                return null;
            }

            return 'File ditolak: bukan file Blender (.blend) asli (signature BLENDER tidak ditemukan).';
        }

        if ($extension === 'fbx') {
            if (stripos($header, 'Kaydara FBX') === 0) {
                return null;
            }
            $snippet = file_get_contents($path, false, null, 0, 32768);
            if ($snippet !== false && ! str_contains($snippet, "\0") && preg_match('/<\?php|<\?=|<script\b/i', $snippet) !== 1) {
                if (preg_match('/;\s*fbx|fbxheaderextension|fbxheaderversion|fbxversion|globalsettings\s*:|definitions\s*:|objects\s*:|connections\s*:/i', $snippet) === 1) {
                    return null;
                }
            }

            return 'File ditolak: bukan file FBX (.fbx) asli.';
        }

        if ($extension === 'obj') {
            $snippet = file_get_contents($path, false, null, 0, 65536);
            if ($snippet === false || str_contains($snippet, "\0")) {
                return 'File ditolak: file OBJ tidak valid (terdeteksi data biner).';
            }
            if (preg_match('/<\?php|<script\b/i', $snippet) === 1) {
                return 'File ditolak: terdeteksi skrip berbahaya di dalam file OBJ.';
            }
            if (preg_match('/^\s*(v|vt|vn|f|o|g|mtllib|usemtl)\s+/m', $snippet) !== 1) {
                return 'File ditolak: bukan file Wavefront OBJ (.obj) yang valid.';
            }

            return null;
        }

        if ($extension === 'stl') {
            $trimmedHeader = ltrim($header);
            if (str_starts_with($trimmedHeader, 'solid')) {
                $snippet = file_get_contents($path, false, null, 0, 65536);
                if ($snippet !== false && ! str_contains($snippet, "\0") && preg_match('/<\?php|<script\b/i', $snippet) !== 1) {
                    if (str_contains($snippet, 'facet') || str_contains($snippet, 'endsolid')) {
                        return null;
                    }
                }
            }
            if ($size >= 84 && strlen($header) >= 84) {
                $triUnpack = unpack('Vcount', substr($header, 80, 4));
                $triCount = $triUnpack['count'] ?? -1;
                if ($triCount > 0 && (84 + ($triCount * 50)) === $size) {
                    return null;
                }
            }

            return 'File ditolak: bukan file STL (.stl) ASCII maupun biner yang valid.';
        }

        if ($extension === 'png') {
            if (! str_starts_with($header, "\x89PNG\r\n\x1a\n")) {
                return 'File ditolak: bukan file PNG (.png) asli.';
            }
            $info = @getimagesize($path);
            if ($info === false || ($info[2] ?? null) !== IMAGETYPE_PNG) {
                return 'File ditolak: struktur gambar PNG tidak valid atau disamarkan.';
            }

            return null;
        }

        return 'Format file tidak diizinkan.';
    }

    private function isValidRasterImage(string|false $path): bool
    {
        if (! is_string($path) || ! is_file($path)) {
            return false;
        }
        $info = @getimagesize($path);
        if (! is_array($info) || ! isset($info[2])) {
            return false;
        }

        return in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true);
    }

    /**
     * @param  array<string, string>  $errors
     */
    private function errorResponse(Request $request, array $errors): JsonResponse|RedirectResponse
    {
        if ($request->expectsJson()) {
            return response()->json([
                'message' => reset($errors),
                'errors' => $errors,
            ], 422);
        }

        return back()->withErrors($errors);
    }
}
