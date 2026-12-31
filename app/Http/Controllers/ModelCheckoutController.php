<?php

namespace App\Http\Controllers;

use App\Models\ModelOrder;
use App\Models\ThreeDModel;
use App\Services\ZannPayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ModelCheckoutController extends Controller
{
    public function history(Request $request): Response
    {
        $user = $request->user();

        $orders = ModelOrder::query()
            ->with(['threeDModel:id,slug,title,thumbnail_path,tier,price,source_format,category_id', 'threeDModel.category:id,name'])
            ->where('user_id', $user->id)
            ->latest('id')
            ->get();

        // Auto-expire stale pending orders older than 15 minutes
        foreach ($orders as $order) {
            if ($order->status === 'pending' && $order->created_at?->lt(now()->subMinutes(15))) {
                $order->update(['status' => 'expired']);
                $order->status = 'expired';
            }
        }

        $items = $orders->map(static function (ModelOrder $order): array {
            $slug = (string) $order->model_slug;
            $baseSlug = $slug;
            $fileId = null;

            if (str_contains($slug, '::file:')) {
                [$baseSlug, $fileId] = explode('::file:', $slug, 2);
            }

            $model = $order->threeDModel;
            if (! $model && $baseSlug !== '') {
                $model = ThreeDModel::query()
                    ->with('category:id,name')
                    ->where('slug', $baseSlug)
                    ->first(['id', 'slug', 'title', 'thumbnail_path', 'tier', 'price', 'source_format', 'category_id']);
            }

            $resolvedSlug = $model?->slug ?? $baseSlug;
            $checkoutUrl = '/models/'.rawurlencode($resolvedSlug).'/checkout'.($fileId ? '?file='.rawurlencode($fileId) : '');

            return [
                'id' => $order->id,
                'order_code' => $order->order_code,
                'model_slug' => $resolvedSlug,
                'file_id' => $fileId,
                'model_title' => $order->model_title ?: ($model?->title ?? $resolvedSlug),
                'category_name' => $model?->category?->name ?? '3D Asset',
                'thumbnail_url' => $model?->thumbnail_path ? '/storage/'.ltrim($model->thumbnail_path, '/') : null,
                'payment_method' => $order->payment_method,
                'amount' => (float) $order->amount,
                'status' => $order->status,
                'paid_at' => $order->paid_at?->format('d M Y, H:i'),
                'created_at' => $order->created_at?->format('d M Y, H:i'),
                'detail_url' => '/models/'.rawurlencode($resolvedSlug),
                'checkout_url' => $checkoutUrl,
            ];
        })->values()->all();

        $paidCount = count(array_filter($items, static fn (array $row): bool => $row['status'] === 'paid'));
        $pendingCount = count(array_filter($items, static fn (array $row): bool => $row['status'] === 'pending'));
        $ownedAssetsCount = count(array_unique(array_map(
            static fn (array $row): string => $row['model_slug'],
            array_filter($items, static fn (array $row): bool => $row['status'] === 'paid'),
        )));

        return Inertia::render('MyOrders', [
            'orders' => $items,
            'summary' => [
                'ownedAssets' => $ownedAssetsCount,
                'paidOrders' => $paidCount,
                'pendingOrders' => $pendingCount,
                'totalOrders' => count($items),
            ],
        ]);
    }

    public function show(Request $request, string $id): Response
    {
        $dbModel = $this->findPublishedModel($id);
        $fileId = $request->query('file');
        $selectedFile = $this->resolveSelectedFile($dbModel, is_string($fileId) ? $fileId : null);
        $baseSlug = $dbModel?->slug ?? $id;

        $orderSlugs = $selectedFile
            ? [$baseSlug, "{$baseSlug}::file:{$selectedFile['id']}"]
            : [$baseSlug];

        $existingOrder = ModelOrder::query()
            ->where('user_id', $request->user()->id)
            ->whereIn('model_slug', $orderSlugs)
            ->where('status', 'paid')
            ->latest('id')
            ->first();

        $pendingOrder = ! $existingOrder
            ? ModelOrder::query()
                ->where('user_id', $request->user()->id)
                ->whereIn('model_slug', $orderSlugs)
                ->where('status', 'pending')
                ->latest('id')
                ->first()
            : null;

        if ($pendingOrder && $pendingOrder->created_at?->lt(now()->subMinutes(15))) {
            $pendingOrder->update(['status' => 'expired']);
            $pendingOrder = null;
        }

        $pendingGatewayPayload = $pendingOrder
            ? Cache::get("zannpay_tx:{$pendingOrder->order_code}", [])
            : [];

        $licenseEntries = $this->resolveLicenseEntries($dbModel);
        $textureEntries = $this->resolveTextureEntries($dbModel);

        return Inertia::render('ModelCheckout', [
            'modelId' => $id,
            'selectedFileId' => $selectedFile['id'] ?? null,
            'dbModel' => $dbModel?->toFrontendArray(false),
            'extraDownloads' => [
                'licenseCount' => count($licenseEntries),
                'textureCount' => count($textureEntries),
            ],
            'existingOrder' => $existingOrder ? [
                'order_code' => $existingOrder->order_code,
                'payment_method' => $existingOrder->payment_method,
                'amount' => $existingOrder->amount,
                'status' => 'paid',
                'paid_at' => $existingOrder->paid_at?->format('d M Y, H:i'),
            ] : null,
            'pendingOrder' => $pendingOrder ? array_merge([
                'order_code' => $pendingOrder->order_code,
                'payment_method' => $pendingOrder->payment_method,
                'amount' => $pendingOrder->amount,
                'status' => 'pending',
                'created_at' => $pendingOrder->created_at?->format('d M Y, H:i'),
            ], is_array($pendingGatewayPayload) ? $pendingGatewayPayload : []) : null,
        ]);
    }

    public function pay(Request $request, string $id, ZannPayService $zannPay): JsonResponse
    {
        $validated = $request->validate(
            [
                'payment_method' => ['required', Rule::in(['qris', 'va', 'card', 'ewallet', 'retail'])],
                'payment_channel' => ['nullable', 'string', 'max:40'],
                'model_title' => ['required', 'string', 'max:180'],
                'amount' => ['required', 'numeric', 'min:0', 'max:99999999'],
                'file_id' => ['nullable', 'string', 'max:60'],
                'await_qris' => ['nullable', 'boolean'],
                'confirm_qris' => ['nullable', 'boolean'],
            ],
            [
                'payment_method.required' => 'Pilih metode pembayaran terlebih dahulu.',
                'payment_method.in' => 'Metode pembayaran tidak valid.',
            ],
        );

        $dbModel = $this->findPublishedModel($id);
        if (! $dbModel) {
            return response()->json([
                'message' => 'Model 3D tidak ditemukan atau belum dipublikasikan.',
            ], 404);
        }

        $baseSlug = $dbModel->slug;
        $selectedFile = $this->resolveSelectedFile($dbModel, $validated['file_id'] ?? null);
        $orderSlug = $selectedFile ? "{$baseSlug}::file:{$selectedFile['id']}" : $baseSlug;

        $lockKey = "checkout_pay:{$request->user()->id}:".sha1($orderSlug);
        $lock = Cache::lock($lockKey, 15);
        if (! $lock->get()) {
            return response()->json([
                'message' => 'Permintaan pembayaran sedang diproses. Mohon tunggu beberapa detik.',
            ], 429);
        }

        try {
            $existing = ModelOrder::query()
                ->where('user_id', $request->user()->id)
                ->whereIn('model_slug', $selectedFile ? [$baseSlug, $orderSlug] : [$baseSlug])
                ->where('status', 'paid')
                ->latest('id')
                ->first();

            if ($existing) {
                return response()->json([
                    'message' => 'Aset ini sudah Anda miliki dan siap diunduh.',
                    'order' => [
                        'order_code' => $existing->order_code,
                        'payment_method' => $existing->payment_method,
                        'amount' => $existing->amount,
                        'paid_at' => $existing->paid_at?->format('d M Y, H:i'),
                    ],
                ]);
            }

            $baseAmount = $selectedFile
                ? (float) ($selectedFile['price'] ?? 0)
                : (float) $dbModel->price;
            $serviceFee = $this->calculateServiceFee($baseAmount, $validated['payment_method']);
            $amount = $baseAmount + $serviceFee;
            $titleSuffix = $selectedFile ? ' ('.strtoupper((string) ($selectedFile['ext'] ?? 'file')).')' : '';

            // When ZannPay is configured and asset is paid, ALL payment methods MUST go through
            // ZannPay as pending — never allow client flags (confirm_qris / non-qris) to self-mark paid.
            $mustUseGateway = $amount > 0 && $zannPay->isConfigured();
            $awaitQris = $mustUseGateway
                || ($validated['payment_method'] === 'qris'
                    && $request->boolean('await_qris')
                    && ! $request->boolean('confirm_qris'));

            $pendingExisting = ModelOrder::query()
                ->where('user_id', $request->user()->id)
                ->where('model_slug', $orderSlug)
                ->where('status', 'pending')
                ->where('payment_method', $validated['payment_method'])
                ->latest('id')
                ->first();

            if ($pendingExisting) {
                $isExpired = $pendingExisting->created_at?->lt(now()->subMinutes(15)) ?? false;
                $amountChanged = (int) round((float) $pendingExisting->amount) !== (int) round($amount);
                if ($isExpired || $amountChanged) {
                    $pendingExisting->update([
                        'status' => $isExpired ? 'expired' : 'cancelled',
                    ]);
                    $pendingExisting = null;
                }
            }

            if ($awaitQris) {
                $isNewPending = false;
                if (! $pendingExisting) {
                    $isNewPending = true;
                    $pendingExisting = DB::transaction(fn (): ModelOrder => ModelOrder::create([
                        'user_id' => $request->user()->id,
                        'three_d_model_id' => $dbModel->id,
                        'model_slug' => $orderSlug,
                        'model_title' => $dbModel->title.$titleSuffix,
                        'order_code' => $this->generateUniqueOrderCode(),
                        'payment_method' => $validated['payment_method'],
                        'amount' => $amount,
                        'status' => 'pending',
                        'paid_at' => null,
                    ]));
                }

                $txCacheKey = "zannpay_tx:{$pendingExisting->order_code}";
                $cachedPayload = $isNewPending ? null : Cache::get($txCacheKey);
                $zannPayPayload = is_array($cachedPayload) ? $cachedPayload : [];

                if ($zannPayPayload === [] && $zannPay->isConfigured() && $amount > 0) {
                    $channelCode = filled($validated['payment_channel'] ?? null)
                        ? (string) $validated['payment_channel']
                        : $validated['payment_method'];
                    $zannRes = $zannPay->createTransaction(
                        $pendingExisting->order_code,
                        $channelCode,
                        (int) round($amount),
                        $pendingExisting->model_title,
                    );
                    $zData = is_array($zannRes['data']['data'] ?? null)
                        ? $zannRes['data']['data']
                        : ($zannRes['data'] ?? []);
                    $zannPayPayload = array_filter([
                        'gateway' => 'zannpay',
                        'qr_url' => $zData['qr_url'] ?? $zData['qr_image'] ?? $zData['qris_url'] ?? null,
                        'qr_string' => $zData['qr_string'] ?? $zData['qris_content'] ?? $zData['qr_code'] ?? null,
                        'checkout_url' => $zData['checkout_url'] ?? $zData['pay_url'] ?? $zData['invoice_url'] ?? null,
                        'va_number' => $zData['va_number'] ?? $zData['va_code'] ?? null,
                    ], static fn (mixed $v): bool => filled($v));

                    if ($zannPayPayload !== []) {
                        Cache::put($txCacheKey, $zannPayPayload, now()->addMinutes(15));
                    }
                }

                return response()->json([
                    'message' => 'Menunggu pembayaran. Selesaikan pembayaran sesuai instruksi.',
                    'order' => array_merge([
                        'order_code' => $pendingExisting->order_code,
                        'payment_method' => $pendingExisting->payment_method,
                        'amount' => $pendingExisting->amount,
                        'status' => 'pending',
                        'created_at' => $pendingExisting->created_at?->format('d M Y, H:i'),
                    ], $zannPayPayload),
                ], 201);
            }

            $order = DB::transaction(function () use ($pendingExisting, $request, $dbModel, $orderSlug, $validated, $titleSuffix, $amount): ModelOrder {
                if ($pendingExisting) {
                    $pendingExisting->update([
                        'payment_method' => $validated['payment_method'],
                        'amount' => $amount,
                        'status' => 'paid',
                        'paid_at' => now(),
                    ]);

                    return $pendingExisting->fresh();
                }

                return ModelOrder::create([
                    'user_id' => $request->user()->id,
                    'three_d_model_id' => $dbModel?->id,
                    'model_slug' => $orderSlug,
                    'model_title' => ($dbModel?->title ?? $validated['model_title']).$titleSuffix,
                    'order_code' => $this->generateUniqueOrderCode(),
                    'payment_method' => $validated['payment_method'],
                    'amount' => $amount,
                    'status' => 'paid',
                    'paid_at' => now(),
                ]);
            });

            $order->sendReceiptEmailOnce();

            return response()->json([
                'message' => 'Pembayaran berhasil! File 3D sekarang siap diunduh.',
                'order' => [
                    'order_code' => $order->order_code,
                    'payment_method' => $order->payment_method,
                    'amount' => $order->amount,
                    'status' => 'paid',
                    'paid_at' => $order->paid_at?->format('d M Y, H:i'),
                ],
            ], 201);
        } finally {
            $lock->release();
        }
    }

    public function checkStatus(Request $request, string $id, ZannPayService $zannPay): JsonResponse
    {
        $dbModel = $this->findPublishedModel($id);
        $baseSlug = $dbModel?->slug ?? $id;
        $fileId = $request->query('file');
        $selectedFile = $this->resolveSelectedFile($dbModel, is_string($fileId) ? $fileId : null);

        $orderSlugs = $selectedFile
            ? [$baseSlug, "{$baseSlug}::file:{$selectedFile['id']}"]
            : [$baseSlug];

        $order = ModelOrder::query()
            ->where('user_id', $request->user()->id)
            ->whereIn('model_slug', $orderSlugs)
            ->latest('id')
            ->first();

        if (! $order) {
            return response()->json([
                'status' => 'not_found',
                'message' => 'Belum ada transaksi untuk aset ini.',
            ], 404);
        }

        if ($order->status === 'pending' && $zannPay->isConfigured()) {
            $cooldownKey = "zannpay_status_cd:{$order->order_code}";
            if (Cache::add($cooldownKey, true, 3)) {
                $zannRes = $zannPay->checkStatus($order->order_code);
                $zData = is_array($zannRes['data']['data'] ?? null)
                    ? $zannRes['data']['data']
                    : ($zannRes['data'] ?? []);
                $remoteStatus = strtolower(trim((string) ($zData['status'] ?? '')));

                if (in_array($remoteStatus, ['success', 'paid', 'settlement', 'berhasil'], true)) {
                    $order->update([
                        'status' => 'paid',
                        'paid_at' => now(),
                    ]);
                    $order->refresh();
                    $order->sendReceiptEmailOnce();
                } elseif (in_array($remoteStatus, ['expired', 'canceled', 'cancelled', 'failed'], true)) {
                    $order->update([
                        'status' => $remoteStatus === 'canceled' ? 'cancelled' : $remoteStatus,
                    ]);
                    $order->refresh();
                }
            }
        }

        return response()->json([
            'status' => $order->status,
            'order' => [
                'order_code' => $order->order_code,
                'payment_method' => $order->payment_method,
                'amount' => $order->amount,
                'status' => $order->status,
                'paid_at' => $order->paid_at?->format('d M Y, H:i'),
            ],
        ]);
    }

    public function download(Request $request, string $id): BinaryFileResponse|StreamedResponse|JsonResponse
    {
        $dbModel = $this->findPublishedModel($id);

        if ($dbModel) {
            $downloadGroup = is_string($request->query('download_group'))
                ? strtolower(trim($request->query('download_group')))
                : '';

            if (in_array($downloadGroup, ['textures', 'licenses', 'all'], true)) {
                return $this->downloadExtraGroup($request, $dbModel, $downloadGroup);
            }

            $fileId = $request->query('file');
            $formatQuery = $request->query('format');
            $selectedFile = $this->resolveSelectedFile(
                $dbModel,
                is_string($fileId) ? $fileId : null,
                is_string($formatQuery) ? $formatQuery : null,
            );

            if ((is_string($fileId) && $fileId !== '') || (is_string($formatQuery) && $formatQuery !== '')) {
                if (! $selectedFile) {
                    return response()->json([
                        'message' => 'Format file yang dipilih tidak tersedia pada produk ini.',
                    ], 404);
                }
            }

            $effectivePrice = $selectedFile ? (float) ($selectedFile['price'] ?? 0) : (float) $dbModel->price;

            if ($dbModel->tier === 'premium' && $effectivePrice > 0) {
                $allowedSlugs = $selectedFile
                    ? [$dbModel->slug, "{$dbModel->slug}::file:{$selectedFile['id']}"]
                    : [$dbModel->slug];

                $hasPaid = ModelOrder::query()
                    ->where('user_id', $request->user()->id)
                    ->whereIn('model_slug', $allowedSlugs)
                    ->where('status', 'paid')
                    ->exists();

                if (! $hasPaid) {
                    return response()->json([
                        'message' => 'Selesaikan pembayaran terlebih dahulu sebelum mengunduh aset premium.',
                    ], 403);
                }
            } else {
                $this->recordFreeOwnershipIfNeeded($request->user()->id, $dbModel, $selectedFile);
            }

            $targetFile = $selectedFile ?? $this->resolvePrimaryFile($dbModel);
            $filePath = $targetFile['path'] ?? ($dbModel->source_file_path ?: $dbModel->glb_path);
            $preferredDisk = is_string($targetFile['disk'] ?? null) ? $targetFile['disk'] : null;

            $resolvedStorage = $this->resolveStorageDiskAndPath($filePath, $preferredDisk);
            if ($resolvedStorage === null) {
                return response()->json([
                    'message' => 'File yang diminta tidak ditemukan atau belum tersedia di storage server.',
                ], 404);
            }

            [$diskName, $cleanPath] = $resolvedStorage;
            $ext = strtolower((string) (pathinfo($cleanPath, PATHINFO_EXTENSION) ?: ($targetFile['ext'] ?? $dbModel->source_format ?: 'glb')));
            $originalName = is_string($targetFile['name'] ?? null) && trim($targetFile['name']) !== ''
                ? $targetFile['name']
                : Str::slug($dbModel->title).".{$ext}";
            $safeDownloadName = $this->sanitizeDownloadFilename($originalName, $ext, $dbModel->slug);

            $dbModel->increment('downloads_count');

            return $this->streamDiskFile($diskName, $cleanPath, $safeDownloadName);
        }

        // Sample catalog fallback (e.g., card-1 -> laptop.blend, others -> laptop.blend demo)
        $isPaidSample = $request->boolean('premium');
        if ($isPaidSample) {
            $hasPaid = ModelOrder::query()
                ->where('user_id', $request->user()->id)
                ->where('model_slug', $id)
                ->where('status', 'paid')
                ->exists();

            if (! $hasPaid) {
                return response()->json([
                    'message' => 'Selesaikan pembayaran terlebih dahulu sebelum mengunduh.',
                ], 403);
            }
        }

        $demoPath = public_path('assets/models/laptop.blend');
        if (! is_file($demoPath)) {
            abort(404, 'File aset tidak tersedia.');
        }

        return response()->download($demoPath, Str::slug($id).'.blend');
    }

    /**
     * Stream file directly in 8 KB chunks without loading file content into PHP RAM.
     */
    private function streamDiskFile(string $diskName, string $path, string $downloadName): StreamedResponse
    {
        $disk = Storage::disk($diskName);
        $size = null;
        try {
            $size = $disk->size($path);
        } catch (\Throwable) {
            $size = null;
        }

        $headers = [
            'Content-Type' => 'application/octet-stream',
            'Cache-Control' => 'private, no-store, max-age=0',
            'X-Content-Type-Options' => 'nosniff',
        ];
        if (is_int($size) && $size > 0) {
            $headers['Content-Length'] = (string) $size;
        }

        return response()->streamDownload(function () use ($disk, $path): void {
            $stream = $disk->readStream($path);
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
                    if (ob_get_level() > 0) {
                        @ob_flush();
                    }
                    flush();
                }
            } finally {
                fclose($stream);
            }
        }, $downloadName, $headers);
    }

    /**
     * @return array{0: string, 1: string}|null
     */
    private function resolveStorageDiskAndPath(?string $filePath, ?string $preferredDisk = null): ?array
    {
        if (! is_string($filePath) || trim($filePath) === '') {
            return null;
        }

        $cleanPath = ltrim(str_replace('\\', '/', $filePath), '/');
        if (str_contains($cleanPath, '..')) {
            return null;
        }

        $candidates = array_values(array_unique(array_filter([
            $preferredDisk,
            'local',
            'public',
        ])));

        foreach ($candidates as $diskName) {
            if (Storage::disk($diskName)->exists($cleanPath)) {
                return [$diskName, $cleanPath];
            }
        }

        return null;
    }

    private function sanitizeDownloadFilename(string $rawName, string $expectedExt, string $fallbackSlug): string
    {
        $base = basename(str_replace('\\', '/', $rawName));
        $base = preg_replace('/[\x00-\x1F\x7F"<>|:*?]/', '', $base) ?? '';
        $base = trim($base);

        if ($base === '' || $base === '.' || $base === '..') {
            return "{$fallbackSlug}.{$expectedExt}";
        }

        $currentExt = strtolower(pathinfo($base, PATHINFO_EXTENSION));
        if ($currentExt !== strtolower($expectedExt)) {
            $nameOnly = pathinfo($base, PATHINFO_FILENAME) ?: $fallbackSlug;

            return "{$nameOnly}.{$expectedExt}";
        }

        return $base;
    }

    private function resolvePrimaryFile(ThreeDModel $dbModel): ?array
    {
        $files = is_array($dbModel->metadata['files'] ?? null) ? $dbModel->metadata['files'] : [];
        foreach ($files as $entry) {
            if (is_array($entry) && ! empty($entry['is_primary'])) {
                return $entry;
            }
        }

        return is_array($files[0] ?? null) ? $files[0] : null;
    }

    private function resolveSelectedFile(?ThreeDModel $dbModel, ?string $fileId, ?string $format = null): ?array
    {
        if (! $dbModel) {
            return null;
        }
        $files = is_array($dbModel->metadata['files'] ?? null) ? $dbModel->metadata['files'] : [];

        if ($fileId !== null && $fileId !== '') {
            foreach ($files as $entry) {
                if (is_array($entry) && ($entry['id'] ?? null) === $fileId) {
                    return $entry;
                }
            }
        }

        if ($format !== null && $format !== '') {
            $normalizedFormat = ltrim(strtolower(trim($format)), '.');
            foreach ($files as $entry) {
                if (is_array($entry) && strtolower((string) ($entry['ext'] ?? '')) === $normalizedFormat) {
                    return $entry;
                }
            }
        }

        return null;
    }

    private function findPublishedModel(string $id): ?ThreeDModel
    {
        return ThreeDModel::query()
            ->with(['category:id,name,slug', 'user:id,name'])
            ->where('is_published', true)
            ->where(function ($query) use ($id): void {
                $query->where('slug', $id);
                if (ctype_digit($id)) {
                    $query->orWhere('id', (int) $id);
                }
            })
            ->first();
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function resolveLicenseEntries(?ThreeDModel $dbModel): array
    {
        if (! $dbModel || ! is_array($dbModel->metadata)) {
            return [];
        }
        $list = is_array($dbModel->metadata['license_files'] ?? null)
            ? $dbModel->metadata['license_files']
            : [];
        if ($list === [] && is_array($dbModel->metadata['license_file'] ?? null)) {
            $list = [$dbModel->metadata['license_file']];
        }

        return array_values(array_filter($list, static fn (mixed $e): bool => is_array($e) && ! empty($e['path'])));
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function resolveTextureEntries(?ThreeDModel $dbModel): array
    {
        if (! $dbModel || ! is_array($dbModel->metadata)) {
            return [];
        }
        $list = is_array($dbModel->metadata['texture_files'] ?? null)
            ? $dbModel->metadata['texture_files']
            : [];

        return array_values(array_filter($list, static fn (mixed $e): bool => is_array($e) && ! empty($e['path'])));
    }

    private function downloadExtraGroup(Request $request, ThreeDModel $dbModel, string $group): BinaryFileResponse|StreamedResponse|JsonResponse
    {
        if ($dbModel->tier === 'premium' && (float) $dbModel->price > 0) {
            $query = ModelOrder::query()
                ->where('user_id', $request->user()->id)
                ->where('status', 'paid');

            if ($group === 'all') {
                $query->where('model_slug', $dbModel->slug);
            } else {
                $query->where(function ($q) use ($dbModel): void {
                    $q->where('model_slug', $dbModel->slug)
                        ->orWhere('model_slug', 'like', $dbModel->slug.'::file:%');
                });
            }

            if (! $query->exists()) {
                return response()->json([
                    'message' => 'Selesaikan pembayaran terlebih dahulu sebelum mengunduh paket ini.',
                ], 403);
            }
        } else {
            $this->recordFreeOwnershipIfNeeded($request->user()->id, $dbModel);
        }

        $zipLock = Cache::lock("download_zip:{$request->user()->id}:{$dbModel->id}:{$group}", 20);
        if (! $zipLock->get()) {
            return response()->json([
                'message' => 'Arsip ZIP Anda sedang disiapkan. Mohon tunggu hingga selesai.',
            ], 429);
        }

        try {
            $localDisk = Storage::disk('local');
            $slug = Str::slug($dbModel->title) ?: $dbModel->slug;

            if ($group === 'licenses') {
                $licenses = $this->resolveLicenseEntries($dbModel);
                if ($licenses === []) {
                    return response()->json(['message' => 'File lisensi tidak tersedia.'], 404);
                }
                if (count($licenses) === 1) {
                    $entry = $licenses[0];
                    $path = (string) $entry['path'];
                    if (! $localDisk->exists($path)) {
                        return response()->json(['message' => 'File lisensi tidak ditemukan di server.'], 404);
                    }
                    $ext = strtolower((string) ($entry['ext'] ?? pathinfo($path, PATHINFO_EXTENSION) ?: 'pdf'));
                    $name = $this->sanitizeDownloadFilename((string) ($entry['name'] ?? "{$slug}-license.{$ext}"), $ext, $slug);

                    return $this->streamDiskFile('local', $path, $name);
                }

                $zipEntries = [];
                foreach ($licenses as $entry) {
                    $path = (string) $entry['path'];
                    if ($localDisk->exists($path)) {
                        $zipEntries[] = [
                            'full_path' => $localDisk->path($path),
                            'zip_name' => 'License/'.basename((string) ($entry['name'] ?? $path)),
                        ];
                    }
                }

                return $this->streamZipArchive($zipEntries, "{$slug}-licenses.zip");
            }

            if ($group === 'textures') {
                $textures = $this->resolveTextureEntries($dbModel);
                if ($textures === []) {
                    return response()->json(['message' => 'Folder tekstur tidak tersedia.'], 404);
                }
                $zipEntries = [];
                foreach ($textures as $entry) {
                    $path = (string) $entry['path'];
                    if (! $localDisk->exists($path)) {
                        continue;
                    }
                    $rel = trim(str_replace('\\', '/', (string) ($entry['relative_path'] ?? $entry['name'] ?? basename($path))), '/');
                    $rel = ltrim((string) preg_replace('#(\.\./)+#', '', $rel), '/');
                    $zipName = str_contains($rel, '/') ? $rel : "Textures/{$rel}";
                    $zipEntries[] = [
                        'full_path' => $localDisk->path($path),
                        'zip_name' => $zipName,
                    ];
                }

                return $this->streamZipArchive($zipEntries, "{$slug}-textures.zip");
            }

            // Full bundle folder ZIP: Models/ + Textures/ + License/
            $zipEntries = [];
            $modelFiles = is_array($dbModel->metadata['files'] ?? null) ? $dbModel->metadata['files'] : [];
            foreach ($modelFiles as $entry) {
                if (! is_array($entry) || empty($entry['path'])) {
                    continue;
                }
                $resolved = $this->resolveStorageDiskAndPath((string) $entry['path'], is_string($entry['disk'] ?? null) ? $entry['disk'] : null);
                if ($resolved !== null) {
                    [$dName, $cPath] = $resolved;
                    $zipEntries[] = [
                        'full_path' => Storage::disk($dName)->path($cPath),
                        'zip_name' => 'Models/'.basename((string) ($entry['name'] ?? $cPath)),
                    ];
                }
            }
            foreach ($this->resolveTextureEntries($dbModel) as $entry) {
                $path = (string) $entry['path'];
                if ($localDisk->exists($path)) {
                    $rel = trim(str_replace('\\', '/', (string) ($entry['relative_path'] ?? $entry['name'] ?? basename($path))), '/');
                    $rel = ltrim((string) preg_replace('#(\.\./)+#', '', $rel), '/');
                    $zipEntries[] = [
                        'full_path' => $localDisk->path($path),
                        'zip_name' => str_contains($rel, '/') ? $rel : "Textures/{$rel}",
                    ];
                }
            }
            foreach ($this->resolveLicenseEntries($dbModel) as $entry) {
                $path = (string) $entry['path'];
                if ($localDisk->exists($path)) {
                    $zipEntries[] = [
                        'full_path' => $localDisk->path($path),
                        'zip_name' => 'License/'.basename((string) ($entry['name'] ?? $path)),
                    ];
                }
            }

            if ($zipEntries === []) {
                return response()->json(['message' => 'Tidak ada file yang tersedia untuk diunduh.'], 404);
            }

            $dbModel->increment('downloads_count');

            return $this->streamZipArchive($zipEntries, "{$slug}-full-package.zip");
        } finally {
            $zipLock->release();
        }
    }

    /**
     * @param  list<array{full_path: string, zip_name: string}>  $entries
     */
    private function streamZipArchive(array $entries, string $downloadName): BinaryFileResponse|JsonResponse
    {
        if ($entries === [] || ! class_exists(\ZipArchive::class)) {
            return response()->json(['message' => 'Gagal menyiapkan arsip ZIP.'], 500);
        }

        $tmpZip = tempnam(sys_get_temp_dir(), 'tdzip_');
        if ($tmpZip === false) {
            return response()->json(['message' => 'Gagal membuat file sementara.'], 500);
        }

        $zip = new \ZipArchive;
        if ($zip->open($tmpZip, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) !== true) {
            @unlink($tmpZip);

            return response()->json(['message' => 'Gagal membuka arsip ZIP.'], 500);
        }

        $usedNames = [];
        foreach ($entries as $item) {
            if (! is_file($item['full_path'])) {
                continue;
            }
            $name = $item['zip_name'];
            if (isset($usedNames[$name])) {
                $usedNames[$name]++;
                $info = pathinfo($name);
                $dir = ($info['dirname'] ?? '.') !== '.' ? $info['dirname'].'/' : '';
                $ext = isset($info['extension']) ? '.'.$info['extension'] : '';
                $name = $dir.$info['filename'].'-'.$usedNames[$name].$ext;
            } else {
                $usedNames[$name] = 1;
            }
            $zip->addFile($item['full_path'], $name);
        }
        $zip->close();

        return response()
            ->download($tmpZip, $downloadName, [
                'Content-Type' => 'application/zip',
                'Cache-Control' => 'private, no-store, max-age=0',
            ])
            ->deleteFileAfterSend(true);
    }

    /**
     * Record a single zero-cost paid ownership entry when a signed-in user downloads a free model,
     * so free assets remain attached to their account library (/pesanan) without duplicates.
     *
     * @param  array<string, mixed>|null  $selectedFile
     */
    private function recordFreeOwnershipIfNeeded(int $userId, ThreeDModel $dbModel, ?array $selectedFile = null): void
    {
        $orderSlug = $selectedFile && isset($selectedFile['id'])
            ? "{$dbModel->slug}::file:{$selectedFile['id']}"
            : $dbModel->slug;

        $alreadyOwned = ModelOrder::query()
            ->where('user_id', $userId)
            ->whereIn('model_slug', [$dbModel->slug, $orderSlug])
            ->where('status', 'paid')
            ->exists();

        if ($alreadyOwned) {
            return;
        }

        ModelOrder::create([
            'user_id' => $userId,
            'three_d_model_id' => $dbModel->id,
            'model_slug' => $dbModel->slug,
            'model_title' => $dbModel->title,
            'order_code' => $this->generateUniqueOrderCode(),
            'payment_method' => 'free',
            'amount' => 0,
            'status' => 'paid',
            'paid_at' => now(),
        ]);
    }

    /**
     * Generate a guaranteed-unique transaction ID (1 transaction = 1 unique ID).
     */
    private function generateUniqueOrderCode(): string
    {
        $prefix = 'INV-'.now()->format('Ymd').'-';

        for ($attempt = 0; $attempt < 10; $attempt++) {
            $code = $prefix.strtoupper(Str::random(8));
            if (! ModelOrder::query()->where('order_code', $code)->exists()) {
                return $code;
            }
        }

        return 'INV-'.strtoupper((string) Str::ulid());
    }

    /**
     * Calculate service fee (gateway fee + platform margin) charged to buyer.
     */
    private function calculateServiceFee(float $baseAmount, string $paymentMethod): int
    {
        if ($baseAmount <= 0) {
            return 0;
        }

        return match ($paymentMethod) {
            'qris' => (int) (ceil($baseAmount * 0.01) + 100),
            'ewallet' => (int) ceil($baseAmount * 0.02),
            'va' => 2500,
            'retail' => 3000,
            default => (int) (ceil($baseAmount * 0.015) + 100),
        };
    }
}
