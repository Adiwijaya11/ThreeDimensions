import { router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

function StatusRow({ label, value, ok = null }) {
    return (
        <div className="flex items-center justify-between gap-3 py-2.5 text-xs">
            <span className="text-td-steel dark:text-td-text-soft">{label}</span>
            <div className="flex items-center gap-2 text-right font-semibold text-td-canvas dark:text-td-ink">
                <span className="truncate font-mono">{value}</span>
                {ok !== null && (
                    <span
                        className={`inline-block h-2 w-2 shrink-0 rounded-full ${
                            ok
                                ? 'bg-td-canvas dark:bg-td-ink'
                                : 'bg-[#CBD5E1] dark:bg-td-steel'
                        }`}
                    />
                )}
            </div>
        </div>
    );
}

export default function SettingsManager({
    siteSettings = {},
    systemDiagnostics = {},
    user = null,
    lang = 'id',
}) {
    const { flash } = usePage().props;
    const [copiedWebhook, setCopiedWebhook] = useState(false);
    const [runningAction, setRunningAction] = useState('');

    const siteForm = useForm({
        site_name: siteSettings.site_name ?? 'ThreeDimensions',
        site_tagline: siteSettings.site_tagline ?? '',
        support_email: siteSettings.support_email ?? '',
        support_whatsapp: siteSettings.support_whatsapp ?? '',
        default_license: siteSettings.default_license ?? 'Royalty-Free Commercial',
        allow_registration: Boolean(siteSettings.allow_registration ?? true),
        auto_optimize_thumbnails: Boolean(
            siteSettings.auto_optimize_thumbnails ?? true,
        ),
    });

    const profileForm = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
    });

    const handleSaveSite = (e) => {
        e.preventDefault();
        siteForm.post('/superadmin/settings/site', {
            preserveScroll: true,
        });
    };

    const handleSaveProfile = (e) => {
        e.preventDefault();
        profileForm.post('/superadmin/settings/profile', {
            preserveScroll: true,
            onSuccess: () => {
                profileForm.reset(
                    'current_password',
                    'new_password',
                    'new_password_confirmation',
                );
            },
        });
    };

    const handleMaintenance = (action) => {
        if (runningAction) {
            return;
        }
        setRunningAction(action);
        router.post(
            '/superadmin/settings/maintenance',
            { action },
            {
                preserveScroll: true,
                onFinish: () => setRunningAction(''),
            },
        );
    };

    const handleCopyWebhook = async () => {
        if (!systemDiagnostics.webhookUrl || typeof navigator === 'undefined') {
            return;
        }
        try {
            await navigator.clipboard.writeText(systemDiagnostics.webhookUrl);
            setCopiedWebhook(true);
            setTimeout(() => setCopiedWebhook(false), 1800);
        } catch {
            // Clipboard unavailable
        }
    };

    return (
        <div className="space-y-6">
            {flash?.status && (
                <div
                    role="status"
                    className="rounded-xl border border-[#DCE4F0] bg-white px-4 py-3 text-xs font-semibold text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-ink"
                >
                    {flash.status}
                </div>
            )}

            {/* Header */}
            <div>
                <h2 className="font-display text-lg font-bold tracking-tight text-td-canvas sm:text-xl dark:text-td-ink">
                    {lang === 'id' ? 'Pengaturan Sistem' : 'System Settings'}
                </h2>
                <p className="mt-0.5 text-xs text-td-steel dark:text-td-text">
                    {lang === 'id'
                        ? 'Kelola identitas website, keamanan akun Superadmin, diagnosa server, dan pemeliharaan sistem.'
                        : 'Manage site identity, Superadmin account security, server diagnostics, and maintenance tools.'}
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Column: Site Settings + Admin Profile */}
                <div className="space-y-6 lg:col-span-7">
                    {/* 1. Platform & Store Settings */}
                    <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                        <div className="border-b border-[#EDF2F8] pb-3.5 dark:border-td-surface">
                            <h3 className="text-base font-bold text-td-canvas dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Identitas & Kebijakan Website'
                                    : 'Platform Identity & Policies'}
                            </h3>
                            <p className="mt-0.5 text-xs text-td-steel dark:text-td-text-soft">
                                {lang === 'id'
                                    ? 'Pengaturan ini tersimpan langsung di database.'
                                    : 'Settings are persisted directly in the database.'}
                            </p>
                        </div>

                        <form onSubmit={handleSaveSite} className="mt-4 space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="set-site-name"
                                        className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                    >
                                        {lang === 'id'
                                            ? 'Nama Website / Studio'
                                            : 'Platform Name'}
                                    </label>
                                    <input
                                        id="set-site-name"
                                        type="text"
                                        required
                                        value={siteForm.data.site_name}
                                        onChange={(e) =>
                                            siteForm.setData(
                                                'site_name',
                                                e.target.value,
                                            )
                                        }
                                        className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:focus:border-td-ink dark:focus:bg-td-canvas"
                                    />
                                    {siteForm.errors.site_name && (
                                        <p className="mt-1 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                                            {siteForm.errors.site_name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="set-default-license"
                                        className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                    >
                                        {lang === 'id'
                                            ? 'Lisensi Default Aset'
                                            : 'Default Asset License'}
                                    </label>
                                    <input
                                        id="set-default-license"
                                        type="text"
                                        required
                                        value={siteForm.data.default_license}
                                        onChange={(e) =>
                                            siteForm.setData(
                                                'default_license',
                                                e.target.value,
                                            )
                                        }
                                        className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:focus:border-td-ink dark:focus:bg-td-canvas"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="set-tagline"
                                    className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                >
                                    {lang === 'id' ? 'Tagline Singkat' : 'Tagline'}
                                </label>
                                <input
                                    id="set-tagline"
                                    type="text"
                                    value={siteForm.data.site_tagline}
                                    onChange={(e) =>
                                        siteForm.setData(
                                            'site_tagline',
                                            e.target.value,
                                        )
                                    }
                                    className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:focus:border-td-ink dark:focus:bg-td-canvas"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="set-support-email"
                                        className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                    >
                                        {lang === 'id'
                                            ? 'Email Dukungan'
                                            : 'Support Email'}
                                    </label>
                                    <input
                                        id="set-support-email"
                                        type="email"
                                        placeholder="vizziocraft@gmail.com"
                                        value={siteForm.data.support_email}
                                        onChange={(e) =>
                                            siteForm.setData(
                                                'support_email',
                                                e.target.value,
                                            )
                                        }
                                        className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:focus:border-td-ink dark:focus:bg-td-canvas"
                                    />
                                    {siteForm.errors.support_email && (
                                        <p className="mt-1 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                                            {siteForm.errors.support_email}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="set-support-wa"
                                        className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                    >
                                        {lang === 'id'
                                            ? 'WhatsApp Bantuan'
                                            : 'Support WhatsApp'}
                                    </label>
                                    <input
                                        id="set-support-wa"
                                        type="text"
                                        placeholder="083114592416"
                                        value={siteForm.data.support_whatsapp}
                                        onChange={(e) =>
                                            siteForm.setData(
                                                'support_whatsapp',
                                                e.target.value,
                                            )
                                        }
                                        className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:focus:border-td-ink dark:focus:bg-td-canvas"
                                    />
                                </div>
                            </div>

                            {/* Clean Toggle Switches */}
                            <div className="space-y-2.5 rounded-xl border border-[#EDF2F8] bg-[#F8FAFD] p-3.5 dark:border-td-surface dark:bg-td-canvas/60">
                                <label className="flex cursor-pointer items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-semibold text-td-canvas dark:text-td-ink">
                                            {lang === 'id'
                                                ? 'Izinkan Pendaftaran Akun Baru'
                                                : 'Allow New User Registration'}
                                        </p>
                                        <p className="text-[11px] text-td-steel dark:text-td-text-soft">
                                            {lang === 'id'
                                                ? 'Jika dimatikan, pengunjung baru tidak bisa mendaftar di /register.'
                                                : 'Disable to temporarily pause new account signups.'}
                                        </p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={siteForm.data.allow_registration}
                                        onChange={(e) =>
                                            siteForm.setData(
                                                'allow_registration',
                                                e.target.checked,
                                            )
                                        }
                                        className="h-4 w-4 shrink-0 accent-td-canvas dark:accent-td-ink"
                                    />
                                </label>

                                <div className="h-px bg-[#EDF2F8] dark:bg-td-surface" />

                                <label className="flex cursor-pointer items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-semibold text-td-canvas dark:text-td-ink">
                                            {lang === 'id'
                                                ? 'Auto-Kompres Thumbnail WebP (≤ 150 KB)'
                                                : 'Auto-Compress WebP Thumbnails (≤ 150 KB)'}
                                        </p>
                                        <p className="text-[11px] text-td-steel dark:text-td-text-soft">
                                            {lang === 'id'
                                                ? 'Mengubah gambar pratinjau menjadi WebP ringan saat upload & capture Studio.'
                                                : 'Automatically converts uploaded thumbnails into lightweight WebP.'}
                                        </p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={
                                            siteForm.data.auto_optimize_thumbnails
                                        }
                                        onChange={(e) =>
                                            siteForm.setData(
                                                'auto_optimize_thumbnails',
                                                e.target.checked,
                                            )
                                        }
                                        className="h-4 w-4 shrink-0 accent-td-canvas dark:accent-td-ink"
                                    />
                                </label>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={siteForm.processing}
                                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-xl bg-td-canvas px-5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto dark:bg-td-ink dark:text-td-canvas"
                                >
                                    {siteForm.processing
                                        ? lang === 'id'
                                            ? 'Menyimpan...'
                                            : 'Saving...'
                                        : lang === 'id'
                                          ? 'Simpan Pengaturan'
                                          : 'Save Settings'}
                                </button>
                            </div>
                        </form>
                    </section>

                    {/* 2. Superadmin Profile & Password */}
                    <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                        <div className="border-b border-[#EDF2F8] pb-3.5 dark:border-td-surface">
                            <h3 className="text-base font-bold text-td-canvas dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Akun & Keamanan Superadmin'
                                    : 'Superadmin Account & Security'}
                            </h3>
                            <p className="mt-0.5 text-xs text-td-steel dark:text-td-text-soft">
                                {lang === 'id'
                                    ? 'Ubah nama, email, atau kata sandi akun yang sedang login.'
                                    : 'Update your signed-in Superadmin name, email, or password.'}
                            </p>
                        </div>

                        <form
                            onSubmit={handleSaveProfile}
                            className="mt-4 space-y-4"
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="adm-name"
                                        className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                    >
                                        {lang === 'id' ? 'Nama' : 'Name'}
                                    </label>
                                    <input
                                        id="adm-name"
                                        type="text"
                                        required
                                        value={profileForm.data.name}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'name',
                                                e.target.value,
                                            )
                                        }
                                        className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:focus:border-td-ink dark:focus:bg-td-canvas"
                                    />
                                    {profileForm.errors.name && (
                                        <p className="mt-1 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                                            {profileForm.errors.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="adm-email"
                                        className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                    >
                                        Email
                                    </label>
                                    <input
                                        id="adm-email"
                                        type="email"
                                        required
                                        value={profileForm.data.email}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'email',
                                                e.target.value,
                                            )
                                        }
                                        className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:focus:border-td-ink dark:focus:bg-td-canvas"
                                    />
                                    {profileForm.errors.email && (
                                        <p className="mt-1 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                                            {profileForm.errors.email}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div>
                                    <label
                                        htmlFor="adm-cur-pass"
                                        className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                    >
                                        {lang === 'id'
                                            ? 'Sandi Saat Ini'
                                            : 'Current Password'}
                                    </label>
                                    <input
                                        id="adm-cur-pass"
                                        type="password"
                                        value={profileForm.data.current_password}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'current_password',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Opsional"
                                        className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:focus:border-td-ink dark:focus:bg-td-canvas"
                                    />
                                    {profileForm.errors.current_password && (
                                        <p className="mt-1 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                                            {profileForm.errors.current_password}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="adm-new-pass"
                                        className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                    >
                                        {lang === 'id'
                                            ? 'Sandi Baru'
                                            : 'New Password'}
                                    </label>
                                    <input
                                        id="adm-new-pass"
                                        type="password"
                                        value={profileForm.data.new_password}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'new_password',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Min. 8 karakter"
                                        className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:focus:border-td-ink dark:focus:bg-td-canvas"
                                    />
                                    {profileForm.errors.new_password && (
                                        <p className="mt-1 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                                            {profileForm.errors.new_password}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="adm-conf-pass"
                                        className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                    >
                                        {lang === 'id'
                                            ? 'Ulangi Sandi Baru'
                                            : 'Confirm Password'}
                                    </label>
                                    <input
                                        id="adm-conf-pass"
                                        type="password"
                                        value={
                                            profileForm.data
                                                .new_password_confirmation
                                        }
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'new_password_confirmation',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Ulangi sandi"
                                        className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:focus:border-td-ink dark:focus:bg-td-canvas"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={profileForm.processing}
                                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-5 text-xs font-bold text-td-canvas transition-colors hover:border-td-canvas disabled:opacity-50 sm:w-auto dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink dark:hover:border-td-ink"
                                >
                                    {profileForm.processing
                                        ? lang === 'id'
                                            ? 'Memperbarui...'
                                            : 'Updating...'
                                        : lang === 'id'
                                          ? 'Perbarui Profil'
                                          : 'Update Profile'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>

                {/* Right Column: Live Diagnostics & 1-Click Maintenance */}
                <div className="space-y-6 lg:col-span-5">
                    {/* 3. Server & Environment Diagnostics */}
                    <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                        <div className="border-b border-[#EDF2F8] pb-3.5 dark:border-td-surface">
                            <h3 className="text-base font-bold text-td-canvas dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Status Server & Storage'
                                    : 'Server & Storage Status'}
                            </h3>
                            <p className="mt-0.5 text-xs text-td-steel dark:text-td-text-soft">
                                {lang === 'id'
                                    ? 'Data real-time dari server Laravel & PHP.'
                                    : 'Real-time diagnostics from Laravel & PHP.'}
                            </p>
                        </div>

                        <div className="mt-2 divide-y divide-[#EDF2F8] dark:divide-td-surface">
                            <StatusRow
                                label="PHP / Laravel"
                                value={`v${systemDiagnostics.phpVersion || '-'} · L${systemDiagnostics.laravelVersion || '-'}`}
                            />
                            <StatusRow
                                label="Environment"
                                value={`${systemDiagnostics.appEnv || '-'} (${systemDiagnostics.appDebug ? 'Debug ON' : 'Prod'})`}
                                ok={!systemDiagnostics.appDebug}
                            />
                            <StatusRow
                                label="Database"
                                value={`${systemDiagnostics.dbConnection || 'mysql'} (${systemDiagnostics.dbName || '-'})`}
                                ok
                            />
                            <StatusRow
                                label="GD WebP Optimizer"
                                value={
                                    systemDiagnostics.gdWebp ? 'Aktif' : 'Nonaktif'
                                }
                                ok={Boolean(systemDiagnostics.gdWebp)}
                            />
                            <StatusRow
                                label="ZipArchive (Bundle)"
                                value={
                                    systemDiagnostics.zipExtension
                                        ? 'Aktif'
                                        : 'Nonaktif'
                                }
                                ok={Boolean(systemDiagnostics.zipExtension)}
                            />
                            <StatusRow
                                label="Storage Symlink"
                                value={
                                    systemDiagnostics.storageLinked
                                        ? 'Terhubung'
                                        : 'Belum Link'
                                }
                                ok={Boolean(systemDiagnostics.storageLinked)}
                            />
                            <StatusRow
                                label="Thumbnail WebP"
                                value={`${systemDiagnostics.thumbnailsCount ?? 0} file (${systemDiagnostics.thumbnailsSizeLabel || '0 B'})`}
                            />
                            <StatusRow
                                label="File Privat 3D"
                                value={`${systemDiagnostics.privateFilesCount ?? 0} file (${systemDiagnostics.privateFilesSizeLabel || '0 B'})`}
                            />
                            <StatusRow
                                label="Gateway ZannPay"
                                value={
                                    systemDiagnostics.zannpayConfigured
                                        ? `${systemDiagnostics.zannpayMode || 'production'} · ${systemDiagnostics.zannpayMerchant || ''}`
                                        : 'Belum Dikonfigurasi'
                                }
                                ok={Boolean(systemDiagnostics.zannpayConfigured)}
                            />
                            <StatusRow
                                label="Google OAuth"
                                value={
                                    systemDiagnostics.googleConfigured
                                        ? 'Aktif'
                                        : 'Belum Dikonfigurasi'
                                }
                                ok={Boolean(systemDiagnostics.googleConfigured)}
                            />
                            <StatusRow
                                label="Email SMTP (Reset Sandi)"
                                value={
                                    systemDiagnostics.mailReady
                                        ? `Aktif (${systemDiagnostics.mailMailer})`
                                        : `Mode Log (${systemDiagnostics.mailMailer})`
                                }
                                ok={Boolean(systemDiagnostics.mailReady)}
                            />
                            <StatusRow
                                label="Enkripsi Sesi"
                                value={
                                    systemDiagnostics.sessionEncrypted
                                        ? 'Terenkripsi (DB)'
                                        : 'Standar'
                                }
                                ok={Boolean(systemDiagnostics.sessionEncrypted)}
                            />
                        </div>

                        {systemDiagnostics.webhookUrl && (
                            <div className="mt-3 rounded-xl border border-[#EDF2F8] bg-[#F8FAFD] p-3 dark:border-td-surface dark:bg-td-canvas/60">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                        Webhook ZannPay URL
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleCopyWebhook}
                                        className="cursor-pointer text-[11px] font-semibold text-td-canvas hover:underline dark:text-td-ink"
                                    >
                                        {copiedWebhook ? 'Tersalin' : 'Salin'}
                                    </button>
                                </div>
                                <p className="mt-1 truncate font-mono text-[11px] text-td-steel dark:text-td-text-soft">
                                    {systemDiagnostics.webhookUrl}
                                </p>
                            </div>
                        )}
                    </section>

                    {/* 4. 1-Click Maintenance */}
                    <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                        <div className="border-b border-[#EDF2F8] pb-3.5 dark:border-td-surface">
                            <h3 className="text-base font-bold text-td-canvas dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Pemeliharaan Cepat'
                                    : 'Quick Maintenance'}
                            </h3>
                            <p className="mt-0.5 text-xs text-td-steel dark:text-td-text-soft">
                                {lang === 'id'
                                    ? 'Jalankan optimasi & pembersihan cache dengan satu klik.'
                                    : 'Run optimization and cache cleanup with one click.'}
                            </p>
                        </div>

                        <div className="mt-4 space-y-3">
                            <button
                                type="button"
                                disabled={Boolean(runningAction)}
                                onClick={() =>
                                    handleMaintenance('optimize_thumbnails')
                                }
                                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-4 py-3 text-left transition-colors hover:border-td-canvas disabled:opacity-50 dark:border-td-surface dark:bg-td-canvas/60 dark:hover:border-td-ink"
                            >
                                <div className="min-w-0">
                                    <p className="text-xs font-bold text-td-canvas dark:text-td-ink">
                                        {lang === 'id'
                                            ? 'Kompres Ulang Semua Thumbnail WebP'
                                            : 'Optimize All Thumbnails to WebP'}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                        {lang === 'id'
                                            ? 'Memastikan seluruh gambar katalog ≤ 150 KB.'
                                            : 'Ensures all catalog images stay ≤ 150 KB.'}
                                    </p>
                                </div>
                                <span className="shrink-0 rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1 text-[11px] font-bold text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-ink">
                                    {runningAction === 'optimize_thumbnails'
                                        ? 'Proses...'
                                        : 'Jalankan'}
                                </span>
                            </button>

                            <button
                                type="button"
                                disabled={Boolean(runningAction)}
                                onClick={() => handleMaintenance('clear_cache')}
                                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-4 py-3 text-left transition-colors hover:border-td-canvas disabled:opacity-50 dark:border-td-surface dark:bg-td-canvas/60 dark:hover:border-td-ink"
                            >
                                <div className="min-w-0">
                                    <p className="text-xs font-bold text-td-canvas dark:text-td-ink">
                                        {lang === 'id'
                                            ? 'Bersihkan Cache Aplikasi & Route'
                                            : 'Clear Application & Route Cache'}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                        {lang === 'id'
                                            ? 'Segarkan konfigurasi, view Blade, dan cache data.'
                                            : 'Refreshes config, Blade views, and data caches.'}
                                    </p>
                                </div>
                                <span className="shrink-0 rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1 text-[11px] font-bold text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-ink">
                                    {runningAction === 'clear_cache'
                                        ? 'Proses...'
                                        : 'Bersihkan'}
                                </span>
                            </button>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
