import { Head, router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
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

function GoogleSmallIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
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

function getDaysInMonth(year, month) {
    if (!year || !month) {
        return 31;
    }
    return new Date(Number(year), Number(month), 0).getDate();
}

export default function CompleteProfile({ profile }) {
    const initialParts = String(profile?.birth_date || '').split('-');
    const [birthYear, setBirthYear] = useState(
        initialParts.length === 3 ? initialParts[0] : '',
    );
    const [birthMonth, setBirthMonth] = useState(
        initialParts.length === 3 ? initialParts[1] : '',
    );
    const [birthDay, setBirthDay] = useState(
        initialParts.length === 3 ? initialParts[2] : '',
    );

    const { data, setData, post, processing, errors } = useForm({
        phone: profile?.phone ?? '',
        birth_date: profile?.birth_date ?? '',
        address: '',
    });

    const currentYear = new Date().getFullYear();
    const years = Array.from(
        { length: currentYear - 1940 },
        (_, idx) => String(currentYear - 1 - idx),
    );
    const maxDays = getDaysInMonth(birthYear, birthMonth);
    const days = Array.from({ length: maxDays }, (_, idx) =>
        String(idx + 1).padStart(2, '0'),
    );

    useEffect(() => {
        if (birthDay && Number(birthDay) > maxDays) {
            setBirthDay(String(maxDays).padStart(2, '0'));
        }
    }, [birthDay, maxDays]);

    useEffect(() => {
        if (birthYear && birthMonth && birthDay) {
            setData('birth_date', `${birthYear}-${birthMonth}-${birthDay}`);
        } else {
            setData('birth_date', '');
        }
    }, [birthYear, birthMonth, birthDay]);

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/lengkapi-profil', {
            preserveScroll: true,
        });
    };

    const initial = (profile?.name || 'U').trim().slice(0, 1).toUpperCase();

    return (
        <>
            <Head title="Lengkapi Profil" />

            {/* Clean Connected Account Summary (no green badge) */}
            <div className="mb-5 flex items-center gap-3.5 rounded-2xl border border-[#DCE4F0] bg-[#F7F9FC] p-3.5 dark:border-td-steel/60 dark:bg-td-surface/80">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-td-canvas text-sm font-bold text-white dark:bg-td-ink dark:text-td-canvas">
                    {initial}
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-td-canvas dark:text-td-ink">
                        {profile?.name}
                    </p>
                    <p className="truncate text-xs text-td-steel dark:text-td-text-soft">
                        {profile?.email}
                    </p>
                </div>
                <span
                    title="Akun Google"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DCE4F0] bg-white shadow-2xs dark:border-td-steel/50 dark:bg-td-canvas"
                >
                    <GoogleSmallIcon />
                </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Phone / WhatsApp */}
                <div>
                    <label
                        htmlFor="cp-phone"
                        className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                    >
                        Nomor Telepon / WhatsApp{' '}
                        <span className="text-[#DC2626] dark:text-[#FCA5A5]">
                            *
                        </span>
                    </label>
                    <div className="relative mt-1.5">
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-td-slate-mid dark:text-td-text-soft"
                        >
                            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                <path
                                    d="M4.5 3.5h3l1.5 3.5-2 1.5a10 10 0 0 0 4.5 4.5l1.5-2 3.5 1.5v3a1.5 1.5 0 0 1-1.6 1.5C8.5 16.5 3.5 11.5 3 5.1A1.5 1.5 0 0 1 4.5 3.5Z"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </span>
                        <input
                            id="cp-phone"
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel"
                            required
                            value={data.phone}
                            onChange={(e) =>
                                setData(
                                    'phone',
                                    e.target.value
                                        .replace(/[^\d+]/g, '')
                                        .slice(0, 16),
                                )
                            }
                            placeholder="081234567890"
                            aria-invalid={Boolean(errors.phone)}
                            className={`h-12 w-full rounded-xl border bg-[#F7F9FC] pr-4 pl-11 text-base text-td-canvas placeholder:text-td-slate-mid transition-colors focus:bg-white sm:text-sm dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:bg-td-recessed ${
                                errors.phone
                                    ? 'border-[#DC2626] dark:border-[#F87171]'
                                    : 'border-[#C5D3E6] focus:border-td-blue dark:border-td-steel dark:focus:border-td-blue-bright'
                            }`}
                        />
                    </div>
                    {errors.phone && (
                        <p
                            role="alert"
                            className="mt-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
                        >
                            {errors.phone}
                        </p>
                    )}
                </div>

                {/* 3-Column Clean Date of Birth Dropdowns */}
                <div>
                    <label
                        htmlFor="cp-birth-day"
                        className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                    >
                        Tanggal Lahir{' '}
                        <span className="text-[#DC2626] dark:text-[#FCA5A5]">
                            *
                        </span>
                    </label>
                    <div className="mt-1.5 grid grid-cols-12 gap-2.5">
                        {/* Day */}
                        <div className="relative col-span-4 sm:col-span-3">
                            <select
                                id="cp-birth-day"
                                aria-label="Tanggal lahir"
                                required
                                value={birthDay}
                                onChange={(e) => setBirthDay(e.target.value)}
                                className={`h-12 w-full cursor-pointer appearance-none rounded-xl border bg-[#F7F9FC] pr-8 pl-3 text-base font-medium text-td-canvas transition-colors focus:bg-white focus:outline-none sm:text-sm dark:bg-td-surface dark:text-td-ink dark:focus:bg-td-recessed ${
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
                                className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-td-steel dark:text-td-text-soft"
                            >
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                    <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </span>
                        </div>

                        {/* Month */}
                        <div className="relative col-span-8 sm:col-span-5">
                            <select
                                id="cp-birth-month"
                                aria-label="Bulan lahir"
                                required
                                value={birthMonth}
                                onChange={(e) => setBirthMonth(e.target.value)}
                                className={`h-12 w-full cursor-pointer appearance-none rounded-xl border bg-[#F7F9FC] pr-8 pl-3 text-base font-medium text-td-canvas transition-colors focus:bg-white focus:outline-none sm:text-sm dark:bg-td-surface dark:text-td-ink dark:focus:bg-td-recessed ${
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
                                className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-td-steel dark:text-td-text-soft"
                            >
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                    <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </span>
                        </div>

                        {/* Year */}
                        <div className="relative col-span-12 sm:col-span-4">
                            <select
                                id="cp-birth-year"
                                aria-label="Tahun lahir"
                                required
                                value={birthYear}
                                onChange={(e) => setBirthYear(e.target.value)}
                                className={`h-12 w-full cursor-pointer appearance-none rounded-xl border bg-[#F7F9FC] pr-8 pl-3 text-base font-medium text-td-canvas transition-colors focus:bg-white focus:outline-none sm:text-sm dark:bg-td-surface dark:text-td-ink dark:focus:bg-td-recessed ${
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
                                className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-td-steel dark:text-td-text-soft"
                            >
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                    <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </span>
                        </div>
                    </div>
                    {errors.birth_date && (
                        <p
                            role="alert"
                            className="mt-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
                        >
                            {errors.birth_date}
                        </p>
                    )}
                </div>

                {/* Optional Address */}
                <div>
                    <label
                        htmlFor="cp-address"
                        className="block text-sm font-semibold text-td-canvas dark:text-td-ink"
                    >
                        Alamat{' '}
                        <span className="font-normal text-td-steel dark:text-td-text-soft">
                            (Opsional)
                        </span>
                    </label>
                    <div className="relative mt-1.5">
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-3.5 left-3.5 text-td-slate-mid dark:text-td-text-soft"
                        >
                            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                <path
                                    d="M10 17.5s5.5-4.8 5.5-9a5.5 5.5 0 1 0-11 0c0 4.2 5.5 9 5.5 9Z"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                />
                                <circle cx="10" cy="8.5" r="2" stroke="currentColor" strokeWidth="1.6" />
                            </svg>
                        </span>
                        <input
                            id="cp-address"
                            type="text"
                            autoComplete="street-address"
                            value={data.address}
                            onChange={(e) => setData('address', e.target.value)}
                            placeholder="Kota, provinsi, atau alamat lengkap"
                            className="h-12 w-full rounded-xl border border-[#C5D3E6] bg-[#F7F9FC] pr-4 pl-11 text-base text-td-canvas placeholder:text-td-slate-mid transition-colors focus:border-td-blue focus:bg-white sm:text-sm dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-blue-bright dark:focus:bg-td-recessed"
                        />
                    </div>
                    {errors.address && (
                        <p
                            role="alert"
                            className="mt-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
                        >
                            {errors.address}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="group mt-2 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-td-blue-bright px-5 text-sm font-semibold text-td-canvas shadow-[0_6px_20px_-6px_rgba(69,141,204,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5BA3E0] hover:shadow-[0_10px_26px_-6px_rgba(69,141,204,0.85)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <span>
                        {processing ? 'Menyimpan...' : 'Simpan & Lanjutkan'}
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

                <button
                    type="button"
                    onClick={() => router.post('/lengkapi-profil/batal')}
                    className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-4 text-xs font-semibold text-td-steel transition-colors hover:border-[#FCA5A5] hover:bg-[#FEF2F2] hover:text-[#B91C1C] dark:border-td-steel/60 dark:bg-td-surface dark:text-td-text-soft dark:hover:border-[#991B1B] dark:hover:bg-[#2A171B] dark:hover:text-[#FCA5A5]"
                >
                    Batal Daftar &amp; Kembali ke Beranda
                </button>
            </form>
        </>
    );
}

CompleteProfile.layout = (page) => (
    <AuthLayout
        title="Lengkapi Profil Anda"
        subtitle="Tambahkan nomor WhatsApp dan tanggal lahir untuk keamanan transaksi serta pemulihan akun."
        sideHeading="Satu langkah lagi sebelum mulai."
        sideCopy="Karena Anda mendaftar menggunakan Google, lengkapi nomor telepon dan tanggal lahir agar notifikasi transaksi dan akun Anda lebih aman."
        activeTab="complete-profile"
    >
        {page}
    </AuthLayout>
);
