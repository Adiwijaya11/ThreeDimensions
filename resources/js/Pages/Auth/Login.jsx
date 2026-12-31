import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AuthLayout from '../../Components/AuthLayout';

function GoogleMark() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
            />
            <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3a7.17 7.17 0 0 1-10.67-3.76H1.4v3.09A12 12 0 0 0 12 24Z"
            />
            <path
                fill="#FBBC05"
                d="M5.39 14.34a7.2 7.2 0 0 1 0-4.68V6.57H1.4a12 12 0 0 0 0 10.86l3.99-3.09Z"
            />
            <path
                fill="#EA4335"
                d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.4 6.57l3.99 3.09A7.16 7.16 0 0 1 12 4.75Z"
            />
        </svg>
    );
}

export default function Login() {
    const { flash } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);
    const [capsLockOn, setCapsLockOn] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const hasAuthFailure = Boolean(errors.email || errors.password);

    const handleKeyState = (event) => {
        if (typeof event.getModifierState === 'function') {
            setCapsLockOn(event.getModifierState('CapsLock'));
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/login', {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Masuk" />

            {flash?.googleNotice && (
                    <div
                        role="status"
                        className="mb-5 flex items-start gap-3 rounded-xl border border-td-blue/40 bg-[#EEF5FC] p-3.5 text-xs leading-relaxed text-td-canvas dark:border-td-blue-bright/40 dark:bg-td-surface dark:text-td-ink"
                    >
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 20 20"
                            fill="none"
                            aria-hidden="true"
                            className="mt-0.5 shrink-0 text-td-blue dark:text-td-blue-bright"
                        >
                            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.75" />
                            <path d="M10 9V14M10 6.5H10.01" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                        </svg>
                        <span>{flash.googleNotice}</span>
                    </div>
                )}

                {hasAuthFailure && (
                    <div
                        key={`${errors.email ?? ''}-${errors.password ?? ''}`}
                        role="alert"
                        className="animate-alert-shake mb-5 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 dark:border-[#991B1B] dark:bg-[#2A171B]"
                    >
                        <div className="flex items-start gap-3">
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 20 20"
                                fill="none"
                                aria-hidden="true"
                                className="mt-0.5 shrink-0 text-[#B91C1C] dark:text-[#FCA5A5]"
                            >
                                <path
                                    d="M10 2.5L18 16.5H2L10 2.5Z"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M10 8V11.5M10 14H10.01"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    strokeLinecap="round"
                                />
                            </svg>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-[#991B1B] dark:text-[#FECACA]">
                                    Kata sandi atau email belum sesuai
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-[#7F1D1D] dark:text-[#FCA5A5]">
                                    {errors.password || errors.email}
                                </p>
                                <div className="mt-2.5">
                                    <Link
                                        href="/forgot-password"
                                        className="inline-flex items-center text-xs font-semibold text-[#991B1B] underline underline-offset-4 hover:text-[#7F1D1D] dark:text-[#FECACA] dark:hover:text-white"
                                    >
                                        Lupa kata sandi? Reset sekarang
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div>
                        <label
                            htmlFor="login-email"
                            className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                        >
                            Alamat Email
                        </label>
                        <div className="relative mt-1.5">
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-td-slate-mid dark:text-td-text-soft"
                            >
                                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                    <rect x="2.5" y="4.5" width="15" height="11" rx="2" stroke="currentColor" strokeWidth="1.6" />
                                    <path d="M3.5 6L10 10.5L16.5 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                                </svg>
                            </span>
                            <input
                                id="login-email"
                                type="email"
                                inputMode="email"
                                enterKeyHint="next"
                                autoComplete="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="email@example.com"
                                aria-invalid={Boolean(errors.email)}
                                className={`h-12 w-full scroll-mb-24 rounded-xl border bg-[#F7F9FC] pr-4 pl-11 text-base text-td-canvas placeholder:text-td-slate-mid transition-all duration-200 focus:bg-white focus:ring-4 focus:ring-td-blue-bright/15 sm:text-sm dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:bg-td-recessed ${
                                    errors.email
                                        ? 'border-[#DC2626] dark:border-[#F87171]'
                                        : 'border-[#C5D3E6] hover:border-td-blue/60 focus:border-td-blue dark:border-td-steel dark:hover:border-td-blue-bright/60 dark:focus:border-td-blue-bright'
                                }`}
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between gap-2">
                            <label
                                htmlFor="login-password"
                                className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                            >
                                Kata Sandi
                            </label>
                            <Link
                                href="/forgot-password"
                                className="inline-flex min-h-8 items-center text-xs font-semibold text-td-canvas underline-offset-4 hover:text-td-blue hover:underline dark:text-td-blue-bright"
                            >
                                Lupa kata sandi?
                            </Link>
                        </div>

                        <div className="relative mt-1.5">
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-td-slate-mid dark:text-td-text-soft"
                            >
                                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                    <rect x="4" y="9" width="12" height="8" rx="2" stroke="currentColor" strokeWidth="1.6" />
                                    <path d="M6.5 9V6.5a3.5 3.5 0 0 1 7 0V9" stroke="currentColor" strokeWidth="1.6" />
                                </svg>
                            </span>
                            <input
                                id="login-password"
                                type={showPassword ? 'text' : 'password'}
                                enterKeyHint="done"
                                autoComplete="current-password"
                                value={data.password}
                                onKeyUp={handleKeyState}
                                onKeyDown={handleKeyState}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                placeholder="Masukkan kata sandi"
                                aria-invalid={Boolean(errors.password)}
                                className={`h-12 w-full scroll-mb-24 rounded-xl border bg-[#F7F9FC] pr-24 pl-11 text-base text-td-canvas placeholder:text-td-slate-mid transition-all duration-200 focus:bg-white focus:ring-4 focus:ring-td-blue-bright/15 sm:text-sm dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:bg-td-recessed ${
                                    errors.password
                                        ? 'border-[#DC2626] dark:border-[#F87171]'
                                        : 'border-[#C5D3E6] hover:border-td-blue/60 focus:border-td-blue dark:border-td-steel dark:hover:border-td-blue-bright/60 dark:focus:border-td-blue-bright'
                                }`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute top-1.5 right-1.5 inline-flex h-9 cursor-pointer items-center rounded-lg px-3 text-xs font-semibold text-td-steel transition-colors duration-150 hover:bg-[#E6EEF8] hover:text-td-canvas active:scale-95 dark:text-td-text dark:hover:bg-td-recessed dark:hover:text-td-ink"
                            >
                                {showPassword ? 'Sembunyi' : 'Lihat'}
                            </button>
                        </div>

                        {capsLockOn && (
                            <p
                                role="status"
                                className="mt-1.5 text-xs font-medium text-[#B45309] dark:text-[#FCD34D]"
                            >
                                Pengingat: tombol Caps Lock sedang aktif.
                            </p>
                        )}
                    </div>

                    <div className="flex items-center justify-between pt-0.5">
                        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-td-steel dark:text-td-text">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) =>
                                    setData('remember', e.target.checked)
                                }
                                className="h-4 w-4 rounded border-[#C5D3E6] accent-td-blue dark:border-td-steel"
                            />
                            <span>Ingat saya</span>
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="group flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-td-blue-bright px-5 text-sm font-semibold text-td-canvas shadow-[0_6px_20px_-6px_rgba(69,141,204,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5BA3E0] hover:shadow-[0_10px_26px_-6px_rgba(69,141,204,0.85)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <span>{processing ? 'Memeriksa akun...' : 'Masuk'}</span>
                        {!processing && (
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                                fill="none"
                                aria-hidden="true"
                                className="transition-transform duration-200 group-hover:translate-x-1"
                            >
                                <path
                                    d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        )}
                    </button>
                </form>

                {/* Divider */}
                <div className="my-5 flex items-center gap-3">
                    <span className="h-px flex-1 bg-[#DCE4F0] dark:bg-td-surface" />
                    <span className="text-xs font-medium text-td-steel dark:text-td-text-soft">
                        atau
                    </span>
                    <span className="h-px flex-1 bg-[#DCE4F0] dark:bg-td-surface" />
                </div>

                {/* Google Login Button placed cleanly at the bottom */}
                <a
                    href="/auth/google"
                    className="group flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#C5D3E6] bg-white px-4 text-sm font-semibold text-td-canvas shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-td-blue hover:bg-[#F0F6FC] hover:shadow-md active:translate-y-0 active:scale-[0.98] dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:bg-[#313949]"
                >
                    <span className="transition-transform duration-200 group-hover:scale-110">
                        <GoogleMark />
                    </span>
                    <span>Lanjutkan dengan Google</span>
                </a>

                <p className="pt-5 text-center text-sm text-td-steel dark:text-td-text">
                    Belum punya akun?{' '}
                    <Link
                        href="/register"
                        className="font-semibold text-td-canvas underline underline-offset-4 hover:text-td-blue dark:text-td-blue-bright"
                    >
                        Buat Akun Gratis
                    </Link>
                </p>
        </>
    );
}

Login.layout = (page) => (
    <AuthLayout
        title="Masuk ke Akun Anda"
        subtitle="Akses koleksi model 3D yang tersimpan dan lanjutkan proyek Anda."
        sideHeading="Satu ruang untuk seluruh aset 3D proyek Anda."
        sideCopy="Simpan format Blender, FBX, OBJ, hingga Cinema 4D dalam satu pustaka yang rapi dan siap diunduh kapan saja."
        activeTab="login"
    >
        {page}
    </AuthLayout>
);
