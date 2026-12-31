import { useForm } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

export default function UserFormModal({
    isOpen,
    editingUser,
    onClose,
    lang = 'id',
}) {
    const isEdit = Boolean(editingUser);
    const nameInputRef = useRef(null);

    const { data, setData, post, patch, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            email: '',
            phone: '',
            birth_date: '',
            role: 'user',
            password: '',
        });

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        clearErrors();
        if (editingUser) {
            setData({
                name: editingUser.name || '',
                email: editingUser.email || '',
                phone: editingUser.phone || '',
                birth_date: editingUser.birth_date || '',
                role: editingUser.role || 'user',
                password: '',
            });
        } else {
            reset();
        }

        const timer = window.setTimeout(() => {
            nameInputRef.current?.focus();
        }, 40);

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, editingUser]);

    if (!isOpen) {
        return null;
    }

    const handleSubmit = (event) => {
        event.preventDefault();
        if (isEdit) {
            patch(`/superadmin/users/${editingUser.id}`, {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        } else {
            post('/superadmin/users', {
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    onClose();
                },
            });
        }
    };

    const maxBirthDate = new Date().toISOString().split('T')[0];

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-td-canvas/80 p-4 backdrop-blur-xs"
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="user-modal-title"
                className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DCE4F0] bg-white p-6 text-td-canvas shadow-2xl dark:border-td-steel dark:bg-td-recessed dark:text-td-ink"
            >
                <div className="flex items-start justify-between gap-4 border-b border-[#DCE4F0] pb-4 dark:border-td-surface">
                    <div>
                        <h2
                            id="user-modal-title"
                            className="font-display text-lg font-bold"
                        >
                            {isEdit
                                ? lang === 'id'
                                    ? 'Kelola Akun Pengguna'
                                    : 'Edit User Account'
                                : lang === 'id'
                                  ? 'Tambah Akun Baru'
                                  : 'Add New Account'}
                        </h2>
                        <p className="mt-0.5 text-xs text-td-steel dark:text-td-text">
                            {isEdit
                                ? lang === 'id'
                                    ? 'Perbarui data akun atau ubah role pengguna.'
                                    : 'Update account details or change user role.'
                                : lang === 'id'
                                  ? 'Buat akun pengguna atau superadmin baru langsung ke MySQL.'
                                  : 'Create a new user or superadmin account directly in MySQL.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup dialog"
                        className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#C5D3E6] bg-[#F4F7FB] text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                    >
                        <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                            <path d="M4 4L14 14M14 4L4 14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                    <div>
                        <label
                            htmlFor="admin-user-name"
                            className="block text-xs font-semibold"
                        >
                            {lang === 'id' ? 'Nama Lengkap' : 'Full Name'}
                        </label>
                        <input
                            ref={nameInputRef}
                            id="admin-user-name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Nama pengguna"
                            className="mt-1.5 h-11 w-full rounded-xl border border-[#C5D3E6] bg-[#F7F9FC] px-3.5 text-sm text-td-canvas focus:border-td-blue focus:bg-white dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:focus:border-td-blue-bright dark:focus:bg-td-canvas"
                        />
                        {errors.name && (
                            <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="admin-user-email"
                            className="block text-xs font-semibold"
                        >
                            Email
                        </label>
                        <input
                            id="admin-user-email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="email@example.com"
                            className="mt-1.5 h-11 w-full rounded-xl border border-[#C5D3E6] bg-[#F7F9FC] px-3.5 text-sm text-td-canvas focus:border-td-blue focus:bg-white dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:focus:border-td-blue-bright dark:focus:bg-td-canvas"
                        />
                        {errors.email && (
                            <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                {errors.email}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="admin-user-phone"
                                className="block text-xs font-semibold"
                            >
                                {lang === 'id' ? 'No. Telepon' : 'Phone'}
                            </label>
                            <input
                                id="admin-user-phone"
                                type="tel"
                                value={data.phone}
                                onChange={(e) =>
                                    setData('phone', e.target.value)
                                }
                                placeholder="08123456789"
                                className="mt-1.5 h-11 w-full rounded-xl border border-[#C5D3E6] bg-[#F7F9FC] px-3.5 text-sm text-td-canvas focus:border-td-blue focus:bg-white dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:focus:border-td-blue-bright dark:focus:bg-td-canvas"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="admin-user-birth"
                                className="block text-xs font-semibold"
                            >
                                {lang === 'id' ? 'Tanggal Lahir' : 'Birth Date'}
                            </label>
                            <input
                                id="admin-user-birth"
                                type="date"
                                max={maxBirthDate}
                                value={data.birth_date}
                                onChange={(e) =>
                                    setData('birth_date', e.target.value)
                                }
                                className="mt-1.5 h-11 w-full rounded-xl border border-[#C5D3E6] bg-[#F7F9FC] px-3.5 text-sm text-td-canvas focus:border-td-blue focus:bg-white dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:focus:border-td-blue-bright dark:focus:bg-td-canvas"
                            />
                            {errors.birth_date && (
                                <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                    {errors.birth_date}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="admin-user-role"
                                className="block text-xs font-semibold"
                            >
                                Role
                            </label>
                            <select
                                id="admin-user-role"
                                value={data.role}
                                onChange={(e) => setData('role', e.target.value)}
                                className="mt-1.5 h-11 w-full rounded-xl border border-[#C5D3E6] bg-[#F7F9FC] px-3.5 text-sm font-medium text-td-canvas focus:border-td-blue focus:bg-white dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:focus:border-td-blue-bright dark:focus:bg-td-canvas"
                            >
                                <option value="user">User</option>
                                <option value="superadmin">Superadmin</option>
                            </select>
                            {errors.role && (
                                <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                    {errors.role}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="admin-user-password"
                                className="block text-xs font-semibold"
                            >
                                {isEdit
                                    ? lang === 'id'
                                        ? 'Kata Sandi Baru (Opsional)'
                                        : 'New Password (Optional)'
                                    : lang === 'id'
                                      ? 'Kata Sandi'
                                      : 'Password'}
                            </label>
                            <input
                                id="admin-user-password"
                                type="password"
                                value={data.password}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                placeholder={
                                    isEdit
                                        ? 'Kosongkan jika tetap'
                                        : 'Min. 8 karakter'
                                }
                                className="mt-1.5 h-11 w-full rounded-xl border border-[#C5D3E6] bg-[#F7F9FC] px-3.5 text-sm text-td-canvas focus:border-td-blue focus:bg-white dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:focus:border-td-blue-bright dark:focus:bg-td-canvas"
                            />
                            {errors.password && (
                                <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                    {errors.password}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col-reverse gap-2.5 border-t border-[#DCE4F0] pt-4 dark:border-td-surface sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-[#C5D3E6] bg-white px-5 text-sm font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                        >
                            {lang === 'id' ? 'Batal' : 'Cancel'}
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright px-5 text-sm font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0] disabled:cursor-not-allowed disabled:opacity-60"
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
                                    ? 'Tambah Akun'
                                    : 'Create Account'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
