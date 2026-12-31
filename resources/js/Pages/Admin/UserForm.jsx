import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function UserForm({ editingUser = null }) {
    const { auth } = usePage().props;
    const isEdit = Boolean(editingUser?.id);
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, patch, processing, errors } = useForm({
        name: editingUser?.name || '',
        email: editingUser?.email || '',
        phone: editingUser?.phone || '',
        birth_date: editingUser?.birth_date || '',
        role: editingUser?.role || 'user',
        password: '',
    });

    const maxBirthDate = new Date().toISOString().split('T')[0];

    const handleSectionSelect = (sectionId) => {
        router.visit(`/superadmin#${sectionId}`);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (isEdit) {
            patch(`/superadmin/users/${editingUser.id}`, {
                preserveScroll: true,
            });
            return;
        }
        post('/superadmin/users', {
            preserveScroll: true,
        });
    };

    const previewInitial =
        data.name.trim().charAt(0).toUpperCase() || 'U';

    return (
        <>
            <Head
                title={`${isEdit ? 'Edit' : 'Tambah'} Akun Pengguna | Superadmin`}
            />

            <AdminLayout
                user={auth?.user}
                activeSection="users"
                onSelectSection={handleSectionSelect}
                searchQuery=""
                onSearchChange={() => {}}
            >
                {({ lang }) => (
                    <div className="space-y-6">
                        {/* Header Card */}
                        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                            <Link
                                href="/superadmin#users"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-[#F7FAFE] px-3 py-1.5 text-xs font-semibold text-td-steel transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                            >
                                <span aria-hidden="true">&larr;</span>
                                <span>
                                    {lang === 'id'
                                        ? 'Kembali ke Kelola Pengguna'
                                        : 'Back to Manage Users'}
                                </span>
                            </Link>

                            <h1 className="mt-3 font-display text-xl font-bold tracking-tight sm:text-2xl">
                                {isEdit
                                    ? lang === 'id'
                                        ? `Edit Akun: ${editingUser.name}`
                                        : `Edit Account: ${editingUser.name}`
                                    : lang === 'id'
                                      ? 'Tambah Akun Pengguna Baru'
                                      : 'Create New User Account'}
                            </h1>
                            <p className="mt-1 text-xs text-td-steel sm:text-sm dark:text-td-text-soft">
                                {isEdit
                                    ? lang === 'id'
                                        ? 'Perbarui identitas akun, kontak, atau hak akses pengguna.'
                                        : 'Update user profile details, contact info, or account role.'
                                    : lang === 'id'
                                      ? 'Daftarkan akun pengguna biasa atau Superadmin baru ke sistem.'
                                      : 'Register a new regular user or Superadmin account.'}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                            <form
                                onSubmit={handleSubmit}
                                noValidate
                                className="space-y-5 rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 xl:col-span-8 dark:border-td-surface dark:bg-td-recessed"
                            >
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="user-form-name"
                                            className="block text-xs font-semibold"
                                        >
                                            {lang === 'id'
                                                ? 'Nama Lengkap *'
                                                : 'Full Name *'}
                                        </label>
                                        <input
                                            id="user-form-name"
                                            type="text"
                                            required
                                            value={data.name}
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                            placeholder="Raka Pratama"
                                            className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                        {errors.name && (
                                            <p className="mt-1.5 text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="user-form-email"
                                            className="block text-xs font-semibold"
                                        >
                                            {lang === 'id'
                                                ? 'Alamat Email *'
                                                : 'Email Address *'}
                                        </label>
                                        <input
                                            id="user-form-email"
                                            type="email"
                                            required
                                            value={data.email}
                                            onChange={(e) =>
                                                setData('email', e.target.value)
                                            }
                                            placeholder="raka@example.com"
                                            className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                        {errors.email && (
                                            <p className="mt-1.5 text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="user-form-phone"
                                            className="block text-xs font-semibold"
                                        >
                                            {lang === 'id'
                                                ? 'Nomor Telepon (Opsional)'
                                                : 'Phone Number (Optional)'}
                                        </label>
                                        <input
                                            id="user-form-phone"
                                            type="text"
                                            value={data.phone}
                                            onChange={(e) =>
                                                setData('phone', e.target.value)
                                            }
                                            placeholder="+62 812-3456-7890"
                                            className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                        {errors.phone && (
                                            <p className="mt-1.5 text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">
                                                {errors.phone}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="user-form-birth"
                                            className="block text-xs font-semibold"
                                        >
                                            {lang === 'id'
                                                ? 'Tanggal Lahir (Opsional)'
                                                : 'Date of Birth (Optional)'}
                                        </label>
                                        <input
                                            id="user-form-birth"
                                            type="date"
                                            max={maxBirthDate}
                                            value={data.birth_date}
                                            onChange={(e) =>
                                                setData(
                                                    'birth_date',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                        {errors.birth_date && (
                                            <p className="mt-1.5 text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">
                                                {errors.birth_date}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Role Selector Cards */}
                                <div>
                                    <span className="block text-xs font-semibold">
                                        {lang === 'id'
                                            ? 'Hak Akses / Role Akun *'
                                            : 'Account Role *'}
                                    </span>
                                    <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {[
                                            {
                                                id: 'user',
                                                title: 'User',
                                                desc:
                                                    lang === 'id'
                                                        ? 'Akses katalog, unduhan, checkout, dan rating.'
                                                        : 'Access catalog, downloads, checkout, and ratings.',
                                            },
                                            {
                                                id: 'superadmin',
                                                title: 'Superadmin',
                                                desc:
                                                    lang === 'id'
                                                        ? 'Akses penuh dashboard admin, model 3D, dan pengguna.'
                                                        : 'Full access to admin dashboard, 3D models, and users.',
                                            },
                                        ].map((option) => {
                                            const active =
                                                data.role === option.id;
                                            return (
                                                <button
                                                    key={option.id}
                                                    type="button"
                                                    onClick={() =>
                                                        setData(
                                                            'role',
                                                            option.id,
                                                        )
                                                    }
                                                    className={`flex cursor-pointer flex-col rounded-xl border p-3.5 text-left transition-all ${
                                                        active
                                                            ? 'border-td-blue-bright bg-[#EEF5FC] ring-1 ring-td-blue-bright dark:bg-td-blue/15'
                                                            : 'border-[#DCE4F0] bg-[#F9FBFE] hover:border-td-blue/60 dark:border-td-surface dark:bg-td-canvas/60'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-sm font-bold text-td-canvas dark:text-td-ink">
                                                            {option.title}
                                                        </span>
                                                        <span
                                                            className={`inline-flex h-4 w-4 items-center justify-center rounded-full border ${
                                                                active
                                                                    ? 'border-td-blue-bright bg-td-blue-bright text-td-canvas'
                                                                    : 'border-[#B7C6DA] dark:border-td-steel'
                                                            }`}
                                                        >
                                                            {active && (
                                                                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                                            )}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-[11px] leading-relaxed text-td-steel dark:text-td-text-soft">
                                                        {option.desc}
                                                    </p>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {errors.role && (
                                        <p className="mt-1.5 text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">
                                            {errors.role}
                                        </p>
                                    )}
                                </div>

                                {/* Password Field */}
                                <div>
                                    <label
                                        htmlFor="user-form-password"
                                        className="block text-xs font-semibold"
                                    >
                                        {isEdit
                                            ? lang === 'id'
                                                ? 'Kata Sandi Baru (Kosongkan jika tetap)'
                                                : 'New Password (Leave blank to keep)'
                                            : lang === 'id'
                                              ? 'Kata Sandi *'
                                              : 'Password *'}
                                    </label>
                                    <div className="relative mt-1.5">
                                        <input
                                            id="user-form-password"
                                            type={
                                                showPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            required={!isEdit}
                                            value={data.password}
                                            onChange={(e) =>
                                                setData(
                                                    'password',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder={
                                                isEdit
                                                    ? 'Minimal 8 karakter jika diubah'
                                                    : 'Minimal 8 karakter'
                                            }
                                            className="h-10 w-full rounded-xl border border-[#C5D3E6] bg-white pr-11 pl-3 text-sm focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword((prev) => !prev)
                                            }
                                            aria-label={
                                                showPassword
                                                    ? 'Sembunyikan kata sandi'
                                                    : 'Tampilkan kata sandi'
                                            }
                                            className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md px-1.5 py-1 text-[11px] font-semibold text-td-steel hover:text-td-canvas dark:text-td-text-soft dark:hover:text-td-ink"
                                        >
                                            {showPassword ? 'Tutup' : 'Lihat'}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="mt-1.5 text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                    <Link
                                        href="/superadmin#users"
                                        className="inline-flex h-10 items-center rounded-xl border border-[#C5D3E6] bg-white px-4 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-ink"
                                    >
                                        {lang === 'id' ? 'Batal' : 'Cancel'}
                                    </Link>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="inline-flex h-10 cursor-pointer items-center rounded-xl bg-td-blue-bright px-5 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0] disabled:opacity-60 sm:text-sm"
                                    >
                                        {processing
                                            ? lang === 'id'
                                                ? 'Menyimpan...'
                                                : 'Saving...'
                                            : isEdit
                                              ? lang === 'id'
                                                  ? 'Simpan Perubahan'
                                                  : 'Save Changes'
                                              : lang === 'id'
                                                ? 'Buat Akun'
                                                : 'Create Account'}
                                    </button>
                                </div>
                            </form>

                            {/* Live Account Card Preview */}
                            <aside className="xl:col-span-4">
                                <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                                    <p className="text-[11px] font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                        {lang === 'id'
                                            ? 'Pratinjau Kartu Akun'
                                            : 'Account Card Preview'}
                                    </p>

                                    <div className="mt-4 rounded-2xl border border-[#DCE4F0] bg-[#F8FBFF] p-4 dark:border-td-surface dark:bg-td-canvas/70">
                                        <div className="flex items-center gap-3">
                                            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-td-blue-bright/20 font-display text-lg font-bold text-td-blue dark:text-td-blue-bright">
                                                {previewInitial}
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-display text-sm font-bold text-td-canvas dark:text-td-ink">
                                                    {data.name.trim() ||
                                                        'Nama Pengguna'}
                                                </p>
                                                <p className="truncate text-xs text-td-steel dark:text-td-text-soft">
                                                    {data.email.trim() ||
                                                        'email@domain.com'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between border-t border-[#E4ECF6] pt-3 text-xs dark:border-td-surface">
                                            <span className="text-td-steel dark:text-td-text-soft">
                                                Role
                                            </span>
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                                    data.role === 'superadmin'
                                                        ? 'bg-[#EEF5FC] text-td-blue dark:bg-td-blue/25 dark:text-td-blue-bright'
                                                        : 'bg-[#EDF2F8] text-td-canvas dark:bg-td-surface dark:text-td-ink'
                                                }`}
                                            >
                                                {data.role}
                                            </span>
                                        </div>

                                        <div className="mt-2 flex items-center justify-between text-xs">
                                            <span className="text-td-steel dark:text-td-text-soft">
                                                Telepon
                                            </span>
                                            <span className="font-medium text-td-canvas dark:text-td-ink">
                                                {data.phone.trim() || '-'}
                                            </span>
                                        </div>

                                        <div className="mt-2 flex items-center justify-between text-xs">
                                            <span className="text-td-steel dark:text-td-text-soft">
                                                Tanggal Lahir
                                            </span>
                                            <span className="font-medium text-td-canvas dark:text-td-ink">
                                                {data.birth_date || '-'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </aside>
                        </div>
                    </div>
                )}
            </AdminLayout>
        </>
    );
}
