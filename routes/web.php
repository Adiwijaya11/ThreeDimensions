<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ModelCheckoutController;
use App\Http\Controllers\ModelRatingController;
use App\Http\Controllers\SuperadminController;
use App\Http\Controllers\ThreeDModelController;
use App\Http\Controllers\ZannPayWebhookController;
use App\Models\Category;
use App\Models\ModelRating;
use App\Models\PaymentSetting;
use App\Models\SitePromotion;
use App\Models\ThreeDModel;
use App\Support\PageContentStore;
use App\Support\SeoHelper;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

Route::get('/', function (): Response {
    $categories = Schema::hasTable('categories')
        ? Category::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'slug'])
        : [];

    $hasModelsTable = Schema::hasTable('three_d_models');
    $publishedAssetsCount = $hasModelsTable
        ? ThreeDModel::query()->where('is_published', true)->count()
        : 0;
    $totalDownloadsCount = $hasModelsTable
        ? (int) ThreeDModel::query()->where('is_published', true)->sum('downloads_count')
        : 0;

    $promo = Schema::hasTable('site_promotions')
        ? SitePromotion::activeForFrontend()
        : null;

    $ratingsSummary = Schema::hasTable('model_ratings')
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
        : [];

    $siteSettings = PaymentSetting::loadSiteSettings();

    return Inertia::render('Home', [
        'categories' => $categories,
        'stats' => [
            'assets' => $publishedAssetsCount,
            'downloads' => $totalDownloadsCount,
        ],
        'promo' => $promo,
        'ratingsSummary' => $ratingsSummary,
    ])->withViewData([
        'seo' => SeoHelper::home($siteSettings, $publishedAssetsCount),
    ]);
})->name('home');

Route::get('/sitemap.xml', function (): HttpResponse {
    return response(SeoHelper::sitemapXml(), 200, [
        'Content-Type' => 'application/xml; charset=utf-8',
    ]);
})->name('sitemap');

Route::get('/robots.txt', function (): HttpResponse {
    return response(SeoHelper::robotsTxt(), 200, [
        'Content-Type' => 'text/plain; charset=utf-8',
    ]);
})->name('robots');

Route::get('/models/{id}', function (string $id): Response {
    $seo = null;
    if (Schema::hasTable('three_d_models')) {
        $model = ThreeDModel::query()
            ->with('category:id,name')
            ->where('is_published', true)
            ->where(function ($query) use ($id): void {
                $query->where('slug', $id);
                if (ctype_digit($id)) {
                    $query->orWhere('id', (int) $id);
                }
            })
            ->first();

        if ($model) {
            $ratingSummary = Schema::hasTable('model_ratings')
                ? ModelRating::query()
                    ->where('model_slug', $model->slug)
                    ->selectRaw('ROUND(AVG(rating), 1) as avg_rating, COUNT(*) as total_ratings')
                    ->first()
                : null;

            $seo = SeoHelper::modelDetail(
                $model,
                PaymentSetting::loadSiteSettings(),
                $ratingSummary && (int) $ratingSummary->total_ratings > 0
                    ? [
                        'average' => (float) $ratingSummary->avg_rating,
                        'count' => (int) $ratingSummary->total_ratings,
                    ]
                    : null,
            );
        }
    }

    return Inertia::render('ModelDetail', [
        'modelId' => $id,
    ])->withViewData([
        'seo' => $seo,
    ]);
})->name('models.show');

Route::get('/models/{slug}/preview-glb', [ThreeDModelController::class, 'publicPreviewGlb'])
    ->middleware('throttle:60,1')
    ->name('models.preview-glb');

Route::get('/bantuan', function (): Response {
    $siteSettings = PaymentSetting::loadSiteSettings();
    $pages = PageContentStore::load();

    return Inertia::render('HelpFaq', [
        'siteSettings' => $siteSettings,
        'pageContent' => $pages['help'] ?? [],
    ])->withViewData([
        'seo' => SeoHelper::help($siteSettings),
    ]);
})->name('help');

Route::get('/tentang', function (): Response {
    $hasModelsTable = Schema::hasTable('three_d_models');
    $siteSettings = PaymentSetting::loadSiteSettings();
    $pages = PageContentStore::load();

    return Inertia::render('About', [
        'siteSettings' => $siteSettings,
        'pageContent' => $pages['about'] ?? [],
        'stats' => [
            'assets' => $hasModelsTable ? ThreeDModel::query()->where('is_published', true)->count() : 0,
            'downloads' => $hasModelsTable ? (int) ThreeDModel::query()->where('is_published', true)->sum('downloads_count') : 0,
            'categories' => Schema::hasTable('categories') ? Category::query()->where('is_active', true)->count() : 0,
        ],
    ])->withViewData([
        'seo' => SeoHelper::about($siteSettings),
    ]);
})->name('about');

