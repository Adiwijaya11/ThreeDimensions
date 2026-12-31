import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import CategoriesManager from '../../Components/Admin/CategoriesManager';
import ConfirmDeleteModal from '../../Components/Admin/ConfirmDeleteModal';
import FinanceManager from '../../Components/Admin/FinanceManager';
import ModelsManager from '../../Components/Admin/ModelsManager';
import PagesManager from '../../Components/Admin/PagesManager';
import PaymentsManager from '../../Components/Admin/PaymentsManager';
import PromoManager from '../../Components/Admin/PromoManager';
import SettingsManager from '../../Components/Admin/SettingsManager';
import Pagination from '../../Components/Pagination';
import AdminLayout from '../../Layouts/AdminLayout';

const USERS_PER_PAGE = 10;

const CATEGORIES_LIST = [
    'Sculpture',
    'Character',
    'Wood',
    'Household object',
    'Fruit',
    'Cat',
    'Abstract',
    'Interior design',
    'Fantasy',
    'Fashion',
    'Graffiti',
    'Ancient',
    'Culture',
    'Garden',
];

function RegistrationsBarChart({ data, lang }) {
    const [hoveredIndex, setHoveredIndex] = useState(null);
    const maxCount = Math.max(1, ...data.map((d) => d.count));
    const total7Days = data.reduce((sum, d) => sum + d.count, 0);

    return (
        <section className="flex flex-col justify-between rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-base font-bold text-td-canvas dark:text-td-ink">
                        {lang === 'id'
                            ? 'Pendaftaran Pengguna Baru, 7 Hari Terakhir'
                            : 'New User Registrations, Last 7 Days'}
                    </h2>
                    <p className="mt-0.5 text-xs text-td-steel dark:text-td-text">
                        {lang === 'id'
                            ? 'Data harian langsung dari tabel users MySQL.'
                            : 'Daily counts directly from the MySQL users table.'}
                    </p>
                </div>

                <span className="rounded-lg bg-[#EEF4FB] px-3 py-1.5 text-xs font-bold text-td-canvas dark:bg-td-surface dark:text-td-ink">
                    {total7Days}{' '}
                    {lang === 'id' ? 'akun / 7 hari' : 'accounts / 7d'}
                </span>
            </div>

            {/* Interactive Bar Chart */}
            <div className="mt-6">
                <div className="grid h-52 grid-cols-7 items-end gap-2.5 border-b border-[#DCE4F0] pb-3 dark:border-td-surface sm:gap-4">
                    {data.map((bar, index) => {
                        const heightPct =
                            bar.count === 0
                                ? 6
                                : Math.max(
                                      14,
                                      Math.round((bar.count / maxCount) * 100),
                                  );
                        const isHovered = hoveredIndex === index;

                        return (
                            <div
                                key={bar.date}
                                onMouseEnter={() => setHoveredIndex(index)}
                                onMouseLeave={() => setHoveredIndex(null)}
                                className="group relative flex h-full flex-col items-center justify-end"
                            >
                                {/* Value label above bar */}
                                <span
                                    className={`mb-2 text-xs font-bold transition-colors ${
                                        isHovered || bar.isToday
                                            ? 'text-td-blue dark:text-td-blue-bright'
                                            : 'text-td-steel dark:text-td-text-soft'
                                    }`}
                                >
                                    {bar.count}
                                </span>

                                {/* Bar column */}
                                <div
                                    role="img"
                                    aria-label={`${bar.label}: ${bar.count}`}
                                    className={`w-full max-w-[44px] rounded-t-lg transition-all duration-300 ${
                                        bar.count === 0
                                            ? 'bg-[#E6EEF8] dark:bg-td-surface/70'
                                            : isHovered || bar.isToday
                                              ? 'bg-td-blue-bright shadow-sm'
                                              : 'bg-td-blue/85 hover:bg-td-blue-bright'
                                    }`}
                                    style={{ height: `${heightPct}%` }}
                                />
                            </div>
                        );
                    })}
                </div>

                {/* X-axis day labels */}
                <div className="mt-2.5 grid grid-cols-7 gap-2.5 text-center sm:gap-4">
                    {data.map((bar, index) => (
                        <span
                            key={`lbl-${bar.date}`}
                            className={`text-[11px] font-semibold ${
                                hoveredIndex === index || bar.isToday
                                    ? 'text-td-canvas dark:text-td-ink'
                                    : 'text-td-steel dark:text-td-text-soft'
                            }`}
                        >
                            {bar.isToday
                                ? lang === 'id'
                                    ? 'Hari ini'
                                    : 'Today'
                                : bar.label}
                        </span>
                    ))}
                </div>
            </div>
        </section>
    );
}

