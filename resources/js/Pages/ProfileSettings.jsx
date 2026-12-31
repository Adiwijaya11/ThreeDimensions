import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import Footer from '../Components/Footer';
import Navbar from '../Components/Navbar';
import { useLocale } from '../hooks/useLocale';
import { useTheme } from '../hooks/useTheme';

export default function ProfileSettings({ profile = {} }) {
    const { auth, flash } = usePage().props;
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLocale();

    const profileForm = useForm({
        name: profile.name || '',
        phone: profile.phone || '',
        birth_date: profile.birth_date || '',
        address: profile.address || '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitProfile = (e) => {
        e.preventDefault();
        profileForm.patch('/profil', {
            preserveScroll: true,
        });
    };

    const submitPassword = (e) => {
        e.preventDefault();
        passwordForm.put('/profil/password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    return (
        <div className="flex min-h-dvh flex-col bg-white text-td-canvas transition-colors duration-300 dark:bg-td-canvas dark:text-td-ink">
            <Head
                title={
                    lang === 'id' ? 'Pengaturan Profil' : 'Profile Settings'
                }
            />

            <Navbar
                tierFilter="all"
                onSelectTier={() => router.visit('/')}
                user={auth?.user}
                theme={theme}
                onToggleTheme={toggleTheme}
                lang={lang}
                setLang={setLang}
                alwaysSolid
            />

            <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
                <section className="rounded-3xl border border-[#DCE4F0] bg-[#F7FAFE] p-5 sm:p-8 dark:border-td-surface dark:bg-td-recessed">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <span className="inline-flex items-center rounded-full border border-[#DCE4F0] bg-white px-3 py-1 text-[11px] font-bold tracking-wider text-td-blue uppercase dark:border-td-steel/50 dark:bg-td-canvas dark:text-td-blue-bright">
                                {lang === 'id' ? 'Akun Saya' : 'My Account'}
                            </span>
                            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-td-canvas sm:text-3xl dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Pengaturan Profil & Keamanan'
                                    : 'Profile & Security Settings'}
                            </h1>
                            <p className="mt-1 text-xs text-td-steel sm:text-sm dark:text-td-text">
                                {profile.email} &middot;{' '}
                                {lang === 'id' ? 'Bergabung' : 'Joined'}{' '}
                                {profile.created_at || '-'}
                            </p>
                        </div>

                        <Link
                            href="/pesanan"
                            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-[#DCE4F0] bg-white px-4 text-xs font-bold text-td-canvas transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                        >
                            {lang === 'id'
                                ? 'Lihat Aset Saya & Riwayat'
                                : 'View My Assets & Orders'}
                        </Link>
                    </div>
                </section>

                {flash?.status && (
                    <div
                        role="status"
                        className="mt-5 rounded-2xl border border-[#86EFAC] bg-[#F0FDF4] px-4 py-3 text-xs font-semibold text-[#166534] dark:border-[#166534] dark:bg-[#12261C] dark:text-[#BBF7D0]"
                    >
                        {flash.status}
                    </div>
                )}

                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Profile Form */}
                    <form
                        onSubmit={submitProfile}
                        className="space-y-4 rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 lg:col-span-7 dark:border-td-surface dark:bg-td-recessed"
                    >
                        <div>
                            <h2 className="font-display text-base font-bold text-td-canvas dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Informasi Profil'
                                    : 'Profile Information'}
                            </h2>
                            <p className="mt-0.5 text-xs text-td-steel dark:text-td-text-soft">
                                {lang === 'id'
                                    ? 'Perbarui nama, nomor WhatsApp, tanggal lahir, dan alamat Anda.'
                                    : 'Update your display name, WhatsApp number, birth date, and address.'}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label
                                    htmlFor="profile-name"
                                    className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                >
                                    {lang === 'id'
                                        ? 'Nama Lengkap'
                                        : 'Full Name'}
                                </label>
                                <input
                                    id="profile-name"
                                    type="text"
                                    required
                                    value={profileForm.data.name}
                                    onChange={(e) =>
                                        profileForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                                />
                                {profileForm.errors.name && (
                                    <p className="mt-1 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                                        {profileForm.errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-phone"
                                    className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                >
                                    {lang === 'id'
                                        ? 'Nomor WhatsApp / Telepon'
                                        : 'WhatsApp / Phone'}
                                </label>
                                <input
                                    id="profile-phone"
                                    type="tel"
                                    placeholder="08xxxxxxxxxx"
                                    value={profileForm.data.phone}
                                    onChange={(e) =>
                                        profileForm.setData(
                                            'phone',
                                            e.target.value,
                                        )
                                    }
                                    className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                                />
                                {profileForm.errors.phone && (
                                    <p className="mt-1 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                                        {profileForm.errors.phone}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-birth"
                                    className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                >
                                    {lang === 'id'
                                        ? 'Tanggal Lahir'
                                        : 'Date of Birth'}
                                </label>
                                <input
                                    id="profile-birth"
                                    type="date"
                                    value={profileForm.data.birth_date}
                                    onChange={(e) =>
                                        profileForm.setData(
                                            'birth_date',
                                            e.target.value,
                                        )
                                    }
                                    className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                                />
                                {profileForm.errors.birth_date && (
                                    <p className="mt-1 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                                        {profileForm.errors.birth_date}
                                    </p>
                                )}
                            </div>

                            <div className="sm:col-span-2">
                                <label
                                    htmlFor="profile-address"
                                    className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                >
                                    {lang === 'id'
                                        ? 'Alamat (Opsional)'
                                        : 'Address (Optional)'}
                                </label>
                                <textarea
                                    id="profile-address"
                                    rows={3}
                                    value={profileForm.data.address}
                                    onChange={(e) =>
                                        profileForm.setData(
                                            'address',
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] p-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                                />
                                {profileForm.errors.address && (
                                    <p className="mt-1 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                                        {profileForm.errors.address}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="pt-1">
                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright px-5 text-xs font-bold text-td-canvas transition-colors hover:bg-[#5BA3E0] disabled:opacity-60"
                            >
                                {profileForm.processing
                                    ? lang === 'id'
                                        ? 'Menyimpan...'
                                        : 'Saving...'
                                    : lang === 'id'
                                      ? 'Simpan Profil'
                                      : 'Save Profile'}
                            </button>
                        </div>
                    </form>

                    {/* Password Form */}
                    <form
                        onSubmit={submitPassword}
                        className="space-y-4 rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 lg:col-span-5 dark:border-td-surface dark:bg-td-recessed"
                    >
                        <div>
                            <h2 className="font-display text-base font-bold text-td-canvas dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Ubah Kata Sandi'
                                    : 'Change Password'}
                            </h2>
                            <p className="mt-0.5 text-xs text-td-steel dark:text-td-text-soft">
                                {lang === 'id'
                                    ? 'Gunakan minimal 8 karakter. Perangkat lain akan otomatis keluar demi keamanan.'
                                    : 'Use at least 8 characters. Other sessions are automatically signed out.'}
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="pw-current"
                                className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                            >
                                {lang === 'id'
                                    ? 'Kata Sandi Saat Ini'
                                    : 'Current Password'}
                            </label>
                            <input
                                id="pw-current"
                                type="password"
                                required
                                autoComplete="current-password"
                                value={passwordForm.data.current_password}
                                onChange={(e) =>
                                    passwordForm.setData(
                                        'current_password',
                                        e.target.value,
                                    )
                                }
                                className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                            />
                            {passwordForm.errors.current_password && (
                                <p className="mt-1 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                                    {passwordForm.errors.current_password}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="pw-new"
                                className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                            >
                                {lang === 'id'
                                    ? 'Kata Sandi Baru'
                                    : 'New Password'}
                            </label>
                            <input
                                id="pw-new"
                                type="password"
                                required
                                autoComplete="new-password"
                                value={passwordForm.data.password}
                                onChange={(e) =>
                                    passwordForm.setData(
                                        'password',
                                        e.target.value,
                                    )
                                }
                                className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                            />
                            {passwordForm.errors.password && (
                                <p className="mt-1 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                                    {passwordForm.errors.password}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="pw-confirm"
                                className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                            >
                                {lang === 'id'
                                    ? 'Konfirmasi Kata Sandi Baru'
                                    : 'Confirm New Password'}
                            </label>
                            <input
                                id="pw-confirm"
                                type="password"
                                required
                                autoComplete="new-password"
                                value={passwordForm.data.password_confirmation}
                                onChange={(e) =>
                                    passwordForm.setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                                className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7FAFE] px-3 text-xs font-medium text-td-canvas focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                            />
                        </div>

                        <div className="pt-1">
                            <button
                                type="submit"
                                disabled={passwordForm.processing}
                                className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-[#DCE4F0] bg-td-canvas px-5 text-xs font-bold text-white transition-colors hover:opacity-90 disabled:opacity-60 dark:border-td-steel/60 dark:bg-td-ink dark:text-td-canvas"
                            >
                                {passwordForm.processing
                                    ? lang === 'id'
                                        ? 'Memperbarui...'
                                        : 'Updating...'
                                    : lang === 'id'
                                      ? 'Perbarui Kata Sandi'
                                      : 'Update Password'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>

            <Footer lang={lang} user={auth?.user} />
        </div>
    );
}
