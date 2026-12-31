<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\FinanceEntry;
use App\Models\ModelOrder;
use App\Models\PaymentSetting;
use App\Models\SitePromotion;
use App\Models\ThreeDModel;
use App\Models\User;
use App\Services\ZannPayService;
use App\Support\PageContentStore;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class SuperadminController extends Controller
{
    public function index(ZannPayService $zannPay): Response
    {
        $users = User::query()
            ->latest()
            ->get(['id', 'name', 'email', 'phone', 'birth_date', 'role', 'created_at'])
            ->map(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'birth_date' => $user->birth_date?->format('Y-m-d'),
                'role' => $user->role,
                'joined_at' => $user->created_at?->format('d M Y'),
            ]);

        $today = CarbonImmutable::today();
        $startDate = $today->subDays(6);

        $dailyCounts = User::query()
            ->where('created_at', '>=', $startDate->startOfDay())
            ->selectRaw('DATE(created_at) as day, COUNT(*) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        $registrationsByDay = [];
        for ($i = 0; $i < 7; $i++) {
            $date = $startDate->addDays($i);
            $key = $date->toDateString();
            $registrationsByDay[] = [
                'date' => $key,
                'label' => $date->format('d M'),
                'count' => (int) ($dailyCounts[$key] ?? 0),
                'isToday' => $i === 6,
            ];
        }

        $totalUsers = User::count();
        $superadminCount = User::where('role', 'superadmin')->count();

        $categories = Category::query()
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'is_active'])
            ->map(fn (Category $category): array => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'is_active' => $category->is_active,
            ]);

        $threeDModels = ThreeDModel::query()
            ->with(['category:id,name,slug', 'user:id,name'])
            ->latest()
            ->get()
            ->map(fn (ThreeDModel $model): array => $model->toFrontendArray());

        $promotions = Schema::hasTable('site_promotions')
            ? SitePromotion::query()
                ->latest('id')
                ->get()
                ->map(fn (SitePromotion $item): array => $item->toFrontendArray())
            : [];

        $orders = Schema::hasTable('model_orders')
            ? ModelOrder::query()
                ->with(['user:id,name,email', 'threeDModel:id,title,slug'])
                ->latest('id')
                ->get()
                ->map(fn (ModelOrder $order): array => [
                    'id' => $order->id,
                    'order_code' => $order->order_code,
                    'model_slug' => $order->model_slug,
                    'model_title' => $order->model_title,
                    'payment_method' => $order->payment_method,
                    'amount' => (float) $order->amount,
                    'status' => $order->status,
                    'paid_at' => $order->paid_at?->format('d M Y, H:i'),
                    'created_at' => $order->created_at?->format('d M Y, H:i'),
                    'user' => $order->user ? [
                        'id' => $order->user->id,
                        'name' => $order->user->name,
                        'email' => $order->user->email,
                    ] : null,
                ])
            : collect();

        $paymentStats = [
            'totalRevenue' => (float) $orders->where('status', 'paid')->sum('amount'),
            'paidCount' => $orders->where('status', 'paid')->count(),
            'pendingCount' => $orders->where('status', 'pending')->count(),
            'cancelledCount' => $orders->whereIn('status', ['cancelled', 'expired', 'failed'])->count(),
            'totalCount' => $orders->count(),
        ];

        $zannpayConfig = [
            'configured' => $zannPay->isConfigured(),
            'merchant' => $zannPay->merchant(),
            'mode' => $zannPay->mode(),
            'baseUrl' => $zannPay->baseUrl(),
            'webhookUrl' => url('/api/webhooks/zannpay'),
        ];

        $zannpayAccounts = PaymentSetting::loadZannpayAccounts();
        $zannpayWithdrawals = PaymentSetting::loadZannpayWithdrawals();
        $financeData = $this->buildFinancePayload($zannpayWithdrawals);
        $siteSettings = PaymentSetting::loadSiteSettings();
        $systemDiagnostics = $this->buildSystemDiagnostics($zannPay);

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalUsers' => $totalUsers,
                'superadminCount' => $superadminCount,
                'regularUserCount' => max(0, $totalUsers - $superadminCount),
                'categoriesCount' => $categories->where('is_active', true)->count(),
                'modelsCount' => $threeDModels->count(),
                'publishedModelsCount' => $threeDModels->where('is_published', true)->count(),
                'formatsCount' => 7,
            ],
            'registrationsByDay' => $registrationsByDay,
            'users' => $users,
            'categories' => $categories,
            'threeDModels' => $threeDModels,
            'promotions' => $promotions,
            'orders' => $orders,
            'paymentStats' => $paymentStats,
            'zannpayConfig' => $zannpayConfig,
            'paymentChannels' => PaymentSetting::loadPaymentChannels(),
            'zannpayAccounts' => $zannpayAccounts,
            'zannpayWithdrawals' => $zannpayWithdrawals,
            'financeData' => $financeData,
            'siteSettings' => $siteSettings,
            'pageContents' => PageContentStore::load(),
            'systemDiagnostics' => $systemDiagnostics,
        ]);
    }

    public function createUser(): Response
    {
        return Inertia::render('Admin/UserForm', [
            'editingUser' => null,
        ]);
    }

    public function editUser(User $user): Response
    {
        return Inertia::render('Admin/UserForm', [
            'editingUser' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'birth_date' => $user->birth_date?->format('Y-m-d'),
                'role' => $user->role,
            ],
        ]);
    }

    public function storeUser(Request $request): RedirectResponse
    {
        $validated = $request->validate(
            [
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
                'phone' => ['nullable', 'string', 'max:30'],
                'birth_date' => ['nullable', 'date', 'before:today'],
                'role' => ['required', Rule::in(['user', 'superadmin'])],
                'password' => ['required', 'string', Password::min(8)],
            ],
            [
                'name.required' => 'Nama lengkap wajib diisi.',
                'email.required' => 'Alamat email wajib diisi.',
                'email.email' => 'Format email belum valid.',
                'email.unique' => 'Email ini sudah digunakan.',
                'birth_date.before' => 'Tanggal lahir harus sebelum hari ini.',
                'role.in' => 'Role tidak valid.',
                'password.required' => 'Kata sandi wajib diisi.',
                'password.min' => 'Kata sandi minimal 8 karakter.',
            ],
        );

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => ($validated['phone'] ?? null) ?: null,
            'birth_date' => ($validated['birth_date'] ?? null) ?: null,
            'role' => $validated['role'],
            'password' => $validated['password'],
        ]);

        return redirect('/superadmin#users')->with('status', 'Akun pengguna baru berhasil ditambahkan.');
    }

    public function updateUser(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate(
            [
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique(User::class)->ignore($user->id)],
                'phone' => ['nullable', 'string', 'max:30'],
                'birth_date' => ['nullable', 'date', 'before:today'],
                'role' => ['required', Rule::in(['user', 'superadmin'])],
                'password' => ['nullable', 'string', Password::min(8)],
            ],
            [
                'name.required' => 'Nama lengkap wajib diisi.',
                'email.required' => 'Alamat email wajib diisi.',
                'email.email' => 'Format email belum valid.',
                'email.unique' => 'Email ini sudah digunakan akun lain.',
                'birth_date.before' => 'Tanggal lahir harus sebelum hari ini.',
                'password.min' => 'Kata sandi baru minimal 8 karakter.',
            ],
        );

        if ($user->id === $request->user()?->id && $validated['role'] !== 'superadmin') {
            return back()->withErrors([
                'role' => 'Anda tidak dapat menurunkan role akun Anda sendiri.',
            ]);
        }

        $payload = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => ($validated['phone'] ?? null) ?: null,
            'birth_date' => ($validated['birth_date'] ?? null) ?: null,
            'role' => $validated['role'],
        ];

        $passwordChanged = ! empty($validated['password']);
        $roleChanged = $user->role !== $validated['role'];

        if ($passwordChanged) {
            $payload['password'] = $validated['password'];
        }

        $user->update($payload);

        if ($passwordChanged || $roleChanged) {
            $this->revokeUserSessions($user);
        }

        return redirect('/superadmin#users')->with('status', "Data akun {$user->name} berhasil diperbarui.");
    }

    public function destroyUser(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()?->id) {
            return back()->withErrors([
                'delete' => 'Akun yang sedang aktif digunakan tidak dapat dihapus.',
            ]);
        }

        $name = $user->name;
        $user->delete();

        return back()->with('status', "Akun {$name} berhasil dihapus.");
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate(
            [
                'name' => ['required', 'string', 'max:80', 'unique:categories,name'],
            ],
            [
                'name.required' => 'Nama kategori wajib diisi.',
                'name.max' => 'Nama kategori maksimal 80 karakter.',
                'name.unique' => 'Kategori ini sudah ada di daftar.',
            ],
        );

        $name = trim($validated['name']);
        $slug = Str::slug($name);

        if (Category::where('slug', $slug)->exists()) {
            return back()->withErrors([
                'category_name' => 'Kategori dengan nama serupa sudah terdaftar.',
            ]);
        }

        Category::create([
            'name' => $name,
            'slug' => $slug,
            'is_active' => true,
        ]);

        return back()->with('status', "Kategori \"{$name}\" berhasil ditambahkan.");
    }

    public function updateCategory(Request $request, Category $category): RedirectResponse
    {
        $validated = $request->validate(
            [
                'name' => ['sometimes', 'required', 'string', 'max:80', Rule::unique('categories', 'name')->ignore($category->id)],
                'is_active' => ['sometimes', 'boolean'],
            ],
            [
                'name.required' => 'Nama kategori wajib diisi.',
                'name.max' => 'Nama kategori maksimal 80 karakter.',
                'name.unique' => 'Kategori ini sudah ada di daftar.',
            ],
        );

        if (array_key_exists('name', $validated)) {
            $name = trim($validated['name']);
            $slug = Str::slug($name);

            if (Category::where('slug', $slug)->where('id', '!=', $category->id)->exists()) {
                return back()->withErrors([
                    'category_edit_name' => 'Kategori dengan nama serupa sudah terdaftar.',
                ]);
            }

            $category->name = $name;
            $category->slug = $slug;
        }

        if (array_key_exists('is_active', $validated)) {
            $category->is_active = (bool) $validated['is_active'];
        }

        $category->save();

        return back()->with('status', "Kategori \"{$category->name}\" berhasil diperbarui.");
    }

    public function destroyCategory(Category $category): RedirectResponse
    {
        $name = $category->name;
        $category->delete();

        return back()->with('status', "Kategori \"{$name}\" berhasil dihapus.");
    }

    public function createPromo(): Response
    {
        return Inertia::render('Admin/PromoForm', [
            'promo' => null,
            'availableModels' => $this->promoAvailableModels(),
        ]);
    }

    public function editPromo(SitePromotion $sitePromotion): Response
    {
        return Inertia::render('Admin/PromoForm', [
            'promo' => $sitePromotion->toFrontendArray(),
            'availableModels' => $this->promoAvailableModels(),
        ]);
    }

    /**
     * @return array<int, array{slug: string, title: string}>
     */
    private function promoAvailableModels(): array
    {
        if (! Schema::hasTable('three_d_models')) {
            return [];
        }

        return ThreeDModel::query()
            ->where('is_published', true)
            ->orderBy('title')
            ->get(['slug', 'title'])
            ->map(fn (ThreeDModel $item): array => [
                'slug' => $item->slug,
                'title' => $item->title,
            ])
            ->values()
            ->all();
    }

    public function storePromo(Request $request): RedirectResponse
    {
        return $this->savePromotion(
            $request,
            new SitePromotion,
            'Promosi baru berhasil ditambahkan.',
            true,
        );
    }

    public function updatePromoItem(Request $request, SitePromotion $sitePromotion): RedirectResponse
    {
        return $this->savePromotion(
            $request,
            $sitePromotion,
            "Promosi \"{$sitePromotion->title}\" berhasil diperbarui.",
            true,
        );
    }

    public function togglePromo(SitePromotion $sitePromotion): RedirectResponse
    {
        $sitePromotion->is_active = ! $sitePromotion->is_active;
        $sitePromotion->save();

        $label = $sitePromotion->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('status', "Promosi \"{$sitePromotion->title}\" berhasil {$label}.");
    }

    public function destroyPromo(SitePromotion $sitePromotion): RedirectResponse
    {
        $disk = Storage::disk('public');
        if ($sitePromotion->image_path && $disk->exists($sitePromotion->image_path)) {
            $disk->delete($sitePromotion->image_path);
        }

        $title = $sitePromotion->title;
        $sitePromotion->delete();

        return back()->with('status', "Promosi \"{$title}\" berhasil dihapus.");
    }

    public function updatePromo(Request $request): RedirectResponse
    {
        $promo = SitePromotion::query()->latest('id')->first() ?? new SitePromotion;

        return $this->savePromotion(
            $request,
            $promo,
            'Promosi pojok kiri bawah berhasil diperbarui.',
            false,
        );
    }

    private function savePromotion(
        Request $request,
        SitePromotion $promo,
        string $successMessage,
        bool $redirectToList,
    ): RedirectResponse {
        $validated = $request->validate(
            [
                'title' => ['required', 'string', 'max:140'],
                'badge' => ['nullable', 'string', 'max:40'],
                'description' => ['nullable', 'string', 'max:500'],
                'cta_label' => ['nullable', 'string', 'max:60'],
                'cta_url' => ['nullable', 'string', 'max:255'],
                'is_active' => ['nullable', 'boolean'],
                'remove_image' => ['nullable', 'boolean'],
                'image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
            ],
            [
                'title.required' => 'Judul promosi wajib diisi.',
                'image.mimes' => 'Gambar promosi harus berformat JPG, PNG, WebP, atau GIF.',
                'image.max' => 'Ukuran gambar promosi maksimal 5 MB.',
            ],
        );

        $disk = Storage::disk('public');

        if (filled($validated['cta_url'] ?? null)) {
            $rawUrl = trim((string) $validated['cta_url']);
            $isSafeRelative = str_starts_with($rawUrl, '/') && ! str_starts_with($rawUrl, '//');
            $isSafeHttp = (bool) preg_match('/^https?:\/\/.+/i', $rawUrl);
            if (! $isSafeRelative && ! $isSafeHttp) {
                return back()->withErrors([
                    'cta_url' => 'URL tujuan harus berupa path internal (diawali /) atau tautan http(s) yang valid.',
                ]);
            }
        }

        if ($request->hasFile('image')) {
            $uploaded = $request->file('image');
            $originalName = strtolower($uploaded->getClientOriginalName());
            if (preg_match('/\.(php\d*|phtml|phar|exe|sh|bat|cmd|js|mjs|html?|svg)(\.|$)/i', $originalName)) {
                return back()->withErrors([
                    'image' => 'Nama atau ekstensi file gambar tidak diizinkan demi keamanan.',
                ]);
            }

            $realPath = $uploaded->getRealPath();
            $info = $realPath ? @getimagesize($realPath) : false;
            $allowedTypes = [
                IMAGETYPE_JPEG => 'jpg',
                IMAGETYPE_PNG => 'png',
                IMAGETYPE_WEBP => 'webp',
                IMAGETYPE_GIF => 'gif',
            ];

            if ($info === false || ! isset($allowedTypes[$info[2]])) {
                return back()->withErrors([
                    'image' => 'File gambar promosi tidak valid atau disamarkan.',
                ]);
            }

            $finfoMime = $realPath && function_exists('finfo_open')
                ? (string) @finfo_file(@finfo_open(FILEINFO_MIME_TYPE), $realPath)
                : '';
            if ($finfoMime !== '' && ! in_array($finfoMime, ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], true)) {
                return back()->withErrors([
                    'image' => 'Tipe MIME file gambar tidak valid.',
                ]);
            }

            $rawBytes = $realPath ? @file_get_contents($realPath) : false;
            if ($rawBytes === false || preg_match('/<\?php|<\?=|<script|__halt_compiler/i', $rawBytes)) {
                return back()->withErrors([
                    'image' => 'File ditolak karena mengandung kode berbahaya.',
                ]);
            }

            if ($promo->image_path && $disk->exists($promo->image_path)) {
                $disk->delete($promo->image_path);
            }

            $safeExt = $allowedTypes[$info[2]];
            $promo->image_path = $uploaded->storeAs(
                'promos',
                'promo-'.Str::lower(Str::random(8)).".{$safeExt}",
                'public',
            );
        } elseif ($request->boolean('remove_image') && $promo->image_path) {
            if ($disk->exists($promo->image_path)) {
                $disk->delete($promo->image_path);
            }
            $promo->image_path = null;
        }

        $promo->badge = filled($validated['badge'] ?? null) ? trim((string) $validated['badge']) : null;
        $promo->title = trim($validated['title']);
        $promo->description = filled($validated['description'] ?? null) ? trim((string) $validated['description']) : null;
        $promo->cta_label = filled($validated['cta_label'] ?? null) ? trim((string) $validated['cta_label']) : null;
        $promo->cta_url = filled($validated['cta_url'] ?? null) ? trim((string) $validated['cta_url']) : null;
        $promo->is_active = $request->boolean('is_active');
        $promo->save();

        if ($redirectToList) {
            return redirect('/superadmin#promo')->with('status', $successMessage);
        }

        return back()->with('status', $successMessage);
    }

    public function savePaymentChannels(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'channels' => ['required', 'array', 'min:1'],
            'channels.*.id' => ['required', 'string', 'max:40'],
            'channels.*.fee_percent' => ['required', 'numeric', 'min:0', 'max:0.05'],
            'channels.*.fee_flat' => ['required', 'numeric', 'min:0', 'max:25000'],
            'channels.*.fee_min' => ['nullable', 'numeric', 'min:0', 'max:10000'],
            'channels.*.fee_max' => ['nullable', 'numeric', 'min:0', 'max:50000'],
            'channels.*.eta' => ['nullable', 'string', 'max:80'],
            'channels.*.enabled' => ['required', 'boolean'],
        ]);

        PaymentSetting::savePaymentChannels($validated['channels']);

        return response()->json([
            'ok' => true,
            'channels' => PaymentSetting::loadPaymentChannels(),
            'message' => 'Pengaturan channel & tarif fee pembayaran berhasil disimpan.',
        ]);
    }

    public function zannpayBanks(ZannPayService $zannPay): JsonResponse
    {
        try {
            [$banks, $ewallets] = $zannPay->fetchWithdrawChannels();

            return response()->json([
                'ok' => true,
                'banks' => $banks,
                'ewallets' => $ewallets,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'message' => $e->getMessage(),
            ], 502);
        }
    }

    public function zannpayProfile(Request $request, ZannPayService $zannPay): JsonResponse
    {
        if (! $zannPay->isConfigured()) {
            return response()->json([
                'ok' => false,
                'message' => 'ZannPay belum dikonfigurasi pada file .env (ZANNPAY_MERCHANT & ZANNPAY_SECRET_KEY).',
                'data' => [],
            ], 422);
        }

        $actor = $request->user();
        $rateKey = 'zannpay_profile:'.$actor->id.'|'.$request->ip();
        if (RateLimiter::tooManyAttempts($rateKey, 10)) {
            $wait = RateLimiter::availableIn($rateKey);

            return response()->json([
                'ok' => false,
                'message' => "Terlalu banyak percobaan cek saldo/PIN. Coba lagi dalam {$wait} detik.",
            ], 429);
        }
        RateLimiter::hit($rateKey, 300);

        $data = $request->validate(
            ['pin' => ['required', 'string', 'regex:/^\d{4,8}$/']],
            ['pin.regex' => 'PIN ZannPay harus berupa 4–8 digit angka.'],
        );

        try {
            $profile = $zannPay->checkProfile($data['pin']);
            RateLimiter::clear($rateKey);

            return response()->json([
                'ok' => true,
                'status_code' => 200,
                'balance' => $profile['balance'],
                'name' => $profile['name'],
                'message' => $profile['message'],
                'data' => $profile['raw'],
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'status_code' => 502,
                'message' => $e->getMessage(),
                'data' => [],
            ], 502);
        }
    }

    public function saveZannpayAccount(Request $request): JsonResponse
    {
        $data = $request->validate(
            [
                'type_bank' => ['required', 'string', 'in:bank,emoney'],
                'bank_code' => ['required', 'string', 'max:40', 'regex:/^[A-Za-z0-9_-]+$/'],
                'bank_name' => ['required', 'string', 'max:80'],
                'tujuan' => ['required', 'string', 'max:40', 'regex:/^\d{5,30}$/'],
                'account_name' => ['required', 'string', 'max:100'],
            ],
            [
                'bank_code.regex' => 'Kode bank/e-wallet hanya boleh berisi huruf, angka, tanda hubung, atau garis bawah.',
                'tujuan.regex' => 'Nomor rekening/e-wallet harus berupa angka (5–30 digit).',
            ],
        );

        $accounts = PaymentSetting::loadZannpayAccounts();
        $nextId = (int) collect($accounts)->max('id') + 1;

        array_unshift($accounts, [
            'id' => $nextId,
            'type_bank' => strtolower(trim($data['type_bank'])) === 'emoney' ? 'emoney' : 'bank',
            'bank_code' => trim($data['bank_code']),
            'bank_name' => trim($data['bank_name']),
            'tujuan' => trim($data['tujuan']),
            'account_name' => trim($data['account_name']),
        ]);

        PaymentSetting::saveZannpayAccounts($accounts);

        return response()->json([
            'ok' => true,
            'accounts' => $accounts,
            'message' => 'Rekening penarikan ZannPay berhasil disimpan.',
        ]);
    }

    public function destroyZannpayAccount(int $id): JsonResponse
    {
        $accounts = array_values(array_filter(
            PaymentSetting::loadZannpayAccounts(),
            static fn (array $a): bool => (int) ($a['id'] ?? 0) !== $id,
        ));
        PaymentSetting::saveZannpayAccounts($accounts);

        return response()->json([
            'ok' => true,
            'accounts' => $accounts,
        ]);
    }

    public function zannpayWithdraw(Request $request, ZannPayService $zannPay): JsonResponse
    {
        if (! $zannPay->isConfigured()) {
            return response()->json([
                'ok' => false,
                'message' => 'ZannPay belum dikonfigurasi pada file .env (ZANNPAY_MERCHANT & ZANNPAY_SECRET_KEY).',
            ], 422);
        }

        $actor = $request->user();
        $rateKey = 'zannpay_withdraw:'.$actor->id.'|'.$request->ip();
        if (RateLimiter::tooManyAttempts($rateKey, 5)) {
            $wait = RateLimiter::availableIn($rateKey);

            return response()->json([
                'ok' => false,
                'message' => "Terlalu banyak percobaan penarikan. Coba lagi dalam {$wait} detik.",
            ], 429);
        }
        RateLimiter::hit($rateKey, 600);

        $data = $request->validate(
            [
                'pin' => ['required', 'string', 'regex:/^\d{4,8}$/'],
                'amount' => ['required', 'integer', 'min:10000', 'max:100000000'],
                'type_bank' => ['required', 'string', 'in:bank,emoney'],
                'bank_code' => ['required', 'string', 'max:40', 'regex:/^[A-Za-z0-9_-]+$/'],
                'bank_name' => ['nullable', 'string', 'max:80'],
                'tujuan' => ['required', 'string', 'max:40', 'regex:/^\d{5,30}$/'],
                'account_name' => ['nullable', 'string', 'max:100'],
            ],
            [
                'pin.regex' => 'PIN ZannPay harus berupa 4–8 digit angka.',
                'amount.min' => 'Minimal penarikan ZannPay adalah Rp 10.000.',
                'amount.max' => 'Nominal penarikan melebihi batas aman per transaksi (maks Rp 100.000.000).',
                'type_bank.in' => 'Tipe tujuan penarikan tidak valid.',
                'bank_code.regex' => 'Kode bank/e-wallet tidak valid.',
                'tujuan.regex' => 'Nomor rekening/e-wallet harus berupa angka (5–30 digit).',
            ],
        );

        $lock = Cache::lock('zannpay_withdraw_lock:'.$actor->id, 25);
        if (! $lock->get()) {
            return response()->json([
                'ok' => false,
                'message' => 'Penarikan sebelumnya masih diproses. Tunggu sebentar sebelum mencoba lagi.',
            ], 429);
        }

        $dedupKey = 'zannpay_withdraw_dup:'.sha1($actor->id.'|'.$data['amount'].'|'.strtoupper($data['bank_code']).'|'.$data['tujuan']);
        if (! Cache::add($dedupKey, true, 20)) {
            $lock->release();

            return response()->json([
                'ok' => false,
                'message' => 'Permintaan penarikan yang sama baru saja dikirim. Tunggu 20 detik sebelum mencoba ulang.',
            ], 429);
        }

        try {
            $res = $zannPay->withdrawAuto(
                $data['pin'],
                (int) $data['amount'],
                $data['type_bank'],
                $data['bank_code'],
                $data['tujuan'],
            );

            $history = DB::transaction(function () use ($data, $res): array {
                $row = PaymentSetting::query()
                    ->where('content_key', 'zannpay_withdrawals')
                    ->lockForUpdate()
                    ->first();

                if (! $row) {
                    PaymentSetting::query()->firstOrCreate(
                        ['content_key' => 'zannpay_withdrawals'],
                        ['value_json' => '[]'],
                    );
                    $row = PaymentSetting::query()
                        ->where('content_key', 'zannpay_withdrawals')
                        ->lockForUpdate()
                        ->firstOrFail();
                }

                $decoded = json_decode((string) $row->value_json, true);
                $records = is_array($decoded) ? $decoded : [];
                $nextId = (int) collect($records)->max('id') + 1;

                array_unshift($records, [
                    'id' => $nextId,
                    'amount' => (int) $data['amount'],
                    'type_bank' => strtolower(trim($data['type_bank'])) === 'emoney' ? 'emoney' : 'bank',
                    'bank_code' => trim($data['bank_code']),
                    'bank_name' => trim((string) ($data['bank_name'] ?? $data['bank_code'])),
                    'tujuan' => trim($data['tujuan']),
                    'account_name' => trim((string) ($data['account_name'] ?? '')),
                    'status' => $res['status'],
                    'ref_id' => $res['ref_id'],
                    'message' => $res['message'],
                    'created_at_epoch' => time(),
                ]);

                $trimmed = array_slice($records, 0, 50);
                $row->value_json = json_encode($trimmed, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?: '[]';
                $row->save();

                return $trimmed;
            });

            return response()->json([
                'ok' => true,
                'status' => $res['status'],
                'ref_id' => $res['ref_id'],
                'history' => $history,
                'message' => $res['message'],
            ]);
        } catch (\Throwable $e) {
            Cache::forget($dedupKey);

            return response()->json([
                'ok' => false,
                'message' => $e->getMessage(),
            ], 502);
        } finally {
            $lock->release();
        }
    }

    public function createZannpayTransaction(Request $request, ZannPayService $zannPay): JsonResponse
    {
        if (! $zannPay->isConfigured()) {
            return response()->json([
                'ok' => false,
                'message' => 'ZannPay belum dikonfigurasi pada file .env.',
                'data' => [],
            ], 422);
        }

        $validated = $request->validate([
            'payment_channel' => ['required', 'string', 'max:40'],
            'amount' => ['required', 'integer', 'min:100', 'max:99999999'],
            'note' => ['nullable', 'string', 'max:180'],
            'trx_id' => ['nullable', 'string', 'max:60'],
            'save_order' => ['nullable', 'boolean'],
        ]);

        $trxId = filled($validated['trx_id'] ?? null)
            ? trim((string) $validated['trx_id'])
            : 'INV-ADM-'.now()->format('YmdHis').'-'.strtoupper(Str::random(4));
        $note = filled($validated['note'] ?? null)
            ? trim((string) $validated['note'])
            : "Transaksi Admin {$trxId}";

        $result = $zannPay->createTransaction(
            $trxId,
            trim($validated['payment_channel']),
            (int) $validated['amount'],
            $note,
        );

        $savedOrder = null;
        if ($request->boolean('save_order', true)) {
            $savedOrder = ModelOrder::create([
                'user_id' => $request->user()->id,
                'three_d_model_id' => null,
                'model_slug' => 'admin-custom',
                'model_title' => $note,
                'order_code' => $trxId,
                'payment_method' => strtolower(trim($validated['payment_channel'])),
                'amount' => (int) $validated['amount'],
                'status' => 'pending',
                'paid_at' => null,
            ]);
        }

        return response()->json([
            'ok' => (bool) ($result['ok'] ?? false),
            'status_code' => (int) ($result['status_code'] ?? 500),
            'trx_id' => $trxId,
            'message' => ($result['ok'] ?? false)
                ? "Transaksi {$trxId} berhasil dikirim ke ZannPay API."
                : "Permintaan transaksi {$trxId} dikembalikan dengan error oleh ZannPay.",
            'data' => $result['data'] ?? [],
            'order_id' => $savedOrder?->id,
        ], ($result['ok'] ?? false) ? 201 : 502);
    }

    public function syncPaymentStatus(ModelOrder $modelOrder, ZannPayService $zannPay): JsonResponse
    {
        if (! $zannPay->isConfigured()) {
            return response()->json([
                'ok' => false,
                'message' => 'ZannPay belum dikonfigurasi.',
                'order' => $this->formatOrderForAdmin($modelOrder),
                'data' => [],
            ], 422);
        }

        $result = $zannPay->checkStatus($modelOrder->order_code);
        $rawStatus = strtolower((string) data_get($result, 'data.data.status', data_get($result, 'data.status', '')));

        if (in_array($rawStatus, ['paid', 'success', 'settled', 'completed', 'berhasil'], true)) {
            $modelOrder->update([
                'status' => 'paid',
                'paid_at' => $modelOrder->paid_at ?? now(),
            ]);
        } elseif (in_array($rawStatus, ['cancelled', 'canceled', 'expired', 'failed', 'batal'], true)) {
            $modelOrder->update([
                'status' => $rawStatus === 'expired' ? 'expired' : 'cancelled',
            ]);
        }

        $modelOrder->refresh()->load(['user:id,name,email', 'threeDModel:id,title,slug']);

        return response()->json([
            'ok' => (bool) ($result['ok'] ?? false),
            'status_code' => (int) ($result['status_code'] ?? 500),
            'message' => $rawStatus !== ''
                ? "Status ZannPay untuk {$modelOrder->order_code}: ".strtoupper($rawStatus).'.'
                : "Sinkronisasi status {$modelOrder->order_code} selesai.",
            'order' => $this->formatOrderForAdmin($modelOrder),
            'data' => $result['data'] ?? [],
        ]);
    }

    public function cancelPayment(ModelOrder $modelOrder, ZannPayService $zannPay): JsonResponse
    {
        if ($modelOrder->status === 'paid') {
            return response()->json([
                'ok' => false,
                'message' => 'Transaksi yang sudah lunas tidak dapat dibatalkan.',
                'order' => $this->formatOrderForAdmin($modelOrder),
                'data' => [],
            ], 422);
        }

        $apiResult = ['ok' => true, 'status_code' => 200, 'data' => []];
        if ($zannPay->isConfigured()) {
            $apiResult = $zannPay->cancelTransaction($modelOrder->order_code);
        }

        $modelOrder->update([
            'status' => 'cancelled',
        ]);
        $modelOrder->refresh()->load(['user:id,name,email', 'threeDModel:id,title,slug']);

        return response()->json([
            'ok' => true,
            'status_code' => (int) ($apiResult['status_code'] ?? 200),
            'message' => "Transaksi {$modelOrder->order_code} berhasil dibatalkan.",
            'order' => $this->formatOrderForAdmin($modelOrder),
            'data' => $apiResult['data'] ?? [],
        ]);
    }

    public function markPaymentPaid(ModelOrder $modelOrder): RedirectResponse
    {
        $modelOrder->update([
            'status' => 'paid',
            'paid_at' => $modelOrder->paid_at ?? now(),
        ]);
        $modelOrder->refresh();
        $modelOrder->sendReceiptEmailOnce();

        return redirect('/superadmin#transactions')->with('status', "Transaksi {$modelOrder->order_code} ditandai lunas.");
    }

    public function destroyPayment(ModelOrder $modelOrder): RedirectResponse
    {
        $code = $modelOrder->order_code;
        $modelOrder->delete();

        return redirect('/superadmin#transactions')->with('status', "Riwayat transaksi {$code} berhasil dihapus.");
    }

    public function storeFinanceEntry(Request $request): RedirectResponse
    {
        $validated = $request->validate(
            [
                'type' => ['required', Rule::in(['income', 'expense'])],
                'category' => ['required', 'string', 'max:60'],
                'title' => ['required', 'string', 'max:180'],
                'amount' => ['required', 'integer', 'min:1', 'max:999999999999'],
                'entry_date' => ['required', 'date'],
                'notes' => ['nullable', 'string', 'max:1000'],
            ],
            [
                'type.required' => 'Pilih jenis catatan (uang masuk atau uang keluar).',
                'type.in' => 'Jenis catatan keuangan tidak valid.',
                'category.required' => 'Kategori wajib diisi.',
                'title.required' => 'Judul catatan wajib diisi.',
                'amount.required' => 'Nominal wajib diisi.',
                'amount.integer' => 'Nominal harus berupa angka bulat.',
                'amount.min' => 'Nominal minimal Rp 1.',
                'entry_date.required' => 'Tanggal transaksi wajib diisi.',
            ],
        );

        $prefix = $validated['type'] === 'income' ? 'FIN-IN' : 'FIN-OUT';
        $referenceCode = $prefix.'-'.now()->format('Ymd').'-'.strtoupper(Str::random(6));
        while (FinanceEntry::query()->where('reference_code', $referenceCode)->exists()) {
            $referenceCode = $prefix.'-'.now()->format('Ymd').'-'.strtoupper(Str::random(6));
        }

        FinanceEntry::create([
            'user_id' => $request->user()?->id,
            'type' => $validated['type'],
            'category' => trim($validated['category']),
            'title' => trim($validated['title']),
            'amount' => (int) $validated['amount'],
            'entry_date' => $validated['entry_date'],
            'reference_code' => $referenceCode,
            'notes' => filled($validated['notes'] ?? null) ? trim((string) $validated['notes']) : null,
        ]);

        $label = $validated['type'] === 'income' ? 'Uang masuk' : 'Uang keluar';

        return redirect('/superadmin#finance')->with('status', "{$label} ({$referenceCode}) berhasil dicatat.");
    }

    public function destroyFinanceEntry(FinanceEntry $financeEntry): RedirectResponse
    {
        $code = $financeEntry->reference_code;
        $financeEntry->delete();

        return redirect('/superadmin#finance')->with('status', "Catatan keuangan {$code} berhasil dihapus.");
    }

    public function updateSiteSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate(
            [
                'site_name' => ['required', 'string', 'max:80'],
                'site_tagline' => ['nullable', 'string', 'max:180'],
                'support_email' => ['nullable', 'email', 'max:120'],
                'support_whatsapp' => ['nullable', 'string', 'max:30'],
                'default_license' => ['required', 'string', 'max:100'],
                'allow_registration' => ['boolean'],
                'auto_optimize_thumbnails' => ['boolean'],
            ],
            [
                'site_name.required' => 'Nama platform wajib diisi.',
                'support_email.email' => 'Format email dukungan belum valid.',
                'default_license.required' => 'Lisensi default wajib diisi.',
            ],
        );

        PaymentSetting::saveSiteSettings([
            'site_name' => trim($validated['site_name']),
            'site_tagline' => trim((string) ($validated['site_tagline'] ?? '')),
            'support_email' => trim((string) ($validated['support_email'] ?? '')),
            'support_whatsapp' => trim((string) ($validated['support_whatsapp'] ?? '')),
            'default_license' => trim($validated['default_license']),
            'allow_registration' => $request->boolean('allow_registration'),
            'auto_optimize_thumbnails' => $request->boolean('auto_optimize_thumbnails'),
        ]);

        return redirect('/superadmin#settings')->with('status', 'Pengaturan platform berhasil disimpan.');
    }

    public function updatePageContent(Request $request): RedirectResponse
    {
        $validated = $request->validate(
            [
                'page' => ['required', Rule::in(['about', 'help', 'terms', 'privacy'])],
                'badge_id' => ['nullable', 'string', 'max:80'],
                'badge_en' => ['nullable', 'string', 'max:80'],
                'title_id' => ['required', 'string', 'max:200'],
                'title_en' => ['nullable', 'string', 'max:200'],
                'subtitle_id' => ['nullable', 'string', 'max:600'],
                'subtitle_en' => ['nullable', 'string', 'max:600'],
                'pillars' => ['nullable', 'array', 'max:10'],
                'pillars.*.title_id' => ['required', 'string', 'max:160'],
                'pillars.*.body_id' => ['required', 'string', 'max:1000'],
                'pillars.*.title_en' => ['nullable', 'string', 'max:160'],
                'pillars.*.body_en' => ['nullable', 'string', 'max:1000'],
                'faqs' => ['nullable', 'array', 'max:50'],
                'faqs.*.id' => ['nullable', 'string', 'max:60'],
                'faqs.*.category' => ['required', Rule::in(['downloads', 'payment', 'license', 'account'])],
                'faqs.*.q_id' => ['required', 'string', 'max:300'],
                'faqs.*.a_id' => ['required', 'string', 'max:2000'],
                'faqs.*.q_en' => ['nullable', 'string', 'max:300'],
                'faqs.*.a_en' => ['nullable', 'string', 'max:2000'],
                'sections' => ['nullable', 'array', 'max:30'],
                'sections.*.title_id' => ['required', 'string', 'max:200'],
                'sections.*.body_id' => ['required', 'string', 'max:3000'],
                'sections.*.title_en' => ['nullable', 'string', 'max:200'],
                'sections.*.body_en' => ['nullable', 'string', 'max:3000'],
            ],
            [
                'page.required' => 'Jenis halaman wajib dipilih.',
                'title_id.required' => 'Judul halaman (ID) wajib diisi.',
            ],
        );

        $pageKey = (string) $validated['page'];
        $all = PageContentStore::load();
        $current = is_array($all[$pageKey] ?? null) ? $all[$pageKey] : [];

        $updated = array_merge($current, [
            'badge_id' => trim((string) ($validated['badge_id'] ?? $current['badge_id'] ?? '')),
            'badge_en' => trim((string) ($validated['badge_en'] ?? $current['badge_en'] ?? '')),
            'title_id' => trim((string) $validated['title_id']),
            'title_en' => trim((string) ($validated['title_en'] ?? '')) ?: trim((string) $validated['title_id']),
            'subtitle_id' => trim((string) ($validated['subtitle_id'] ?? '')),
            'subtitle_en' => trim((string) ($validated['subtitle_en'] ?? '')) ?: trim((string) ($validated['subtitle_id'] ?? '')),
        ]);

        if ($pageKey === 'about' && isset($validated['pillars'])) {
            $updated['pillars'] = array_values(array_map(static fn (array $item): array => [
                'title_id' => trim($item['title_id']),
                'body_id' => trim($item['body_id']),
                'title_en' => trim((string) ($item['title_en'] ?? '')) ?: trim($item['title_id']),
                'body_en' => trim((string) ($item['body_en'] ?? '')) ?: trim($item['body_id']),
            ], $validated['pillars']));
        }

        if ($pageKey === 'help' && isset($validated['faqs'])) {
            $updated['faqs'] = array_values(array_map(static fn (array $item, int $idx): array => [
                'id' => trim((string) ($item['id'] ?? '')) ?: 'faq-'.($idx + 1).'-'.Str::lower(Str::random(4)),
                'category' => $item['category'],
                'q_id' => trim($item['q_id']),
                'a_id' => trim($item['a_id']),
                'q_en' => trim((string) ($item['q_en'] ?? '')) ?: trim($item['q_id']),
                'a_en' => trim((string) ($item['a_en'] ?? '')) ?: trim($item['a_id']),
            ], $validated['faqs'], array_keys($validated['faqs'])));
        }

        if (in_array($pageKey, ['terms', 'privacy'], true) && isset($validated['sections'])) {
            $updated['sections'] = array_values(array_map(static fn (array $item): array => [
                'title_id' => trim($item['title_id']),
                'body_id' => trim($item['body_id']),
                'title_en' => trim((string) ($item['title_en'] ?? '')) ?: trim($item['title_id']),
                'body_en' => trim((string) ($item['body_en'] ?? '')) ?: trim($item['body_id']),
            ], $validated['sections']));
        }

        $all[$pageKey] = $updated;
        PageContentStore::save($all);

        $labelMap = [
            'about' => 'Tentang Kami',
            'help' => 'Bantuan & FAQ',
            'terms' => 'Syarat & Lisensi',
            'privacy' => 'Kebijakan Privasi',
        ];

        return redirect('/superadmin#pages')->with('status', 'Konten halaman '.($labelMap[$pageKey] ?? $pageKey).' berhasil diperbarui.');
    }

    public function updateAdminProfile(Request $request): RedirectResponse
    {
        $user = $request->user();
        if (! $user) {
            abort(403);
        }

        $validated = $request->validate(
            [
                'name' => ['required', 'string', 'max:120'],
                'email' => ['required', 'string', 'lowercase', 'email', 'max:150', Rule::unique(User::class)->ignore($user->id)],
                'current_password' => ['nullable', 'string'],
                'new_password' => ['nullable', 'string', Password::min(8), 'confirmed'],
            ],
            [
                'name.required' => 'Nama lengkap wajib diisi.',
                'email.required' => 'Email wajib diisi.',
                'email.email' => 'Format email tidak valid.',
                'email.unique' => 'Email sudah dipakai akun lain.',
                'new_password.min' => 'Kata sandi baru minimal 8 karakter.',
                'new_password.confirmed' => 'Konfirmasi kata sandi baru tidak cocok.',
            ],
        );

        $payload = [
            'name' => trim($validated['name']),
            'email' => trim($validated['email']),
        ];

        $passwordChanged = ! empty($validated['new_password']);
        if ($passwordChanged) {
            if (empty($validated['current_password']) || ! Hash::check((string) $validated['current_password'], (string) $user->password)) {
                return back()->withErrors([
                    'current_password' => 'Kata sandi saat ini tidak sesuai.',
                ]);
            }
            $payload['password'] = $validated['new_password'];
        }

        $user->update($payload);

        if ($passwordChanged) {
            $this->revokeUserSessions($user, $request->hasSession() ? $request->session()->getId() : null);
        }

        return redirect('/superadmin#settings')->with('status', 'Profil & keamanan akun Superadmin berhasil diperbarui.');
    }

    public function runMaintenance(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'action' => ['required', Rule::in(['clear_cache', 'optimize_thumbnails'])],
        ]);

        if ($validated['action'] === 'optimize_thumbnails') {
            Artisan::call('thumbnails:optimize');
            $output = trim(Artisan::output());
            $summary = collect(explode("\n", $output))
                ->map(static fn (string $line): string => trim($line))
                ->filter()
                ->last() ?: 'Semua thumbnail selesai dioptimalkan.';

            return redirect('/superadmin#settings')->with('status', $summary);
        }

        Artisan::call('cache:clear');
        Artisan::call('view:clear');
        Artisan::call('route:clear');

        return redirect('/superadmin#settings')->with('status', 'Cache aplikasi, route, dan tampilan berhasil dibersihkan.');
    }

    /**
     * @return array<string, mixed>
     */
    private function buildSystemDiagnostics(ZannPayService $zannPay): array
    {
        $publicDisk = Storage::disk('public');
        $thumbFiles = $publicDisk->exists('models/thumbnails')
            ? $publicDisk->files('models/thumbnails')
            : [];
        $thumbBytes = 0;
        foreach ($thumbFiles as $tf) {
            $thumbBytes += (int) $publicDisk->size($tf);
        }

        $privateDisk = Storage::disk('local');
        $privateFiles = $privateDisk->exists('models')
            ? $privateDisk->allFiles('models')
            : [];
        $privateBytes = 0;
        foreach ($privateFiles as $pf) {
            $privateBytes += (int) $privateDisk->size($pf);
        }

        return [
            'phpVersion' => PHP_VERSION,
            'laravelVersion' => app()->version(),
            'appEnv' => (string) config('app.env'),
            'appDebug' => (bool) config('app.debug'),
            'appUrl' => (string) config('app.url'),
            'dbConnection' => (string) config('database.default'),
            'dbName' => (string) config('database.connections.'.config('database.default').'.database'),
            'gdWebp' => extension_loaded('gd') && function_exists('imagewebp'),
            'zipExtension' => class_exists(\ZipArchive::class),
            'storageLinked' => file_exists(public_path('storage')),
            'thumbnailsCount' => count($thumbFiles),
            'thumbnailsSizeLabel' => ThreeDModel::formatBytesStatic($thumbBytes),
            'privateFilesCount' => count($privateFiles),
            'privateFilesSizeLabel' => ThreeDModel::formatBytesStatic($privateBytes),
            'zannpayConfigured' => $zannPay->isConfigured(),
            'zannpayMode' => $zannPay->mode(),
            'zannpayMerchant' => $zannPay->merchant(),
            'googleConfigured' => filled(config('services.google.client_id')) && filled(config('services.google.client_secret')),
            'mailMailer' => (string) config('mail.default', 'log'),
            'mailReady' => ! in_array((string) config('mail.default', 'log'), ['log', 'array'], true),
            'sessionEncrypted' => (bool) config('session.encrypt', false),
            'webhookUrl' => url('/api/webhooks/zannpay'),
        ];
    }

    /**
     * @param  list<array<string, mixed>>  $zannpayWithdrawals
     * @return array<string, mixed>
     */
    private function buildFinancePayload(array $zannpayWithdrawals): array
    {
        $ledger = [];

        // 1. Automatic income from paid ModelOrder transactions
        if (Schema::hasTable('model_orders')) {
            $paidOrders = ModelOrder::query()
                ->with(['user:id,name,email'])
                ->where('status', 'paid')
                ->latest('id')
                ->get();

            foreach ($paidOrders as $order) {
                $dt = $order->paid_at ?? $order->created_at ?? now();
                $buyerName = $order->user?->name ?? 'Pembeli';
                $ledger[] = [
                    'uid' => 'order-'.$order->id,
                    'entry_id' => null,
                    'source' => 'order',
                    'type' => 'income',
                    'category' => 'Penjualan Aset 3D',
                    'title' => $order->model_title,
                    'amount' => (int) round((float) $order->amount),
                    'entry_date' => $dt->format('Y-m-d'),
                    'display_date' => $dt->format('d M Y'),
                    'reference_code' => $order->order_code,
                    'notes' => $buyerName.' · '.strtoupper((string) $order->payment_method),
                    'deletable' => false,
                    'sort_ts' => $dt->timestamp,
                ];
            }
        }

        // 2. Automatic expense from ZannPay withdrawals
        foreach ($zannpayWithdrawals as $idx => $wd) {
            if (! is_array($wd)) {
                continue;
            }
            $amount = (int) round((float) ($wd['amount'] ?? 0));
            if ($amount <= 0) {
                continue;
            }
            $epoch = $wd['created_at_epoch'] ?? null;
            $rawDate = (string) ($wd['created_at'] ?? '');
            try {
                if (is_numeric($epoch) && (int) $epoch > 0) {
                    $dt = CarbonImmutable::createFromTimestamp((int) $epoch);
                } elseif ($rawDate !== '') {
                    $dt = CarbonImmutable::parse($rawDate);
                } else {
                    $dt = CarbonImmutable::now();
                }
            } catch (\Throwable) {
                $dt = CarbonImmutable::now();
            }
            $bankName = trim((string) ($wd['bank_name'] ?? $wd['bank_code'] ?? 'Bank'));
            $accountName = trim((string) ($wd['account_name'] ?? ''));
            $accountNumber = trim((string) ($wd['tujuan'] ?? $wd['account_number'] ?? ''));
            $refCode = trim((string) ($wd['ref_id'] ?? $wd['reference'] ?? $wd['id'] ?? ('WD-'.($idx + 1))));

            $ledger[] = [
                'uid' => 'wd-'.$idx.'-'.$refCode,
                'entry_id' => null,
                'source' => 'withdraw',
                'type' => 'expense',
                'category' => 'Penarikan Saldo',
                'title' => "Tarik Dana ke {$bankName}",
                'amount' => $amount,
                'entry_date' => $dt->format('Y-m-d'),
                'display_date' => $dt->format('d M Y'),
                'reference_code' => $refCode,
                'notes' => trim($accountName.($accountNumber !== '' ? " ({$accountNumber})" : '')),
                'deletable' => false,
                'sort_ts' => $dt->timestamp,
            ];
        }

        // 3. Manual finance entries (income & expense)
        if (Schema::hasTable('finance_entries')) {
            $manualEntries = FinanceEntry::query()
                ->with(['user:id,name'])
                ->latest('entry_date')
                ->latest('id')
                ->get();

            foreach ($manualEntries as $entry) {
                $dt = $entry->entry_date ?? $entry->created_at ?? now();
                $ledger[] = [
                    'uid' => 'manual-'.$entry->id,
                    'entry_id' => $entry->id,
                    'source' => 'manual',
                    'type' => $entry->type,
                    'category' => $entry->category,
                    'title' => $entry->title,
                    'amount' => (int) $entry->amount,
                    'entry_date' => $dt->format('Y-m-d'),
                    'display_date' => $dt->format('d M Y'),
                    'reference_code' => $entry->reference_code,
                    'notes' => $entry->notes ?? '',
                    'recorded_by' => $entry->user?->name ?? 'Superadmin',
                    'deletable' => true,
                    'sort_ts' => $entry->created_at?->timestamp ?? $dt->timestamp,
                ];
            }
        }

        usort($ledger, static function (array $a, array $b): int {
            $dateCmp = strcmp($b['entry_date'], $a['entry_date']);
            if ($dateCmp !== 0) {
                return $dateCmp;
            }

            return $b['sort_ts'] <=> $a['sort_ts'];
        });

        $currentMonthKey = CarbonImmutable::now()->format('Y-m');
        $totalIncome = 0;
        $totalExpense = 0;
        $autoIncome = 0;
        $manualIncome = 0;
        $autoExpense = 0;
        $manualExpense = 0;
        $monthIncome = 0;
        $monthExpense = 0;
        $incomeCount = 0;
        $expenseCount = 0;

        foreach ($ledger as $row) {
            $isMonth = str_starts_with($row['entry_date'], $currentMonthKey);
            if ($row['type'] === 'income') {
                $totalIncome += $row['amount'];
                $incomeCount++;
                if ($row['source'] === 'manual') {
                    $manualIncome += $row['amount'];
                } else {
                    $autoIncome += $row['amount'];
                }
                if ($isMonth) {
                    $monthIncome += $row['amount'];
                }
            } else {
                $totalExpense += $row['amount'];
                $expenseCount++;
                if ($row['source'] === 'manual') {
                    $manualExpense += $row['amount'];
                } else {
                    $autoExpense += $row['amount'];
                }
                if ($isMonth) {
                    $monthExpense += $row['amount'];
                }
            }
        }

        // Last 6 months cashflow series
        $monthlySeries = [];
        $nowMonth = CarbonImmutable::now()->startOfMonth();
        for ($i = 5; $i >= 0; $i--) {
            $m = $nowMonth->subMonths($i);
            $mKey = $m->format('Y-m');
            $mIn = 0;
            $mOut = 0;
            foreach ($ledger as $row) {
                if (str_starts_with($row['entry_date'], $mKey)) {
                    if ($row['type'] === 'income') {
                        $mIn += $row['amount'];
                    } else {
                        $mOut += $row['amount'];
                    }
                }
            }
            $monthlySeries[] = [
                'month' => $mKey,
                'label' => $m->format('M Y'),
                'shortLabel' => $m->format('M'),
                'income' => $mIn,
                'expense' => $mOut,
                'net' => $mIn - $mOut,
                'isCurrent' => $i === 0,
            ];
        }

        return [
            'summary' => [
                'totalIncome' => $totalIncome,
                'totalExpense' => $totalExpense,
                'netBalance' => $totalIncome - $totalExpense,
                'autoIncome' => $autoIncome,
                'manualIncome' => $manualIncome,
                'autoExpense' => $autoExpense,
                'manualExpense' => $manualExpense,
                'monthIncome' => $monthIncome,
                'monthExpense' => $monthExpense,
                'monthNet' => $monthIncome - $monthExpense,
                'incomeCount' => $incomeCount,
                'expenseCount' => $expenseCount,
                'totalCount' => count($ledger),
            ],
            'monthlySeries' => $monthlySeries,
            'ledger' => $ledger,
        ];
    }

    /**
     * Revoke remember token and active database sessions for a user.
     */
    private function revokeUserSessions(User $user, ?string $exceptSessionId = null): void
    {
        $user->forceFill(['remember_token' => null])->save();

        if (! Schema::hasTable('sessions')) {
            return;
        }

        $query = DB::table('sessions')->where('user_id', $user->id);
        if ($exceptSessionId !== null && $exceptSessionId !== '') {
            $query->where('id', '!=', $exceptSessionId);
        }
        $query->delete();
    }

    /**
     * @return array<string, mixed>
     */
    private function formatOrderForAdmin(ModelOrder $order): array
    {
        return [
            'id' => $order->id,
            'order_code' => $order->order_code,
            'model_slug' => $order->model_slug,
            'model_title' => $order->model_title,
            'payment_method' => $order->payment_method,
            'amount' => (float) $order->amount,
            'status' => $order->status,
            'paid_at' => $order->paid_at?->format('d M Y, H:i'),
            'created_at' => $order->created_at?->format('d M Y, H:i'),
            'user' => $order->user ? [
                'id' => $order->user->id,
                'name' => $order->user->name,
                'email' => $order->user->email,
            ] : null,
        ];
    }
}