Route::get('/privasi', function (): Response {
    $siteSettings = PaymentSetting::loadSiteSettings();
    $pages = PageContentStore::load();

    return Inertia::render('PrivacyPolicy', [
        'siteSettings' => $siteSettings,
        'pageContent' => $pages['privacy'] ?? [],
    ])->withViewData([
        'seo' => SeoHelper::legal(
            'Kebijakan Privasi',
            "Kebijakan privasi resmi {$siteSettings['site_name']} mengenai perlindungan data akun, Google OAuth, pembayaran ZannPay, dan keamanan aset digital.",
            url('/privasi'),
            $siteSettings,
        ),
    ]);
})->name('privacy');

Route::get('/syarat-ketentuan', function (): Response {
    $siteSettings = PaymentSetting::loadSiteSettings();
    $pages = PageContentStore::load();

    return Inertia::render('TermsOfService', [
        'siteSettings' => $siteSettings,
        'pageContent' => $pages['terms'] ?? [],
    ])->withViewData([
        'seo' => SeoHelper::legal(
            'Syarat & Ketentuan',
            "Syarat ketentuan layanan dan lisensi komersial aset 3D {$siteSettings['site_name']}.",
            url('/syarat-ketentuan'),
            $siteSettings,
        ),
    ]);
})->name('terms');

Route::get('/lengkapi-profil', [AuthController::class, 'showCompleteProfile'])->name('profile.complete');
Route::post('/lengkapi-profil', [AuthController::class, 'storeCompleteProfile'])
    ->middleware('throttle:10,1')
    ->name('profile.complete.store');
Route::post('/lengkapi-profil/batal', [AuthController::class, 'cancelCompleteProfile'])
    ->middleware('throttle:20,1')
    ->name('profile.complete.cancel');

Route::middleware('auth')->group(function (): void {
    Route::get('/profil', [AuthController::class, 'showProfile'])->name('profile.edit');
    Route::patch('/profil', [AuthController::class, 'updateProfile'])
        ->middleware('throttle:15,1')
        ->name('profile.update');
    Route::put('/profil/password', [AuthController::class, 'updatePassword'])
        ->middleware('throttle:10,1')
        ->name('profile.password');
    Route::get('/pesanan', [ModelCheckoutController::class, 'history'])->name('orders.index');
    Route::get('/cart', fn (): Response => Inertia::render('Cart'))->name('cart.index');
    Route::get('/models/{id}/checkout', [ModelCheckoutController::class, 'show'])->name('models.checkout');
    Route::post('/models/{id}/pay', [ModelCheckoutController::class, 'pay'])
        ->middleware('throttle:10,1')
        ->name('models.pay');
    Route::get('/models/{id}/payment-status', [ModelCheckoutController::class, 'checkStatus'])
        ->middleware('throttle:30,1')
        ->name('models.payment-status');
    Route::get('/models/{id}/download', [ModelCheckoutController::class, 'download'])
        ->middleware('throttle:20,1')
        ->name('models.download');
    Route::post('/models/{slug}/ratings', [ModelRatingController::class, 'store'])
        ->middleware('throttle:10,1')
        ->name('models.ratings.store');
});

Route::post('/api/webhooks/zannpay', [ZannPayWebhookController::class, 'handle'])
    ->middleware('throttle:60,1')
    ->name('webhooks.zannpay');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:15,1')
        ->name('login.store');
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])
        ->middleware('throttle:10,1')
        ->name('register.store');
    Route::get('/forgot-password', [AuthController::class, 'showForgotPassword'])->name('password.request');
    Route::post('/forgot-password', [AuthController::class, 'sendResetLink'])
        ->middleware('throttle:10,1')
        ->name('password.email');
    Route::get('/reset-password/{token}', [AuthController::class, 'showResetPassword'])
        ->name('password.reset');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])
        ->middleware('throttle:5,1')
        ->name('password.update');
    Route::get('/auth/google', [AuthController::class, 'redirectToGoogle'])
        ->middleware('throttle:20,1')
        ->name('auth.google');
    Route::get('/auth/google/callback', [AuthController::class, 'handleGoogleCallback'])
        ->middleware('throttle:20,1')
        ->name('auth.google.callback');
});

Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');

Route::prefix('api')->middleware('throttle:120,1')->name('api.')->group(function (): void {
    Route::get('/models', [ThreeDModelController::class, 'publicIndex'])->name('models.index');
    Route::get('/models/{slug}', [ThreeDModelController::class, 'publicShow'])->name('models.show');
    Route::get('/models/{slug}/ratings', [ModelRatingController::class, 'index'])->name('models.ratings.index');
});

