<?php

namespace App\Http\Controllers;

use App\Models\PaymentSetting;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Password as PasswordBroker;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(Request $request): Response
    {
        if ($request->boolean('fresh') && $request->hasSession()) {
            $request->session()->forget('url.intended');
        }

        return Inertia::render('Auth/Login');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate(
            [
                'email' => ['required', 'string', 'email'],
                'password' => ['required', 'string'],
            ],
            [
                'email.required' => 'Alamat email wajib diisi.',
                'email.email' => 'Format alamat email belum valid.',
                'password.required' => 'Kata sandi wajib diisi.',
            ],
        );

        $email = strtolower(trim($credentials['email']));
        $throttleKey = 'login:'.$email.'|'.$request->ip();

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            return back()
                ->withErrors([
                    'email' => "Terlalu banyak percobaan login. Coba lagi dalam {$seconds} detik.",
                ])
                ->onlyInput('email');
        }

        $targetUser = User::query()->where('email', $email)->first();
        $remember = $request->boolean('remember') && ! ($targetUser?->isSuperadmin() ?? false);

        if (! Auth::attempt(['email' => $email, 'password' => $credentials['password']], $remember)) {
            RateLimiter::hit($throttleKey, 60);

            return back()
                ->withErrors([
                    'email' => 'Email atau kata sandi yang Anda masukkan salah.',
                    'password' => 'Periksa kembali kata sandi Anda (pastikan Caps Lock tidak aktif) atau reset kata sandi.',
                ])
                ->onlyInput('email');
        }

        RateLimiter::clear($throttleKey);
        $request->session()->regenerate();

        $loggedInUser = $request->user();
        if ($loggedInUser?->isSuperadmin()) {
            $loggedInUser->forceFill(['remember_token' => null])->save();
            $request->session()->put('admin_login_at', time());

            return redirect()->intended(route('superadmin.dashboard'));
        }

        return redirect()->intended(route('home'));
    }

    public function showRegister(): Response
    {
        return Inertia::render('Auth/Register');
    }

    public function register(Request $request): RedirectResponse
    {
        $throttleKey = 'register:'.$request->ip();
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            return back()->withErrors([
                'email' => "Terlalu banyak percobaan pendaftaran. Coba lagi dalam {$seconds} detik.",
            ]);
        }
        RateLimiter::hit($throttleKey, 60);

        $siteSettings = PaymentSetting::loadSiteSettings();
        if (! ($siteSettings['allow_registration'] ?? true)) {
            return back()->withErrors([
                'email' => 'Pendaftaran akun baru saat ini sedang ditutup oleh administrator.',
            ]);
        }

        $validated = $request->validate(
            [
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
                'birth_date' => ['required', 'date', 'before:today'],
                'phone' => ['required', 'string', 'min:8', 'max:30'],
                'address' => ['nullable', 'string', 'max:500'],
                'password' => ['required', 'confirmed', Password::min(8)],
            ],
            [
                'name.required' => 'Nama lengkap wajib diisi.',
                'email.required' => 'Alamat email wajib diisi.',
                'email.email' => 'Format alamat email belum valid.',
                'email.unique' => 'Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.',
                'birth_date.required' => 'Tanggal lahir wajib diisi.',
                'birth_date.date' => 'Format tanggal lahir belum valid.',
                'birth_date.before' => 'Tanggal lahir harus sebelum hari ini.',
                'phone.required' => 'Nomor telepon wajib diisi.',
                'phone.min' => 'Nomor telepon minimal 8 digit.',
                'phone.max' => 'Nomor telepon maksimal 30 karakter.',
                'address.max' => 'Alamat maksimal 500 karakter.',
                'password.required' => 'Kata sandi wajib diisi.',
                'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
                'password.min' => 'Kata sandi minimal 8 karakter.',
            ],
        );

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'birth_date' => $validated['birth_date'],
            'phone' => $validated['phone'],
            'address' => $validated['address'] ?? null,
            'password' => $validated['password'],
        ]);

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('home');
    }

    public function showForgotPassword(): Response
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function sendResetLink(Request $request): RedirectResponse
    {
        $throttleKey = 'forgot:'.$request->ip();
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            return back()->withErrors([
                'email' => "Terlalu banyak permintaan reset sandi. Coba lagi dalam {$seconds} detik.",
            ]);
        }
        RateLimiter::hit($throttleKey, 60);

        $validated = $request->validate(
            [
                'email' => ['required', 'string', 'email'],
            ],
            [
                'email.required' => 'Masukkan alamat email akun Anda.',
                'email.email' => 'Format alamat email belum valid.',
            ],
        );

        PasswordBroker::sendResetLink($validated);

        return back()->with(
            'status',
            'Jika alamat email terdaftar, tautan reset kata sandi telah dikirim ke email Anda. Silakan periksa kotak masuk Anda.',
        );
    }

    public function showResetPassword(Request $request, string $token): Response
    {
        return Inertia::render('Auth/ResetPassword', [
            'token' => $token,
            'email' => (string) $request->query('email', ''),
        ]);
    }

    public function resetPassword(Request $request): RedirectResponse
    {
        $throttleKey = 'reset_pw:'.$request->ip();
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            return back()->withErrors([
                'email' => "Terlalu banyak percobaan reset kata sandi. Coba lagi dalam {$seconds} detik.",
            ]);
        }
        RateLimiter::hit($throttleKey, 60);

        $validated = $request->validate(
            [
                'token' => ['required', 'string'],
                'email' => ['required', 'string', 'email'],
                'password' => ['required', 'confirmed', Password::min(8)],
            ],
            [
                'email.required' => 'Alamat email wajib diisi.',
                'email.email' => 'Format alamat email belum valid.',
                'password.required' => 'Kata sandi baru wajib diisi.',
                'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
                'password.min' => 'Kata sandi baru minimal 8 karakter.',
            ],
        );

        $status = PasswordBroker::reset(
            [
                'email' => strtolower(trim($validated['email'])),
                'password' => $validated['password'],
                'password_confirmation' => (string) $request->input('password_confirmation'),
                'token' => $validated['token'],
            ],
            function (User $user, string $password): void {
                $user->forceFill([
                    'password' => $password,
                    'remember_token' => null,
                ])->save();

                if (Schema::hasTable('sessions')) {
                    DB::table('sessions')->where('user_id', $user->id)->delete();
                }
            },
        );

        if ($status === PasswordBroker::PASSWORD_RESET) {
            RateLimiter::clear($throttleKey);

            return redirect()
                ->route('login')
                ->with('status', 'Kata sandi berhasil diperbarui! Silakan masuk menggunakan kata sandi baru Anda.');
        }

        return back()
            ->withInput($request->only('email'))
            ->withErrors([
                'email' => 'Tautan reset kata sandi tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.',
            ]);
    }

    public function redirectToGoogle(Request $request): RedirectResponse
    {
        $clientId = trim((string) config('services.google.client_id'));
        $clientSecret = trim((string) config('services.google.client_secret'));
        $redirectUri = trim((string) config('services.google.redirect')) ?: route('auth.google.callback');

        if ($clientId === '' || $clientSecret === '') {
            return redirect()
                ->route('login')
                ->with(
                    'googleNotice',
                    'Login dengan Google siap diaktifkan. Tambahkan GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di file .env (Callback URI: '.$redirectUri.').',
                );
        }

        // Keep OAuth initiation on the same host as the configured callback URI
        // (e.g. 127.0.0.1 vs localhost) so the session state cookie is preserved on callback.
        $redirectHost = parse_url($redirectUri, PHP_URL_HOST);
        $redirectScheme = parse_url($redirectUri, PHP_URL_SCHEME);
        $redirectPort = parse_url($redirectUri, PHP_URL_PORT);
        if (is_string($redirectHost) && $redirectHost !== '' && strcasecmp($redirectHost, $request->getHost()) !== 0) {
            $origin = ($redirectScheme ?: $request->getScheme()).'://'.$redirectHost.($redirectPort ? ':'.$redirectPort : '');

            return redirect()->away($origin.'/auth/google');
        }

        $state = Str::random(40);
        $request->session()->put('google_oauth_state', $state);

        $query = http_build_query([
            'client_id' => $clientId,
            'redirect_uri' => $redirectUri,
            'response_type' => 'code',
            'scope' => 'openid email profile',
            'state' => $state,
            'access_type' => 'online',
            'prompt' => 'select_account',
        ]);

        return redirect()->away('https://accounts.google.com/o/oauth2/v2/auth?'.$query);
    }

    public function handleGoogleCallback(Request $request): RedirectResponse
    {
        if ($request->filled('error')) {
            return redirect()
                ->route('login')
                ->withErrors(['email' => 'Login dengan Google dibatalkan.']);
        }

        $expectedState = (string) $request->session()->pull('google_oauth_state', '');
        $receivedState = (string) $request->query('state', '');
        if ($expectedState === '' || $receivedState === '' || ! hash_equals($expectedState, $receivedState)) {
            return redirect()
                ->route('login')
                ->withErrors(['email' => 'Sesi login Google tidak valid atau sudah kedaluwarsa. Silakan coba lagi.']);
        }

        $code = trim((string) $request->query('code', ''));
        if ($code === '') {
            return redirect()
                ->route('login')
                ->withErrors(['email' => 'Kode otorisasi Google tidak ditemukan.']);
        }

        $clientId = trim((string) config('services.google.client_id'));
        $clientSecret = trim((string) config('services.google.client_secret'));
        $redirectUri = trim((string) config('services.google.redirect')) ?: route('auth.google.callback');

        if ($clientId === '' || $clientSecret === '') {
            return redirect()
                ->route('login')
                ->with('googleNotice', 'Konfigurasi GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET belum diisi di file .env.');
        }

        try {
            $tokenRes = Http::asForm()
                ->timeout(15)
                ->post('https://oauth2.googleapis.com/token', [
                    'code' => $code,
                    'client_id' => $clientId,
                    'client_secret' => $clientSecret,
                    'redirect_uri' => $redirectUri,
                    'grant_type' => 'authorization_code',
                ]);

            if (! $tokenRes->ok()) {
                return redirect()
                    ->route('login')
                    ->withErrors(['email' => 'Gagal menukar token login Google. Periksa kembali Client ID, Secret, dan Redirect URI.']);
            }

            $accessToken = (string) $tokenRes->json('access_token', '');
            if ($accessToken === '') {
                return redirect()
                    ->route('login')
                    ->withErrors(['email' => 'Token akses Google kosong. Silakan coba lagi.']);
            }

            $profileRes = Http::withToken($accessToken)
                ->timeout(15)
                ->get('https://www.googleapis.com/oauth2/v3/userinfo');

            if (! $profileRes->ok()) {
                return redirect()
                    ->route('login')
                    ->withErrors(['email' => 'Gagal mengambil profil akun dari Google.']);
            }

            $googleEmail = strtolower(trim((string) $profileRes->json('email', '')));
            $emailVerified = (bool) $profileRes->json('email_verified', false);
            $googleName = trim((string) $profileRes->json('name', ''));

            if ($googleEmail === '' || ! filter_var($googleEmail, FILTER_VALIDATE_EMAIL)) {
                return redirect()
                    ->route('login')
                    ->withErrors(['email' => 'Email akun Google tidak tersedia.']);
            }

            if (! $emailVerified) {
                return redirect()
                    ->route('login')
                    ->withErrors(['email' => 'Email Google Anda belum terverifikasi.']);
            }
        } catch (\Throwable) {
            return redirect()
                ->route('login')
                ->withErrors(['email' => 'Koneksi ke server Google gagal. Silakan coba beberapa saat lagi.']);
        }

        $user = User::query()->where('email', $googleEmail)->first();

        if (! $user) {
            $siteSettings = PaymentSetting::loadSiteSettings();
            if (! ($siteSettings['allow_registration'] ?? true)) {
                return redirect()
                    ->route('login')
                    ->withErrors(['email' => 'Pendaftaran akun baru saat ini sedang ditutup oleh administrator.']);
            }

            $displayName = $googleName !== ''
                ? Str::limit($googleName, 255, '')
                : Str::before($googleEmail, '@');

            // Store pending Google signup in session until phone & birth_date are completed.
            // If user cancels or returns home, no account is created in MySQL.
            $request->session()->put('google_pending_registration', [
                'name' => $displayName,
                'email' => $googleEmail,
            ]);

            return redirect()->route('profile.complete');
        }

        if ($user->email_verified_at === null) {
            $user->forceFill(['email_verified_at' => now()])->save();
        }

        Auth::login($user, ! $user->isSuperadmin());
        $request->session()->regenerate();

        if ($user->isSuperadmin()) {
            $user->forceFill(['remember_token' => null])->save();
            $request->session()->put('admin_login_at', time());

            return redirect()->intended(route('superadmin.dashboard'));
        }

        return redirect()->intended(route('home'));
    }

    public function showCompleteProfile(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        if ($user) {
            return $user->isSuperadmin()
                ? redirect()->route('superadmin.dashboard')
                : redirect()->route('home');
        }

        $pending = $request->session()->get('google_pending_registration');
        if (! is_array($pending) || empty($pending['email'])) {
            return redirect()->route('register');
        }

        return Inertia::render('Auth/CompleteProfile', [
            'profile' => [
                'name' => (string) ($pending['name'] ?? ''),
                'email' => (string) $pending['email'],
                'phone' => '',
                'birth_date' => '',
            ],
        ]);
    }

    public function storeCompleteProfile(Request $request): RedirectResponse
    {
        if ($request->user()) {
            return redirect()->route('home');
        }

        $pending = $request->session()->get('google_pending_registration');
        if (! is_array($pending) || empty($pending['email'])) {
            return redirect()
                ->route('register')
                ->withErrors(['email' => 'Sesi pendaftaran Google telah berakhir. Silakan daftar ulang.']);
        }

        $validated = $request->validate(
            [
                'phone' => ['required', 'string', 'min:8', 'max:30'],
                'birth_date' => ['required', 'date', 'before:today'],
                'address' => ['nullable', 'string', 'max:500'],
            ],
            [
                'phone.required' => 'Nomor telepon / WhatsApp wajib diisi.',
                'phone.min' => 'Nomor telepon minimal 8 digit.',
                'phone.max' => 'Nomor telepon maksimal 30 karakter.',
                'birth_date.required' => 'Tanggal lahir wajib diisi.',
                'birth_date.date' => 'Format tanggal lahir belum valid.',
                'birth_date.before' => 'Tanggal lahir harus sebelum hari ini.',
                'address.max' => 'Alamat maksimal 500 karakter.',
            ],
        );

        $cleanPhone = preg_replace('/[^0-9+]/', '', $validated['phone']) ?? '';
        if (strlen($cleanPhone) < 8) {
            throw ValidationException::withMessages([
                'phone' => 'Nomor telepon / WhatsApp minimal 8 digit angka.',
            ]);
        }

        $email = strtolower(trim((string) $pending['email']));
        $user = User::query()->where('email', $email)->first();

        if (! $user) {
            $user = User::create([
                'name' => trim((string) ($pending['name'] ?? Str::before($email, '@'))),
                'email' => $email,
                'phone' => $cleanPhone,
                'birth_date' => $validated['birth_date'],
                'address' => filled($validated['address'] ?? null) ? trim((string) $validated['address']) : null,
                'role' => 'user',
                'password' => Str::random(32),
            ]);
            $user->forceFill(['email_verified_at' => now()])->save();
        }

        $request->session()->forget('google_pending_registration');

        Auth::login($user, true);
        $request->session()->regenerate();

        return redirect()->intended(route('home'))->with('status', 'Akun Google berhasil dibuat. Selamat menjelajahi ThreeDimensions!');
    }

    public function cancelCompleteProfile(Request $request): RedirectResponse
    {
        $request->session()->forget(['google_pending_registration', 'url.intended']);

        return redirect()->route('home');
    }

    public function showProfile(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('ProfileSettings', [
            'profile' => [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone ?? '',
                'birth_date' => $user->birth_date ? (string) $user->birth_date->format('Y-m-d') : '',
                'address' => $user->address ?? '',
                'role' => $user->role,
                'created_at' => $user->created_at?->format('d M Y'),
            ],
        ]);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate(
            [
                'name' => ['required', 'string', 'min:2', 'max:120'],
                'phone' => ['nullable', 'string', 'min:8', 'max:30'],
                'birth_date' => ['nullable', 'date', 'before:today'],
                'address' => ['nullable', 'string', 'max:500'],
            ],
            [
                'name.required' => 'Nama lengkap wajib diisi.',
                'name.min' => 'Nama lengkap minimal 2 karakter.',
                'phone.min' => 'Nomor telepon / WhatsApp minimal 8 digit.',
                'birth_date.before' => 'Tanggal lahir harus sebelum hari ini.',
            ],
        );

        $cleanPhone = filled($validated['phone'] ?? null)
            ? (preg_replace('/[^0-9+]/', '', (string) $validated['phone']) ?: null)
            : null;

        if ($cleanPhone !== null && strlen($cleanPhone) < 8) {
            throw ValidationException::withMessages([
                'phone' => 'Nomor telepon / WhatsApp minimal 8 digit angka.',
            ]);
        }

        $user->update([
            'name' => trim($validated['name']),
            'phone' => $cleanPhone,
            'birth_date' => $validated['birth_date'] ?: null,
            'address' => filled($validated['address'] ?? null) ? trim((string) $validated['address']) : null,
        ]);

        return redirect()->route('profile.edit')->with('status', 'Profil akun Anda berhasil diperbarui.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate(
            [
                'current_password' => ['required', 'string'],
                'password' => ['required', 'confirmed', Password::min(8)],
            ],
            [
                'current_password.required' => 'Kata sandi saat ini wajib diisi.',
                'password.required' => 'Kata sandi baru wajib diisi.',
                'password.confirmed' => 'Konfirmasi kata sandi baru tidak cocok.',
                'password.min' => 'Kata sandi baru minimal 8 karakter.',
            ],
        );

        if (! Hash::check($validated['current_password'], (string) $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => 'Kata sandi saat ini tidak sesuai.',
            ]);
        }

        $user->forceFill([
            'password' => $validated['password'],
            'remember_token' => Str::random(60),
        ])->save();

        if (Schema::hasTable('sessions')) {
            DB::table('sessions')
                ->where('user_id', $user->id)
                ->where('id', '!=', $request->session()->getId())
                ->delete();
        }

        $request->session()->regenerate();

        return redirect()->route('profile.edit')->with('status', 'Kata sandi berhasil diperbarui.');
    }

    public function logout(Request $request): RedirectResponse
    {
        $user = Auth::user();
        if ($user && $user->isSuperadmin()) {
            $user->forceFill(['remember_token' => null])->save();
        }

        $request->session()->forget([
            'admin_login_at',
            'google_oauth_state',
            'google_pending_registration',
            'url.intended',
        ]);

        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        Inertia::clearHistory();

        return redirect()->route('home');
    }
}
