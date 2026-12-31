import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import AuthLayout from '../../Components/AuthLayout';

export default function ResetPassword({ token = '', email = '' }) {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/reset-password', {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Atur Ulang Kata Sandi" />

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label
                        htmlFor="reset-email"
                        className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                    >
                        Alamat Email
                    </label>
                    <input
                        id="reset-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="email@example.com"
                        className="mt-1.5 h-12 w-full rounded-xl border border-[#C5D3E6] bg-[#F7F9FC] px-4 text-sm text-td-canvas placeholder:text-td-slate-mid transition-colors focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-blue-bright dark:focus:bg-td-recessed"
                    />
                    {errors.email && (
                        <p
                            role="alert"
                            className="mt-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
                        >
                            {errors.email}
                        </p>
                    )}
                </div>

                <div>
                    <div className="flex items-center justify-between">
                        <label
                            htmlFor="reset-password"
                            className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                        >
                            Kata Sandi Baru
                        </label>
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="cursor-pointer text-xs font-semibold text-td-blue hover:underline dark:text-td-blue-bright"
                        >
                            {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                        </button>
                    </div>
                    <input
                        id="reset-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="new-password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="Minimal 8 karakter"
                        className="mt-1.5 h-12 w-full rounded-xl border border-[#C5D3E6] bg-[#F7F9FC] px-4 text-sm text-td-canvas placeholder:text-td-slate-mid transition-colors focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-blue-bright dark:focus:bg-td-recessed"
                    />
                    {errors.password && (
                        <p
                            role="alert"
                            className="mt-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
                        >
                            {errors.password}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="reset-password-confirm"
                        className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                    >
                        Ulangi Kata Sandi Baru
                    </label>
                    <input
                        id="reset-password-confirm"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="new-password"
                        value={data.password_confirmation}
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        placeholder="Ketik ulang kata sandi baru"
                        className="mt-1.5 h-12 w-full rounded-xl border border-[#C5D3E6] bg-[#F7F9FC] px-4 text-sm text-td-canvas placeholder:text-td-slate-mid transition-colors focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-blue-bright dark:focus:bg-td-recessed"
                    />
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright px-5 text-sm font-semibold text-td-canvas shadow-xs transition-all hover:bg-[#5BA3E0] disabled:opacity-60"
                >
                    {processing ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
                </button>

                <p className="pt-2 text-center text-sm text-td-steel dark:text-td-text">
                    <Link
                        href="/login?fresh=1"
                        className="font-semibold text-td-canvas underline underline-offset-4 hover:text-td-blue dark:text-td-blue-bright"
                    >
                        Kembali ke halaman Masuk
                    </Link>
                </p>
            </form>
        </>
    );
}

ResetPassword.layout = (page) => (
    <AuthLayout
        title="Atur Ulang Kata Sandi"
        subtitle="Masukkan kata sandi baru untuk mengamankan kembali akun ThreeDimensions Anda."
        sideHeading="Pulihkan akses akun Anda dengan aman."
        sideCopy="Setelah kata sandi diperbarui, seluruh sesi aktif di perangkat lain otomatis dihentikan."
        activeTab="reset"
    >
        {page}
    </AuthLayout>
);