const VALID_SECTIONS = ['overview', 'models', 'payments', 'withdraw', 'transactions', 'finance', 'users', 'categories', 'promo', 'pages', 'settings'];

function getInitialSection() {
    if (typeof window === 'undefined') {
        return 'overview';
    }
    const hash = window.location.hash.replace('#', '');
    if (VALID_SECTIONS.includes(hash)) {
        return hash;
    }
    const saved = sessionStorage.getItem('td_admin_section');
    return VALID_SECTIONS.includes(saved) ? saved : 'overview';
}

export default function Dashboard({
    stats,
    registrationsByDay = [],
    users,
    categories = [],
    threeDModels = [],
    promotions = [],
    orders = [],
    paymentStats = {},
    zannpayConfig = {},
    paymentChannels = [],
    zannpayAccounts = [],
    zannpayWithdrawals = [],
    financeData = {},
    siteSettings = {},
    pageContents = {},
    systemDiagnostics = {},
}) {
    const { auth, flash, errors } = usePage().props;
    const [activeSection, setActiveSection] = useState(getInitialSection);
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [usersPage, setUsersPage] = useState(1);

    useEffect(() => {
        setUsersPage(1);
    }, [searchQuery, roleFilter]);
    const [deletingUser, setDeletingUser] = useState(null);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        sessionStorage.setItem('td_admin_section', activeSection);
        const targetHash = `#${activeSection}`;
        if (window.location.hash !== targetHash) {
            window.history.replaceState(null, '', targetHash);
        }
    }, [activeSection]);

    useEffect(() => {
        if (!deletingUser) {
            return;
        }
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setDeletingUser(null);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [deletingUser]);

    const filteredUsers = users.filter((u) => {
        if (roleFilter !== 'all' && u.role !== roleFilter) {
            return false;
        }
        if (searchQuery.trim()) {
            const q = searchQuery.trim().toLowerCase();
            return (
                u.name.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q) ||
                (u.phone && u.phone.toLowerCase().includes(q))
            );
        }
        return true;
    });

    const totalUserPages = Math.max(
        1,
        Math.ceil(filteredUsers.length / USERS_PER_PAGE),
    );
    const safeUsersPage = Math.min(usersPage, totalUserPages);
    const paginatedUsers = filteredUsers.slice(
        (safeUsersPage - 1) * USERS_PER_PAGE,
        safeUsersPage * USERS_PER_PAGE,
    );

    const handleConfirmDelete = () => {
        if (!deletingUser) {
            return;
        }
        router.delete(`/superadmin/users/${deletingUser.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeletingUser(null),
        });
    };

    const toggleCategory = (cat) => {
        setDisabledCategories((prev) =>
            prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
        );
    };

    return (
        <>
            <Head title="Superadmin Dashboard" />

            <AdminLayout
                user={auth?.user}
                activeSection={activeSection}
                onSelectSection={setActiveSection}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
            >
                {({ lang }) => (
                    <div className="space-y-6">
                        {/* OVERVIEW SECTION */}
                        {activeSection === 'overview' && (
                            <>
                                {/* Real Database Summary Strip */}
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                    <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                                        <p className="text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                            {lang === 'id'
                                                ? 'Total Pengguna (MySQL)'
                                                : 'Total Users (MySQL)'}
                                        </p>
                                        <p className="mt-2 font-display text-3xl font-bold">
                                            {stats.totalUsers}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                                        <p className="text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                            Superadmin
                                        </p>
                                        <p className="mt-2 font-display text-3xl font-bold text-td-blue dark:text-td-blue-bright">
                                            {stats.superadminCount}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                                        <p className="text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                            {lang === 'id'
                                                ? 'Kategori Aktif'
                                                : 'Active Categories'}
                                        </p>
                                        <p className="mt-2 font-display text-3xl font-bold">
                                            {stats.categoriesCount}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                                        <p className="text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                            {lang === 'id'
                                                ? 'Format Didukung'
                                                : 'Supported Formats'}
                                        </p>
                                        <p className="mt-2 font-display text-3xl font-bold">
                                            .blend
                                        </p>
                                    </div>
                                </div>

                                {/* Middle Asymmetric Row: Bar Chart + Role Distribution & Quick Actions */}
                                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                                    <RegistrationsBarChart
                                        data={registrationsByDay}
                                        lang={lang}
                                    />

                                    <section className="flex flex-col justify-between rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed lg:col-span-4">
                                        <div>
                                            <h2 className="text-base font-bold text-td-canvas dark:text-td-ink">
                                                {lang === 'id'
                                                    ? 'Distribusi Akun'
                                                    : 'Account Distribution'}
                                            </h2>
                                            <p className="mt-0.5 text-xs text-td-steel dark:text-td-text">
                                                {lang === 'id'
                                                    ? 'Perbandingan role pengguna di database.'
                                                    : 'User role breakdown in MySQL.'}
                                            </p>

                                            <div className="mt-5 space-y-4">
                                                <div>
                                                    <div className="flex items-center justify-between text-xs font-semibold">
                                                        <span>
                                                            {lang === 'id'
                                                                ? 'Pengguna Biasa'
                                                                : 'Regular Users'}
                                                        </span>
                                                        <span>
                                                            {
                                                                stats.regularUserCount
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EEF4FB] dark:bg-td-surface">
                                                        <div
                                                            className="h-full rounded-full bg-td-blue"
                                                            style={{
                                                                width: `${
                                                                    stats.totalUsers >
                                                                    0
                                                                        ? Math.round(
                                                                              (stats.regularUserCount /
                                                                                  stats.totalUsers) *
                                                                                  100,
                                                                          )
                                                                        : 0
                                                                }%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="flex items-center justify-between text-xs font-semibold">
                                                        <span>Superadmin</span>
                                                        <span>
                                                            {
                                                                stats.superadminCount
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EEF4FB] dark:bg-td-surface">
                                                        <div
                                                            className="h-full rounded-full bg-td-blue-bright"
                                                            style={{
                                                                width: `${
                                                                    stats.totalUsers >
                                                                    0
                                                                        ? Math.round(
                                                                              (stats.superadminCount /
                                                                                  stats.totalUsers) *
                                                                                  100,
                                                                          )
                                                                        : 0
                                                                }%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-6 space-y-2 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setActiveSection('users')
                                                }
                                                className="flex min-h-10 w-full cursor-pointer items-center justify-between rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3.5 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue hover:bg-[#EEF5FC] dark:border-td-steel/50 dark:bg-td-canvas/60 dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:bg-td-surface"
                                            >
                                                <span>
                                                    {lang === 'id'
                                                        ? 'Kelola Pengguna'
                                                        : 'Manage Users'}
                                                </span>
                                                <span aria-hidden="true">
                                                    &rarr;
                                                </span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setActiveSection('models')
                                                }
                                                className="flex min-h-10 w-full cursor-pointer items-center justify-between rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3.5 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue hover:bg-[#EEF5FC] dark:border-td-steel/50 dark:bg-td-canvas/60 dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:bg-td-surface"
                                            >
                                                <span>
                                                    {lang === 'id'
                                                        ? 'Kelola Model 3D'
                                                        : 'Manage 3D Models'}
                                                </span>
                                                <span aria-hidden="true">
                                                    &rarr;
                                                </span>
                                            </button>
                                        </div>
                                    </section>
                                </div>

                                {/* Recent Users Table directly from MySQL */}
                                <section className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white dark:border-td-surface dark:bg-td-recessed">
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE4F0] px-5 py-4 dark:border-td-surface">
                                        <div>
                                            <h2 className="text-base font-bold">
                                                {lang === 'id'
                                                    ? 'Pengguna Terdaftar Terbaru'
                                                    : 'Latest Registered Users'}
                                            </h2>
                                            <p className="text-xs text-td-steel dark:text-td-text">
                                                {lang === 'id'
                                                    ? 'Data langsung dari tabel users MySQL.'
                                                    : 'Live records from MySQL users table.'}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveSection('users')
                                            }
                                            className="cursor-pointer text-xs font-semibold text-td-blue hover:underline dark:text-td-blue-bright"
                                        >
                                            {lang === 'id'
                                                ? 'Kelola Semua'
                                                : 'Manage All'}
                                        </button>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead className="border-b border-[#DCE4F0] bg-[#F7F9FC] text-xs font-semibold text-td-steel dark:border-td-surface dark:bg-td-canvas/60 dark:text-td-text-soft">
                                                <tr>
                                                    <th className="px-5 py-3">
                                                        {lang === 'id'
                                                            ? 'Nama'
                                                            : 'Name'}
                                                    </th>
                                                    <th className="px-5 py-3">
                                                        Email
                                                    </th>
                                                    <th className="px-5 py-3">
                                                        {lang === 'id'
                                                            ? 'No. Telepon'
                                                            : 'Phone'}
                                                    </th>
                                                    <th className="px-5 py-3">
                                                        Role
                                                    </th>
                                                    <th className="px-5 py-3">
                                                        {lang === 'id'
                                                            ? 'Terdaftar'
                                                            : 'Joined'}
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[#EDF2F8] dark:divide-td-surface">
                                                {filteredUsers
                                                    .slice(0, 6)
                                                    .map((item) => (
                                                        <tr
                                                            key={item.id}
                                                            className="hover:bg-[#F7F9FC] dark:hover:bg-td-surface/40"
                                                        >
                                                            <td className="px-5 py-3.5 font-semibold">
                                                                {item.name}
                                                            </td>
                                                            <td className="px-5 py-3.5 text-td-steel dark:text-td-text">
                                                                {item.email}
                                                            </td>
                                                            <td className="px-5 py-3.5 text-td-steel dark:text-td-text">
                                                                {item.phone ||
                                                                    '-'}
                                                            </td>
                                                            <td className="px-5 py-3.5">
                                                                <span
                                                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                                        item.role ===
                                                                        'superadmin'
                                                                            ? 'bg-td-blue-bright text-td-canvas'
                                                                            : 'bg-[#EEF4FB] text-td-canvas dark:bg-td-surface dark:text-td-ink'
                                                                    }`}
                                                                >
                                                                    {item.role}
                                                                </span>
                                                            </td>
                                                            <td className="px-5 py-3.5 text-xs text-td-steel dark:text-td-text-soft">
                                                                {item.joined_at}
                                                            </td>
                                                        </tr>
                                                    ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            </>
                        )}

                        {/* MODELS 3D SECTION */}
                        {activeSection === 'models' && (
                            <ModelsManager
                                initialModels={threeDModels}
                                categories={categories}
                                lang={lang}
                            />
                        )}

                        {/* USERS SECTION */}
                        {activeSection === 'users' && (
                            <div className="space-y-4">
                                {flash?.status && (
                                    <div
                                        role="status"
                                        className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] px-4 py-3 text-xs font-semibold text-[#166534] dark:border-[#166534] dark:bg-[#12261C] dark:text-[#BBF7D0]"
                                    >
                                        {flash.status}
                                    </div>
                                )}

                                {errors?.delete && (
                                    <div
                                        role="alert"
                                        className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B] dark:border-[#991B1B] dark:bg-[#2A171B] dark:text-[#FCA5A5]"
                                    >
                                        {errors.delete}
                                    </div>
                                )}

                                {/* Clean Page Header above Table Card */}
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div className="flex items-center gap-2.5">
                                        <h2 className="font-display text-lg font-bold sm:text-xl">
                                            {lang === 'id'
                                                ? 'Kelola Pengguna'
                                                : 'Manage Users'}
                                        </h2>
                                        <span className="rounded-full bg-[#EEF4FB] px-2.5 py-0.5 text-xs font-semibold text-td-canvas dark:bg-td-surface dark:text-td-ink">
                                            {filteredUsers.length}
                                        </span>
                                    </div>

                                    <Link
                                        href="/superadmin/users/create"
                                        className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright px-5 text-xs font-semibold text-td-canvas shadow-xs transition-all duration-150 hover:bg-[#5BA3E0] active:scale-[0.98]"
                                    >
                                        {lang === 'id'
                                            ? 'Tambah Akun'
                                            : 'Add Account'}
                                    </Link>
                                </div>

                                <section className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white dark:border-td-surface dark:bg-td-recessed">
                                    {/* Clean Filter Bar inside Table Card */}
                                    <div className="flex flex-col gap-3 border-b border-[#DCE4F0] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-td-surface">
                                        <div className="relative w-full sm:max-w-xs">
                                            <span
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-td-slate-mid dark:text-td-text-soft"
                                            >
                                                <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
                                                    <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
                                                    <path d="M13.8 13.8L17.5 17.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                                </svg>
                                            </span>
                                            <input
                                                type="search"
                                                value={searchQuery}
                                                onChange={(e) =>
                                                    setSearchQuery(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={
                                                    lang === 'id'
                                                        ? 'Cari nama, email, telepon...'
                                                        : 'Search name, email, phone...'
                                                }
                                                aria-label={
                                                    lang === 'id'
                                                        ? 'Cari pengguna'
                                                        : 'Search users'
                                                }
                                                className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] pr-3 pl-9 text-xs font-medium text-td-canvas placeholder:text-td-slate-mid focus:border-td-blue focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-blue-bright dark:focus:bg-td-canvas"
                                            />
                                        </div>

                                        <div className="inline-flex h-10 w-fit items-center rounded-xl bg-[#F4F7FB] p-1 dark:bg-td-canvas">
                                            {['all', 'superadmin', 'user'].map(
                                                (role) => (
                                                    <button
                                                        key={role}
                                                        type="button"
                                                        onClick={() =>
                                                            setRoleFilter(role)
                                                        }
                                                        className={`h-8 cursor-pointer rounded-lg px-3.5 text-xs font-semibold capitalize transition-colors ${
                                                            roleFilter === role
                                                                ? 'bg-white text-td-canvas shadow-xs dark:bg-td-surface dark:text-td-ink'
                                                                : 'text-td-steel hover:text-td-canvas dark:text-td-text dark:hover:text-td-ink'
                                                        }`}
                                                    >
                                                        {role}
                                                    </button>
                                                ),
                                            )}
                                        </div>
                                    </div>

                                    {paginatedUsers.length > 0 ? (
                                        <>
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left text-sm">
                                                    <thead className="border-b border-[#DCE4F0] bg-[#F7F9FC] text-xs font-semibold text-td-steel dark:border-td-surface dark:bg-td-canvas/60 dark:text-td-text-soft">
                                                        <tr>
                                                            <th className="px-5 py-3">
                                                                {lang === 'id'
                                                                    ? 'Pengguna'
                                                                    : 'User'}
                                                            </th>
                                                            <th className="px-5 py-3">
                                                                {lang === 'id'
                                                                    ? 'No. Telepon'
                                                                    : 'Phone'}
                                                            </th>
                                                            <th className="px-5 py-3">
                                                                Role
                                                            </th>
                                                            <th className="px-5 py-3">
                                                                {lang === 'id'
                                                                    ? 'Terdaftar'
                                                                    : 'Joined'}
                                                            </th>
                                                            <th className="px-5 py-3 text-right">
                                                                {lang === 'id'
                                                                    ? 'Aksi'
                                                                    : 'Actions'}
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-[#EDF2F8] dark:divide-td-surface">
                                                        {paginatedUsers.map(
                                                            (item) => {
                                                        const isSelf =
                                                            item.id ===
                                                            auth?.user?.id;
                                                        return (
                                                            <tr
                                                                key={item.id}
                                                                className="hover:bg-[#F7F9FC] dark:hover:bg-td-surface/40"
                                                            >
                                                                <td className="px-5 py-3.5">
                                                                    <div className="flex items-center gap-3">
                                                                        <span
                                                                            aria-hidden="true"
                                                                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FB] text-xs font-bold text-td-canvas dark:bg-td-surface dark:text-td-ink"
                                                                        >
                                                                            {item.name
                                                                                .charAt(
                                                                                    0,
                                                                                )
                                                                                .toUpperCase()}
                                                                        </span>
                                                                        <div className="min-w-0">
                                                                            <p className="truncate font-semibold">
                                                                                {
                                                                                    item.name
                                                                                }
                                                                            </p>
                                                                            <p className="truncate text-xs text-td-steel dark:text-td-text-soft">
                                                                                {
                                                                                    item.email
                                                                                }
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td className="px-5 py-3.5 text-td-steel dark:text-td-text">
                                                                    {item.phone ||
                                                                        '-'}
                                                                </td>
                                                                <td className="px-5 py-3.5">
                                                                    <span
                                                                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                                            item.role ===
                                                                            'superadmin'
                                                                                ? 'bg-td-blue-bright text-td-canvas'
                                                                                : 'bg-[#EEF4FB] text-td-canvas dark:bg-td-surface dark:text-td-ink'
                                                                        }`}
                                                                    >
                                                                        {
                                                                            item.role
                                                                        }
                                                                    </span>
                                                                </td>
                                                                <td className="px-5 py-3.5 text-xs text-td-steel dark:text-td-text-soft">
                                                                    {
                                                                        item.joined_at
                                                                    }
                                                                </td>
                                                                <td className="px-5 py-3.5 text-right">
                                                                    <div className="inline-flex items-center justify-end gap-1.5">
                                                                        <Link
                                                                            href={`/superadmin/users/${item.id}/edit`}
                                                                            className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#DCE4F0] bg-white px-3 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                                                                        >
                                                                            {lang ===
                                                                            'id'
                                                                                ? 'Edit'
                                                                                : 'Edit'}
                                                                        </Link>
                                                                        <button
                                                                            type="button"
                                                                            disabled={
                                                                                isSelf
                                                                            }
                                                                            onClick={() =>
                                                                                setDeletingUser(
                                                                                    item,
                                                                                )
                                                                            }
                                                                            title={
                                                                                isSelf
                                                                                    ? 'Akun aktif'
                                                                                    : undefined
                                                                            }
                                                                            className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#DCE4F0] bg-white px-3 text-xs font-semibold text-td-steel transition-colors hover:border-[#FCA5A5] hover:text-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-40 dark:border-td-steel/60 dark:bg-td-surface dark:text-td-text dark:hover:border-[#991B1B] dark:hover:text-[#FCA5A5]"
                                                                        >
                                                                            {lang ===
                                                                            'id'
                                                                                ? 'Hapus'
                                                                                : 'Delete'}
                                                                        </button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                    </tbody>
                                                </table>
                                            </div>

                                            <Pagination
                                                currentPage={safeUsersPage}
                                                totalPages={totalUserPages}
                                                totalItems={
                                                    filteredUsers.length
                                                }
                                                itemsPerPage={USERS_PER_PAGE}
                                                onPageChange={setUsersPage}
                                                lang={lang}
                                                alwaysShow
                                                itemLabel={
                                                    lang === 'id'
                                                        ? 'pengguna'
                                                        : 'users'
                                                }
                                                className="border-t border-[#DCE4F0] px-4 py-4 sm:px-5 dark:border-td-surface"
                                            />
                                        </>
                                    ) : (
                                        <div className="px-6 py-12 text-center">
                                            <p className="text-sm font-semibold">
                                                {lang === 'id'
                                                    ? 'Tidak ada pengguna yang cocok.'
                                                    : 'No matching users found.'}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSearchQuery('');
                                                    setRoleFilter('all');
                                                }}
                                                className="mt-3 inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-[#C5D3E6] bg-[#F4F7FB] px-4 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                                            >
                                                {lang === 'id'
                                                    ? 'Reset Pencarian'
                                                    : 'Reset Search'}
                                            </button>
                                        </div>
                                    )}
                                </section>
                            </div>
                        )}

                        {/* PAYMENTS / WITHDRAW / TRANSACTIONS SECTIONS */}
                        {(activeSection === 'payments' ||
                            activeSection === 'withdraw' ||
                            activeSection === 'transactions') && (
                            <PaymentsManager
                                view={
                                    activeSection === 'withdraw'
                                        ? 'withdraw'
                                        : activeSection === 'transactions'
                                          ? 'orders'
                                          : 'channels'
                                }
                                orders={orders}
                                paymentStats={paymentStats}
                                zannpayConfig={zannpayConfig}
                                initialChannels={paymentChannels}
                                initialAccounts={zannpayAccounts}
                                initialWithdrawals={zannpayWithdrawals}
                                searchQuery={searchQuery}
                                lang={lang}
                            />
                        )}

                        {/* FINANCE SECTION */}
                        {activeSection === 'finance' && (
                            <FinanceManager
                                financeData={financeData}
                                searchQuery={searchQuery}
                                lang={lang}
                            />
                        )}

                        {/* CATEGORIES SECTION */}
                        {activeSection === 'categories' && (
                            <CategoriesManager
                                categories={categories}
                                searchQuery={searchQuery}
                                onSearchChange={setSearchQuery}
                                lang={lang}
                            />
                        )}

                        {/* PROMO SECTION */}
                        {activeSection === 'promo' && (
                            <PromoManager
                                promotions={promotions}
                                lang={lang}
                            />
                        )}

                        {/* PAGES SECTION */}
                        {activeSection === 'pages' && (
                            <PagesManager
                                pageContents={pageContents}
                                lang={lang}
                            />
                        )}

                        {/* SETTINGS SECTION */}
                        {activeSection === 'settings' && (
                            <SettingsManager
                                siteSettings={siteSettings}
                                systemDiagnostics={systemDiagnostics}
                                user={auth?.user}
                                lang={lang}
                            />
                        )}
                    </div>
                )}
            </AdminLayout>

            <ConfirmDeleteModal
                isOpen={Boolean(deletingUser)}
                title="Hapus Akun Pengguna?"
                itemName={deletingUser?.name || ''}
                itemMeta={deletingUser?.email || ''}
                description="Akun pengguna ini akan dihapus permanen dari database MySQL."
                confirmLabel="Ya, Hapus"
                cancelLabel="Batal"
                onConfirm={handleConfirmDelete}
                onClose={() => setDeletingUser(null)}
            />
        </>
    );
}
