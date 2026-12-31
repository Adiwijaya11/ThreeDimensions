import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import AuthLayout from '../../Components/AuthLayout';

const MONTHS_ID = [
    { value: '01', label: 'Januari' },
    { value: '02', label: 'Februari' },
    { value: '03', label: 'Maret' },
    { value: '04', label: 'April' },
    { value: '05', label: 'Mei' },
    { value: '06', label: 'Juni' },
    { value: '07', label: 'Juli' },
    { value: '08', label: 'Agustus' },
    { value: '09', label: 'September' },
    { value: '10', label: 'Oktober' },
    { value: '11', label: 'November' },
    { value: '12', label: 'Desember' },
];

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

function getPasswordStrength(password) {
    if (!password) {
        return null;
    }
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) {
        return { label: 'Lemah (minimal 8 karakter)', bars: 1, color: 'bg-[#DC2626]' };
    }
    if (score === 2) {
        return { label: 'Cukup kuat', bars: 2, color: 'bg-[#D97706]' };
    }
    return { label: 'Kuat', bars: 3, color: 'bg-td-blue-bright' };
}

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [birthDay, setBirthDay] = useState('');
    const [birthMonth, setBirthMonth] = useState('');
    const [birthYear, setBirthYear] = useState('');
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        birth_date: '',
        phone: '',
        address: '',
        password: '',
        password_confirmation: '',
    });

    const strength = getPasswordStrength(data.password);
    const currentYear = new Date().getFullYear();
    const years = useMemo(
        () =>
            Array.from({ length: 90 }, (_, i) => String(currentYear - 10 - i)),
        [currentYear],
    );
    const daysInMonth = useMemo(() => {
        const y = Number(birthYear) || 2000;
        const m = Number(birthMonth) || 1;
        return new Date(y, m, 0).getDate();
    }, [birthYear, birthMonth]);
    const days = useMemo(
        () =>
            Array.from({ length: daysInMonth }, (_, i) =>
                String(i + 1).padStart(2, '0'),
            ),
        [daysInMonth],
    );

    useEffect(() => {
        if (birthDay && Number(birthDay) > daysInMonth) {
            setBirthDay(String(daysInMonth).padStart(2, '0'));
        }
    }, [birthDay, daysInMonth]);

    useEffect(() => {
        if (birthYear && birthMonth && birthDay) {
            setData('birth_date', `${birthYear}-${birthMonth}-${birthDay}`);
        } else {
            setData('birth_date', '');
        }
    }, [birthYear, birthMonth, birthDay]);

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/register', {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Daftar Akun" />

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div>
                        <label
                            htmlFor="register-name"
                            className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                        >
                            Nama Lengkap
                        </label>
                        <div className="relative mt-1.5">
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-td-slate-mid dark:text-td-text-soft"
                            >
                                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                    <circle cx="10" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.6" />
                                    <path d="M4 16.5c.8-3 3-4.5 6-4.5s5.2 1.5 6 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                                </svg>
                            </span>
                            <input
                                id="register-name"
                                type="text"
                                enterKeyHint="next"
                                autoComplete="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Nama Anda"
                                aria-invalid={Boolean(errors.name)}
                                className={`h-12 w-full scroll-mb-24 rounded-xl border bg-[#F7F9FC] pr-4 pl-11 text-base text-td-canvas placeholder:text-td-slate-mid transition-colors focus:bg-white sm:text-sm dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:bg-td-recessed ${
                                    errors.name
                                        ? 'border-[#DC2626] dark:border-[#F87171]'
                                        : 'border-[#C5D3E6] focus:border-td-blue dark:border-td-steel dark:focus:border-td-blue-bright'
                                }`}
                            />
                        </div>
                        {errors.name && (
                            <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="register-email"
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
                                id="register-email"
                                type="email"
                                inputMode="email"
                                enterKeyHint="next"
                                autoComplete="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="email@example.com"
                                aria-invalid={Boolean(errors.email)}
                                className={`h-12 w-full scroll-mb-24 rounded-xl border bg-[#F7F9FC] pr-4 pl-11 text-base text-td-canvas placeholder:text-td-slate-mid transition-colors focus:bg-white sm:text-sm dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:bg-td-recessed ${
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

                    {/* Responsive 3-Column Date of Birth Dropdowns (zero mobile overflow/zoom) */}
                    <div>
                        <label
                            htmlFor="register-birth-day"
                            className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                        >
                            Tanggal Lahir
                        </label>
                        <div className="mt-1.5 grid grid-cols-12 gap-2">
                            <div className="relative col-span-4 sm:col-span-3">
                                <select
                                    id="register-birth-day"
                                    aria-label="Tanggal lahir"
                                    value={birthDay}
                                    onChange={(e) => setBirthDay(e.target.value)}
                                    className={`h-12 w-full cursor-pointer appearance-none rounded-xl border bg-[#F7F9FC] pr-7 pl-3 text-base font-medium text-td-canvas transition-colors focus:bg-white focus:outline-none sm:text-sm dark:bg-td-surface dark:text-td-ink dark:focus:bg-td-recessed ${
                                        errors.birth_date
                                            ? 'border-[#DC2626] dark:border-[#F87171]'
                                            : 'border-[#C5D3E6] focus:border-td-blue dark:border-td-steel dark:focus:border-td-blue-bright'
                                    }`}
                                >
                                    <option value="">Tgl</option>
                                    {days.map((d) => (
                                        <option key={d} value={d}>
                                            {d}
                                        </option>
                                    ))}
                                </select>
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-td-steel dark:text-td-text-soft"
                                >
                                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                        <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </span>
                            </div>

                            <div className="relative col-span-8 sm:col-span-5">
                                <select
                                    id="register-birth-month"
                                    aria-label="Bulan lahir"
                                    value={birthMonth}
                                    onChange={(e) =>
                                        setBirthMonth(e.target.value)
                                    }
                                    className={`h-12 w-full cursor-pointer appearance-none rounded-xl border bg-[#F7F9FC] pr-7 pl-3 text-base font-medium text-td-canvas transition-colors focus:bg-white focus:outline-none sm:text-sm dark:bg-td-surface dark:text-td-ink dark:focus:bg-td-recessed ${
                                        errors.birth_date
                                            ? 'border-[#DC2626] dark:border-[#F87171]'
                                            : 'border-[#C5D3E6] focus:border-td-blue dark:border-td-steel dark:focus:border-td-blue-bright'
                                    }`}
                                >
                                    <option value="">Bulan</option>
                                    {MONTHS_ID.map((m) => (
                                        <option key={m.value} value={m.value}>
                                            {m.label}
                                        </option>
                                    ))}
                                </select>
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-td-steel dark:text-td-text-soft"
                                >
                                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                        <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </span>
                            </div>

                            <div className="relative col-span-12 sm:col-span-4">
                                <select
                                    id="register-birth-year"
                                    aria-label="Tahun lahir"
                                    value={birthYear}
                                    onChange={(e) =>
                                        setBirthYear(e.target.value)
                                    }
                                    className={`h-12 w-full cursor-pointer appearance-none rounded-xl border bg-[#F7F9FC] pr-7 pl-3 text-base font-medium text-td-canvas transition-colors focus:bg-white focus:outline-none sm:text-sm dark:bg-td-surface dark:text-td-ink dark:focus:bg-td-recessed ${
                                        errors.birth_date
                                            ? 'border-[#DC2626] dark:border-[#F87171]'
                                            : 'border-[#C5D3E6] focus:border-td-blue dark:border-td-steel dark:focus:border-td-blue-bright'
                                    }`}
                                >
                                    <option value="">Tahun</option>
                                    {years.map((y) => (
                                        <option key={y} value={y}>
                                            {y}
                                        </option>
                                    ))}
                                </select>
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-td-steel dark:text-td-text-soft"
                                >
                                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                        <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </span>
                            </div>
                        </div>
                        {errors.birth_date && (
                            <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                {errors.birth_date}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="register-phone"
                            className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                        >
                            No. Telepon
                        </label>
                        <div className="relative mt-1.5">
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-td-slate-mid dark:text-td-text-soft"
                            >
                                <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
                                    <path
                                        d="M4.5 3.5h3l1.5 3.5-1.8 1.5a11 11 0 0 0 4.3 4.3L13 11l3.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5A12.5 12.5 0 0 1 3 5a1.5 1.5 0 0 1 1.5-1.5Z"
                                        stroke="currentColor"
                                        strokeWidth="1.6"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </span>
                            <input
                                id="register-phone"
                                type="tel"
                                inputMode="tel"
                                enterKeyHint="next"
                                autoComplete="tel"
                                value={data.phone}
                                onChange={(e) =>
                                    setData('phone', e.target.value)
                                }
                                placeholder="08123456789"
                                aria-invalid={Boolean(errors.phone)}
                                className={`h-12 w-full scroll-mb-24 rounded-xl border bg-[#F7F9FC] pr-3.5 pl-10 text-base text-td-canvas placeholder:text-td-slate-mid transition-colors focus:bg-white sm:text-sm dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:bg-td-recessed ${
                                    errors.phone
                                        ? 'border-[#DC2626] dark:border-[#F87171]'
                                        : 'border-[#C5D3E6] focus:border-td-blue dark:border-td-steel dark:focus:border-td-blue-bright'
                                }`}
                            />
                        </div>
                        {errors.phone && (
                            <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                {errors.phone}
                            </p>
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between gap-2">
                            <label
                                htmlFor="register-address"
                                className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                            >
                                Alamat
                            </label>
                            <span className="text-xs font-medium text-td-steel dark:text-td-text-soft">
                                Opsional
                            </span>
                        </div>
                        <textarea
                            id="register-address"
                            rows={2}
                            autoComplete="street-address"
                            value={data.address}
                            onChange={(e) => setData('address', e.target.value)}
                            placeholder="Nama jalan, kota, atau kode pos (boleh dikosongkan)"
                            aria-invalid={Boolean(errors.address)}
                            className={`mt-1.5 w-full scroll-mb-24 rounded-xl border bg-[#F7F9FC] p-3.5 text-base text-td-canvas placeholder:text-td-slate-mid transition-colors focus:bg-white sm:text-sm dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:bg-td-recessed ${
                                errors.address
                                    ? 'border-[#DC2626] dark:border-[#F87171]'
                                    : 'border-[#C5D3E6] focus:border-td-blue dark:border-td-steel dark:focus:border-td-blue-bright'
                            }`}
                        />
                        {errors.address && (
                            <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                {errors.address}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="register-password"
                            className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                        >
                            Kata Sandi
                        </label>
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
                                id="register-password"
                                type={showPassword ? 'text' : 'password'}
                                enterKeyHint="next"
                                autoComplete="new-password"
                                value={data.password}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                placeholder="Minimal 8 karakter"
                                aria-invalid={Boolean(errors.password)}
                                className={`h-12 w-full scroll-mb-24 rounded-xl border bg-[#F7F9FC] pr-22 pl-11 text-base text-td-canvas placeholder:text-td-slate-mid transition-colors focus:bg-white sm:text-sm dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:bg-td-recessed ${
                                    errors.password
                                        ? 'border-[#DC2626] dark:border-[#F87171]'
                                        : 'border-[#C5D3E6] focus:border-td-blue dark:border-td-steel dark:focus:border-td-blue-bright'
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

                        {strength && (
                            <div className="mt-2">
                                <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                                    {[1, 2, 3].map((step) => (
                                        <span
                                            key={step}
                                            className={`h-1.5 rounded-full transition-colors ${
                                                step <= strength.bars
                                                    ? strength.color
                                                    : 'bg-[#DCE4F0] dark:bg-td-surface'
                                            }`}
                                        />
                                    ))}
                                </div>
                                <p className="mt-1 text-xs text-td-steel dark:text-td-text">
                                    Kekuatan kata sandi: {strength.label}
                                </p>
                            </div>
                        )}

                        {errors.password && (
                            <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                {errors.password}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="register-password-confirm"
                            className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                        >
                            Konfirmasi Kata Sandi
                        </label>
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
                                id="register-password-confirm"
                                type={showPassword ? 'text' : 'password'}
                                enterKeyHint="done"
                                autoComplete="new-password"
                                value={data.password_confirmation}
                                onChange={(e) =>
                                    setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                                placeholder="Ulangi kata sandi"
                                className="h-12 w-full scroll-mb-24 rounded-xl border border-[#C5D3E6] bg-[#F7F9FC] pr-4 pl-11 text-base text-td-canvas placeholder:text-td-slate-mid transition-colors focus:border-td-blue focus:bg-white sm:text-sm dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-blue-bright dark:focus:bg-td-recessed"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="group mt-2 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-td-blue-bright px-5 text-sm font-semibold text-td-canvas shadow-[0_6px_20px_-6px_rgba(69,141,204,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5BA3E0] hover:shadow-[0_10px_26px_-6px_rgba(69,141,204,0.85)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <span>
                            {processing ? 'Mendaftarkan...' : 'Buat Akun Gratis'}
                        </span>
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

                {/* Google Signup Button at the bottom */}
                <a
                    href="/auth/google"
                    className="group flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#C5D3E6] bg-white px-4 text-sm font-semibold text-td-canvas shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-td-blue hover:bg-[#F0F6FC] hover:shadow-md active:translate-y-0 active:scale-[0.98] dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:bg-[#313949]"
                >
                    <span className="transition-transform duration-200 group-hover:scale-110">
                        <GoogleMark />
                    </span>
                    <span>Daftar dengan Google</span>
                </a>

                <p className="pt-5 text-center text-sm text-td-steel dark:text-td-text">
                    Sudah punya akun?{' '}
                    <Link
                        href="/login"
                        className="font-semibold text-td-canvas underline underline-offset-4 hover:text-td-blue dark:text-td-blue-bright"
                    >
                        Masuk
                    </Link>
                </p>
        </>
    );
}

Register.layout = (page) => (
    <AuthLayout
        title="Buat Akun Gratis"
        subtitle="Lengkapi data diri Anda untuk mulai menyimpan favorit dan mengunduh aset 3D."
        sideHeading="Mulai bangun pustaka aset 3D Anda hari ini."
        sideCopy="Akun gratis memberi Anda akses cepat ke model siap pakai untuk visualisasi arsitektur, produk, dan web interaktif."
        activeTab="register"
    >
        {page}
    </AuthLayout>
);
