import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AuthLayout from '../../Components/AuthLayout';

export default function ForgotPassword() {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/forgot-password');
    };

    return (
        <>
            <Head title="Lupa Kata Sandi" />

            {flash?.status && (
                    <div
                        role="status"
                        className="mb-5 flex items-start gap-3 rounded-xl border border-[#86EFAC] bg-[#F0FDF4] p-4 text-sm text-[#166534] dark:border-[#166534] dark:bg-[#12261C] dark:text-[#BBF7D0]"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            aria-hidden="true"
                            className="mt-0.5 shrink-0"
                        >
                            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.75" />
                            <path d="M6.8 10.2L9 12.4L13.5 7.8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>{flash.status}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div>
                        <label
                            htmlFor="forgot-email"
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
                                id="forgot-email"
                                type="email"
                                inputMode="email"
                                enterKeyHint="send"
                                autoComplete="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="email@example.com"
                                aria-invalid={Boolean(errors.email)}
                                className={`h-12 w-full scroll-mb-24 rounded-xl border bg-[#F7F9FC] pr-4 pl-11 text-base text-td-canvas placeholder:text-td-slate-mid transition-colors focus:bg-white sm:text-sm dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:bg-td-canvas ${
                                    errors.email
                                        ? 'border-[#DC2626] dark:border-[#F87171]'
                                        : 'border-[#C5D3E6] focus:border-td-blue dark:border-td-steel dark:focus:border-td-blue-bright'
                                }`}
                            />
                        </div>
                        {errors.email && (
                            <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                {errors.email}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright px-5 text-sm font-semibold text-td-canvas transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5B9FD9] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {processing
                            ? 'Mengirim tautan...'
                            : 'Kirim Tautan Reset Kata Sandi'}
                    </button>

                    <p className="pt-1 text-center text-sm text-td-steel dark:text-td-text">
                        Ingat kata sandi Anda?{' '}
                        <Link
                            href="/login"
                            className="font-semibold text-td-canvas underline underline-offset-4 hover:text-td-blue dark:text-td-blue-bright"
                        >
                            Kembali ke Masuk
                        </Link>
                    </p>
                </form>
        </>
    );
}

ForgotPassword.layout = (page) => (
    <AuthLayout
        title="Lupa Kata Sandi?"
        subtitle="Masukkan alamat email yang terdaftar dan kami akan mengirimkan tautan untuk mengatur ulang kata sandi Anda."
        sideHeading="Pulihkan akses akun ThreeDimensions Anda."
        sideCopy="Proses reset kata sandi berlangsung cepat dan aman agar Anda bisa segera kembali mengelola proyek 3D."
        activeTab="forgot"
    >
        {page}
    </AuthLayout>
);