Route::middleware(['auth', 'superadmin'])->prefix('superadmin')->name('superadmin.')->group(function (): void {
    Route::get('/', [SuperadminController::class, 'index'])->name('dashboard');
    Route::post('/promo', [SuperadminController::class, 'updatePromo'])->name('promo.update');
    Route::get('/promos/create', [SuperadminController::class, 'createPromo'])->name('promos.create');
    Route::post('/promos', [SuperadminController::class, 'storePromo'])->name('promos.store');
    Route::get('/promos/{sitePromotion}/edit', [SuperadminController::class, 'editPromo'])->name('promos.edit');
    Route::match(['post', 'patch'], '/promos/{sitePromotion}', [SuperadminController::class, 'updatePromoItem'])->name('promos.update');
    Route::post('/promos/{sitePromotion}/toggle', [SuperadminController::class, 'togglePromo'])->name('promos.toggle');
    Route::delete('/promos/{sitePromotion}', [SuperadminController::class, 'destroyPromo'])->name('promos.destroy');
    Route::get('/users/create', [SuperadminController::class, 'createUser'])->name('users.create');
    Route::post('/users', [SuperadminController::class, 'storeUser'])->name('users.store');
    Route::get('/users/{user}/edit', [SuperadminController::class, 'editUser'])->name('users.edit');
    Route::patch('/users/{user}', [SuperadminController::class, 'updateUser'])->name('users.update');
    Route::delete('/users/{user}', [SuperadminController::class, 'destroyUser'])->name('users.destroy');
    Route::post('/categories', [SuperadminController::class, 'storeCategory'])->name('categories.store');
    Route::patch('/categories/{category}', [SuperadminController::class, 'updateCategory'])->name('categories.update');
    Route::delete('/categories/{category}', [SuperadminController::class, 'destroyCategory'])->name('categories.destroy');
    Route::get('/models/create', [ThreeDModelController::class, 'create'])->name('models.create');
    Route::get('/models/{threeDModel}/edit', [ThreeDModelController::class, 'edit'])->name('models.edit');
    Route::get('/models/{threeDModel}/studio', [ThreeDModelController::class, 'studio'])->name('models.studio');
    Route::get('/models/{threeDModel}/preview-glb', [ThreeDModelController::class, 'previewGlb'])->name('models.preview-glb');
    Route::post('/models', [ThreeDModelController::class, 'store'])->name('models.store');
    Route::match(['post', 'patch'], '/models/{threeDModel}', [ThreeDModelController::class, 'update'])->name('models.update');
    Route::post('/models/{threeDModel}/toggle-publish', [ThreeDModelController::class, 'togglePublish'])->name('models.toggle-publish');
    Route::delete('/models/{threeDModel}', [ThreeDModelController::class, 'destroy'])->name('models.destroy');
    Route::post('/payments/channels', [SuperadminController::class, 'savePaymentChannels'])->name('payments.channels.save');
    Route::get('/payments/zannpay/banks', [SuperadminController::class, 'zannpayBanks'])->name('payments.zannpay.banks');
    Route::post('/payments/zannpay/profile', [SuperadminController::class, 'zannpayProfile'])->name('payments.zannpay.profile');
    Route::post('/payments/zannpay/withdraw', [SuperadminController::class, 'zannpayWithdraw'])->name('payments.zannpay.withdraw');
    Route::post('/payments/zannpay/accounts', [SuperadminController::class, 'saveZannpayAccount'])->name('payments.zannpay.accounts.store');
    Route::delete('/payments/zannpay/accounts/{id}', [SuperadminController::class, 'destroyZannpayAccount'])->name('payments.zannpay.accounts.destroy');
    Route::post('/payments/zannpay/create', [SuperadminController::class, 'createZannpayTransaction'])->name('payments.zannpay.create');
    Route::post('/payments/{modelOrder}/sync', [SuperadminController::class, 'syncPaymentStatus'])->name('payments.sync');
    Route::post('/payments/{modelOrder}/cancel', [SuperadminController::class, 'cancelPayment'])->name('payments.cancel');
    Route::post('/payments/{modelOrder}/mark-paid', [SuperadminController::class, 'markPaymentPaid'])->name('payments.mark-paid');
    Route::delete('/payments/{modelOrder}', [SuperadminController::class, 'destroyPayment'])->name('payments.destroy');
    Route::post('/finance', [SuperadminController::class, 'storeFinanceEntry'])->name('finance.store');
    Route::delete('/finance/{financeEntry}', [SuperadminController::class, 'destroyFinanceEntry'])->name('finance.destroy');
    Route::post('/settings/site', [SuperadminController::class, 'updateSiteSettings'])->name('settings.site');
    Route::post('/settings/profile', [SuperadminController::class, 'updateAdminProfile'])->name('settings.profile');
    Route::post('/settings/maintenance', [SuperadminController::class, 'runMaintenance'])->name('settings.maintenance');
    Route::post('/pages', [SuperadminController::class, 'updatePageContent'])->name('pages.update');
});
