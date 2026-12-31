import { router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import Pagination from '../Pagination';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const ITEMS_PER_PAGE = 10;

const INCOME_CATEGORIES = [
    'Penjualan Manual',
    'Custom Order 3D',
    'Sponsor & Kerja Sama',
    'Top Up Kas',
    'Lainnya',
];

const EXPENSE_CATEGORIES = [
    'Hosting & Server',
    'Domain & Cloud',
    'Operasional',
    'Marketing & Iklan',
    'Software & Lisensi',
    'Fee Kreator',
    'Lainnya',
];

function formatIdr(value) {
    const num = Number(value) || 0;
    const abs = Math.abs(Math.round(num));
    const formatted = abs.toLocaleString('id-ID');
    return num < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

function formatThousandsInput(raw) {
    const digits = String(raw || '').replace(/[^\d]/g, '');
    if (!digits) {
        return '';
    }
    return Number(digits).toLocaleString('id-ID');
}

function todayIsoDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function CashflowBarChart({ series, lang }) {
    const [hoveredIndex, setHoveredIndex] = useState(null);
    const maxAmount = Math.max(
        1,
        ...series.flatMap((m) => [m.income || 0, m.expense || 0]),
    );

    const activeMonth =
        hoveredIndex !== null ? series[hoveredIndex] : series[series.length - 1];

    return (
        <section className="flex flex-col justify-between rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed lg:col-span-7 xl:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="text-base font-bold text-td-canvas dark:text-td-ink">
                        {lang === 'id'
                            ? 'Arus Kas 6 Bulan Terakhir'
                            : '6-Month Cashflow'}
                    </h3>
                    <p className="mt-0.5 text-xs text-td-steel dark:text-td-text">
                        {lang === 'id'
                            ? 'Perbandingan uang masuk & uang keluar per bulan (otomatis + manual).'
                            : 'Monthly incoming vs outgoing funds (automatic + manual).'}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-td-canvas dark:text-td-ink">
                        <span className="h-2.5 w-2.5 rounded-xs bg-td-canvas dark:bg-td-ink" />
                        {lang === 'id' ? 'Masuk' : 'Income'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-td-steel dark:text-td-text-soft">
                        <span className="h-2.5 w-2.5 rounded-xs bg-[#CBD5E1] dark:bg-td-steel" />
                        {lang === 'id' ? 'Keluar' : 'Expense'}
                    </span>
                </div>
            </div>

            {/* Active / Hovered Month Strip */}
            {activeMonth && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDF2F8] bg-[#F8FAFD] px-3.5 py-2.5 text-xs dark:border-td-surface dark:bg-td-canvas/60">
                    <span className="font-bold text-td-canvas dark:text-td-ink">
                        {activeMonth.label}
                    </span>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="text-td-steel dark:text-td-text">
                            {lang === 'id' ? 'Masuk:' : 'In:'}{' '}
                            <strong className="font-mono text-td-canvas dark:text-td-ink">
                                {formatIdr(activeMonth.income)}
                            </strong>
                        </span>
                        <span className="text-td-steel dark:text-td-text">
                            {lang === 'id' ? 'Keluar:' : 'Out:'}{' '}
                            <strong className="font-mono text-td-canvas dark:text-td-ink">
                                {formatIdr(activeMonth.expense)}
                            </strong>
                        </span>
                        <span className="text-td-steel dark:text-td-text">
                            {lang === 'id' ? 'Bersih:' : 'Net:'}{' '}
                            <strong className="font-mono text-td-canvas dark:text-td-ink">
                                {formatIdr(activeMonth.net)}
                            </strong>
                        </span>
                    </div>
                </div>
            )}

            {/* Grouped Bars */}
            <div className="mt-6">
                <div className="grid h-48 grid-cols-6 items-end gap-2 border-b border-[#DCE4F0] pb-3 sm:h-52 sm:gap-4 dark:border-td-surface">
                    {series.map((item, idx) => {
                        const inPct =
                            item.income === 0
                                ? 4
                                : Math.max(
                                      10,
                                      Math.round((item.income / maxAmount) * 100),
                                  );
                        const outPct =
                            item.expense === 0
                                ? 4
                                : Math.max(
                                      10,
                                      Math.round((item.expense / maxAmount) * 100),
                                  );
                        const isActive = hoveredIndex === idx || (hoveredIndex === null && item.isCurrent);

                        return (
                            <div
                                key={item.month}
                                onMouseEnter={() => setHoveredIndex(idx)}
                                onMouseLeave={() => setHoveredIndex(null)}
                                className="flex h-full cursor-pointer items-end justify-center gap-1 sm:gap-1.5"
                            >
                                <div
                                    title={`${item.label} · Masuk: ${formatIdr(item.income)}`}
                                    className={`w-full max-w-[22px] rounded-t-md transition-all duration-200 ${
                                        item.income === 0
                                            ? 'bg-[#EDF2F8] dark:bg-td-surface/60'
                                            : isActive
                                              ? 'bg-td-canvas dark:bg-td-ink'
                                              : 'bg-td-canvas/75 hover:bg-td-canvas dark:bg-td-ink/75 dark:hover:bg-td-ink'
                                    }`}
                                    style={{ height: `${inPct}%` }}
                                />
                                <div
                                    title={`${item.label} · Keluar: ${formatIdr(item.expense)}`}
                                    className={`w-full max-w-[22px] rounded-t-md transition-all duration-200 ${
                                        item.expense === 0
                                            ? 'bg-[#EDF2F8] dark:bg-td-surface/60'
                                            : isActive
                                              ? 'bg-[#94A3B8] dark:bg-td-steel'
                                              : 'bg-[#CBD5E1] hover:bg-[#94A3B8] dark:bg-td-steel/70 dark:hover:bg-td-steel'
                                    }`}
                                    style={{ height: `${outPct}%` }}
                                />
                            </div>
                        );
                    })}
                </div>

                <div className="mt-2.5 grid grid-cols-6 gap-2 text-center sm:gap-4">
                    {series.map((item, idx) => (
                        <span
                            key={`m-${item.month}`}
                            className={`text-[11px] font-semibold ${
                                hoveredIndex === idx || item.isCurrent
                                    ? 'text-td-canvas dark:text-td-ink'
                                    : 'text-td-steel dark:text-td-text-soft'
                            }`}
                        >
                            {item.shortLabel}
                        </span>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default function FinanceManager({
    financeData = {},
    searchQuery = '',
    lang = 'id',
}) {
    const { flash } = usePage().props;
    const summary = financeData.summary ?? {
        totalIncome: 0,
        totalExpense: 0,
        netBalance: 0,
        autoIncome: 0,
        manualIncome: 0,
        autoExpense: 0,
        manualExpense: 0,
        monthIncome: 0,
        monthExpense: 0,
        monthNet: 0,
        incomeCount: 0,
        expenseCount: 0,
        totalCount: 0,
    };
    const monthlySeries = financeData.monthlySeries ?? [];
    const ledger = financeData.ledger ?? [];

    const [typeFilter, setTypeFilter] = useState('all');
    const [sourceFilter, setSourceFilter] = useState('all');
    const [monthFilter, setMonthFilter] = useState('all');
    const [localSearch, setLocalSearch] = useState('');
    const [page, setPage] = useState(1);
    const [deletingItem, setDeletingItem] = useState(null);
    const [amountDisplay, setAmountDisplay] = useState('');

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            type: 'expense',
            category: EXPENSE_CATEGORIES[0],
            title: '',
            amount: '',
            entry_date: todayIsoDate(),
            notes: '',
        });

    useEffect(() => {
        setPage(1);
    }, [typeFilter, sourceFilter, monthFilter, localSearch, searchQuery]);

    const availableMonths = useMemo(() => {
        const set = new Set();
        ledger.forEach((row) => {
            if (row.entry_date && row.entry_date.length >= 7) {
                set.add(row.entry_date.slice(0, 7));
            }
        });
        return Array.from(set).sort((a, b) => b.localeCompare(a));
    }, [ledger]);

    const filteredLedger = useMemo(() => {
        const q = (localSearch || searchQuery || '').trim().toLowerCase();
        return ledger.filter((row) => {
            if (typeFilter !== 'all' && row.type !== typeFilter) {
                return false;
            }
            if (sourceFilter === 'auto' && row.source === 'manual') {
                return false;
            }
            if (sourceFilter === 'manual' && row.source !== 'manual') {
                return false;
            }
            if (
                monthFilter !== 'all' &&
                !String(row.entry_date || '').startsWith(monthFilter)
            ) {
                return false;
            }
            if (q) {
                const hay = [
                    row.title,
                    row.category,
                    row.reference_code,
                    row.notes,
                    row.display_date,
                ]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();
                return hay.includes(q);
            }
            return true;
        });
    }, [ledger, typeFilter, sourceFilter, monthFilter, localSearch, searchQuery]);

    const filteredTotals = useMemo(() => {
        let inc = 0;
        let exp = 0;
        filteredLedger.forEach((row) => {
            if (row.type === 'income') {
                inc += Number(row.amount) || 0;
            } else {
                exp += Number(row.amount) || 0;
            }
        });
        return { income: inc, expense: exp, net: inc - exp };
    }, [filteredLedger]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredLedger.length / ITEMS_PER_PAGE),
    );
    const safePage = Math.min(page, totalPages);
    const paginatedLedger = filteredLedger.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE,
    );

    const categoryOptions =
        data.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

    const handleTypeSwitch = (nextType) => {
        const nextList =
            nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
        setData((prev) => ({
            ...prev,
            type: nextType,
            category: nextList.includes(prev.category)
                ? prev.category
                : nextList[0],
        }));
        clearErrors('type', 'category');
    };

    const handleAmountChange = (e) => {
        const digits = e.target.value.replace(/[^\d]/g, '');
        setAmountDisplay(formatThousandsInput(digits));
        setData('amount', digits ? Number(digits) : '');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/superadmin/finance', {
            preserveScroll: true,
            onSuccess: () => {
                reset('title', 'amount', 'notes');
                setAmountDisplay('');
            },
        });
    };

    const handleConfirmDelete = () => {
        if (!deletingItem?.entry_id) {
            return;
        }
        router.delete(`/superadmin/finance/${deletingItem.entry_id}`, {
            preserveScroll: true,
            onSuccess: () => setDeletingItem(null),
        });
    };

    const handleExportCsv = () => {
        if (filteredLedger.length === 0) {
            return;
        }
        const headers = [
            'Tanggal',
            'Kode Referensi',
            'Jenis',
            'Sumber',
            'Kategori',
            'Keterangan',
            'Nominal (IDR)',
            'Catatan',
        ];
        const escapeCell = (val) => {
            const s = String(val ?? '').replace(/"/g, '""');
            return `"${s}"`;
        };
        const rows = filteredLedger.map((r) => [
            r.entry_date,
            r.reference_code,
            r.type === 'income' ? 'Uang Masuk' : 'Uang Keluar',
            r.source === 'manual' ? 'Manual' : r.source === 'order' ? 'Order Otomatis' : 'Tarik Dana',
            r.category,
            r.title,
            r.type === 'income' ? r.amount : -r.amount,
            r.notes || '',
        ]);
        const csv = [headers, ...rows]
            .map((line) => line.map(escapeCell).join(','))
            .join('\n');
        const blob = new Blob(['\uFEFF' + csv], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `laporan-keuangan-${todayIsoDate()}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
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

            {/* Page Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2.5">
                        <h2 className="font-display text-lg font-bold tracking-tight text-td-canvas sm:text-xl dark:text-td-ink">
                            {lang === 'id'
                                ? 'Laporan Keuangan'
                                : 'Finance & Cashflow'}
                        </h2>
                        <span className="rounded-full bg-[#EEF4FB] px-2.5 py-0.5 text-xs font-semibold text-td-canvas dark:bg-td-surface dark:text-td-ink">
                            {summary.totalCount}
                        </span>
                    </div>
                    <p className="mt-0.5 text-xs text-td-steel dark:text-td-text">
                        {lang === 'id'
                            ? 'Pantau uang masuk dari penjualan & pemasukan manual, serta uang keluar dari penarikan saldo & operasional.'
                            : 'Track incoming sales & manual income alongside withdrawals & operational expenses.'}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={filteredLedger.length === 0}
                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#DCE4F0] bg-white px-4 text-xs font-semibold text-td-canvas transition-colors hover:border-td-canvas disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto dark:border-td-steel/60 dark:bg-td-recessed dark:text-td-ink dark:hover:border-td-ink"
                >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                            d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                    {lang === 'id' ? 'Unduh CSV' : 'Export CSV'}
                </button>
            </div>

            {/* 4-Card Responsive KPI Strip (1 col mobile -> 2 col tablet -> 4 col laptop/monitor) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-td-steel dark:text-td-text-soft">
                            {lang === 'id' ? 'Saldo Bersih' : 'Net Balance'}
                        </p>
                        <span className="rounded-md border border-[#DCE4F0] bg-[#F8FAFD] px-2 py-0.5 text-[10px] font-bold tracking-wide text-td-steel uppercase dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft">
                            Net
                        </span>
                    </div>
                    <p className="mt-2.5 truncate font-display text-2xl font-bold tracking-tight text-td-canvas sm:text-3xl dark:text-td-ink">
                        {formatIdr(summary.netBalance)}
                    </p>
                    <p className="mt-1.5 text-[11px] text-td-steel dark:text-td-text-soft">
                        {lang === 'id' ? 'Bulan ini:' : 'This month:'}{' '}
                        <span className="font-semibold text-td-canvas dark:text-td-ink">
                            {formatIdr(summary.monthNet)}
                        </span>
                    </p>
                </div>

                <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-td-steel dark:text-td-text-soft">
                            {lang === 'id' ? 'Total Uang Masuk' : 'Total Income'}
                        </p>
                        <span className="rounded-md bg-td-canvas px-2 py-0.5 text-[10px] font-bold text-white dark:bg-td-ink dark:text-td-canvas">
                            + {summary.incomeCount}
                        </span>
                    </div>
                    <p className="mt-2.5 truncate font-display text-2xl font-bold tracking-tight text-td-canvas sm:text-3xl dark:text-td-ink">
                        {formatIdr(summary.totalIncome)}
                    </p>
                    <p className="mt-1.5 text-[11px] text-td-steel dark:text-td-text-soft">
                        {lang === 'id' ? 'Order:' : 'Orders:'}{' '}
                        <span className="font-semibold text-td-canvas dark:text-td-ink">
                            {formatIdr(summary.autoIncome)}
                        </span>{' '}
                        · Manual:{' '}
                        <span className="font-semibold text-td-canvas dark:text-td-ink">
                            {formatIdr(summary.manualIncome)}
                        </span>
                    </p>
                </div>

                <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-td-steel dark:text-td-text-soft">
                            {lang === 'id' ? 'Total Uang Keluar' : 'Total Expense'}
                        </p>
                        <span className="rounded-md border border-[#DCE4F0] bg-[#F4F7FB] px-2 py-0.5 text-[10px] font-bold text-td-canvas dark:border-td-steel/50 dark:bg-td-surface dark:text-td-ink">
                            − {summary.expenseCount}
                        </span>
                    </div>
                    <p className="mt-2.5 truncate font-display text-2xl font-bold tracking-tight text-td-canvas sm:text-3xl dark:text-td-ink">
                        {formatIdr(summary.totalExpense)}
                    </p>
                    <p className="mt-1.5 text-[11px] text-td-steel dark:text-td-text-soft">
                        {lang === 'id' ? 'Tarik Dana:' : 'Withdraw:'}{' '}
                        <span className="font-semibold text-td-canvas dark:text-td-ink">
                            {formatIdr(summary.autoExpense)}
                        </span>{' '}
                        · Manual:{' '}
                        <span className="font-semibold text-td-canvas dark:text-td-ink">
                            {formatIdr(summary.manualExpense)}
                        </span>
                    </p>
                </div>

                <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-td-steel dark:text-td-text-soft">
                            {lang === 'id' ? 'Arus Kas Bulan Ini' : 'This Month'}
                        </p>
                        <span className="rounded-md border border-[#DCE4F0] bg-[#F8FAFD] px-2 py-0.5 text-[10px] font-bold text-td-steel dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft">
                            MTD
                        </span>
                    </div>
                    <div className="mt-2.5 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-td-steel dark:text-td-text-soft">
                                {lang === 'id' ? 'Masuk' : 'Income'}
                            </span>
                            <span className="font-mono font-bold text-td-canvas dark:text-td-ink">
                                +{formatIdr(summary.monthIncome)}
                            </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-td-steel dark:text-td-text-soft">
                                {lang === 'id' ? 'Keluar' : 'Expense'}
                            </span>
                            <span className="font-mono font-semibold text-td-steel dark:text-td-text">
                                −{formatIdr(summary.monthExpense)}
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-[#EDF2F8] pt-1.5 text-xs dark:border-td-surface">
                            <span className="font-semibold text-td-canvas dark:text-td-ink">
                                {lang === 'id' ? 'Selisih' : 'Net'}
                            </span>
                            <span className="font-mono font-bold text-td-canvas dark:text-td-ink">
                                {formatIdr(summary.monthNet)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Middle Row: 6-Month Chart + Quick Add Form (stacks on mobile/tablet, side-by-side on laptop/monitor) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <CashflowBarChart series={monthlySeries} lang={lang} />

                <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed lg:col-span-5 xl:col-span-4">
                    <div className="flex items-center justify-between gap-2">
                        <div>
                            <h3 className="text-base font-bold text-td-canvas dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Catat Arus Kas'
                                    : 'Record Cashflow'}
                            </h3>
                            <p className="mt-0.5 text-xs text-td-steel dark:text-td-text">
                                {lang === 'id'
                                    ? 'Tambahkan pemasukan atau pengeluaran manual.'
                                    : 'Add manual income or expense.'}
                            </p>
                        </div>
                    </div>

                    {/* Clean Segmented Toggle: Uang Masuk vs Uang Keluar */}
                    <div className="mt-4 grid grid-cols-2 rounded-xl bg-[#F4F7FB] p-1 dark:bg-td-canvas">
                        <button
                            type="button"
                            onClick={() => handleTypeSwitch('income')}
                            className={`h-9 cursor-pointer rounded-lg text-xs font-bold transition-colors ${
                                data.type === 'income'
                                    ? 'bg-td-canvas text-white shadow-xs dark:bg-td-ink dark:text-td-canvas'
                                    : 'text-td-steel hover:text-td-canvas dark:text-td-text dark:hover:text-td-ink'
                            }`}
                        >
                            + {lang === 'id' ? 'Uang Masuk' : 'Income'}
                        </button>
                        <button
                            type="button"
                            onClick={() => handleTypeSwitch('expense')}
                            className={`h-9 cursor-pointer rounded-lg text-xs font-bold transition-colors ${
                                data.type === 'expense'
                                    ? 'bg-td-canvas text-white shadow-xs dark:bg-td-ink dark:text-td-canvas'
                                    : 'text-td-steel hover:text-td-canvas dark:text-td-text dark:hover:text-td-ink'
                            }`}
                        >
                            − {lang === 'id' ? 'Uang Keluar' : 'Expense'}
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                        <div>
                            <label
                                htmlFor="fin-title"
                                className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                            >
                                {lang === 'id' ? 'Keterangan / Judul' : 'Title'}
                            </label>
                            <input
                                id="fin-title"
                                type="text"
                                required
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder={
                                    data.type === 'income'
                                        ? 'Contoh: Custom Order Model Gedung'
                                        : 'Contoh: Perpanjangan Hosting Rumahweb'
                                }
                                className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas placeholder:text-td-slate-mid focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-ink dark:focus:bg-td-canvas"
                            />
                            {errors.title && (
                                <p className="mt-1 text-[11px] font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="fin-amount"
                                    className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                >
                                    {lang === 'id' ? 'Nominal (Rp)' : 'Amount (IDR)'}
                                </label>
                                <div className="relative">
                                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-bold text-td-steel dark:text-td-text-soft">
                                        Rp
                                    </span>
                                    <input
                                        id="fin-amount"
                                        type="text"
                                        inputMode="numeric"
                                        required
                                        value={amountDisplay}
                                        onChange={handleAmountChange}
                                        placeholder="150.000"
                                        className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] pr-3 pl-9 font-mono text-xs font-semibold text-td-canvas placeholder:text-td-slate-mid focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-ink dark:focus:bg-td-canvas"
                                    />
                                </div>
                                {errors.amount && (
                                    <p className="mt-1 text-[11px] font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                        {errors.amount}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="fin-date"
                                    className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                                >
                                    {lang === 'id' ? 'Tanggal' : 'Date'}
                                </label>
                                <input
                                    id="fin-date"
                                    type="date"
                                    required
                                    value={data.entry_date}
                                    onChange={(e) =>
                                        setData('entry_date', e.target.value)
                                    }
                                    className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:focus:border-td-ink dark:focus:bg-td-canvas"
                                />
                                {errors.entry_date && (
                                    <p className="mt-1 text-[11px] font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                        {errors.entry_date}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="fin-category"
                                className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                            >
                                {lang === 'id' ? 'Kategori' : 'Category'}
                            </label>
                            <select
                                id="fin-category"
                                value={data.category}
                                onChange={(e) =>
                                    setData('category', e.target.value)
                                }
                                className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:focus:border-td-ink dark:focus:bg-td-canvas"
                            >
                                {categoryOptions.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="fin-notes"
                                className="mb-1 block text-xs font-semibold text-td-canvas dark:text-td-ink"
                            >
                                {lang === 'id'
                                    ? 'Catatan (Opsional)'
                                    : 'Notes (Optional)'}
                            </label>
                            <input
                                id="fin-notes"
                                type="text"
                                value={data.notes}
                                onChange={(e) =>
                                    setData('notes', e.target.value)
                                }
                                placeholder={
                                    lang === 'id'
                                        ? 'No. invoice, metode, atau detail singkat...'
                                        : 'Invoice ref, method, or brief detail...'
                                }
                                className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-medium text-td-canvas placeholder:text-td-slate-mid focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-ink dark:focus:bg-td-canvas"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-xl bg-td-canvas px-4 text-xs font-bold text-white transition-all hover:opacity-90 active:scale-[0.99] disabled:opacity-50 dark:bg-td-ink dark:text-td-canvas"
                        >
                            {processing
                                ? lang === 'id'
                                    ? 'Menyimpan...'
                                    : 'Saving...'
                                : data.type === 'income'
                                  ? lang === 'id'
                                      ? 'Simpan Uang Masuk'
                                      : 'Save Income'
                                  : lang === 'id'
                                    ? 'Simpan Uang Keluar'
                                    : 'Save Expense'}
                        </button>
                    </form>
                </section>
            </div>

            {/* Unified Ledger Card (Table on md+ / Cards on mobile) */}
            <section className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white dark:border-td-surface dark:bg-td-recessed">
                {/* Filter & Search Toolbar */}
                <div className="flex flex-col gap-3 border-b border-[#DCE4F0] p-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between dark:border-td-surface">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex h-10 items-center rounded-xl bg-[#F4F7FB] p-1 dark:bg-td-canvas">
                            {[
                                { id: 'all', label: lang === 'id' ? 'Semua' : 'All' },
                                { id: 'income', label: lang === 'id' ? 'Masuk' : 'Income' },
                                { id: 'expense', label: lang === 'id' ? 'Keluar' : 'Expense' },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setTypeFilter(tab.id)}
                                    className={`h-8 cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors ${
                                        typeFilter === tab.id
                                            ? 'bg-white text-td-canvas shadow-xs dark:bg-td-surface dark:text-td-ink'
                                            : 'text-td-steel hover:text-td-canvas dark:text-td-text dark:hover:text-td-ink'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <select
                            aria-label={lang === 'id' ? 'Filter sumber' : 'Filter source'}
                            value={sourceFilter}
                            onChange={(e) => setSourceFilter(e.target.value)}
                            className="h-10 rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-semibold text-td-canvas dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink"
                        >
                            <option value="all">
                                {lang === 'id' ? 'Semua Sumber' : 'All Sources'}
                            </option>
                            <option value="auto">
                                {lang === 'id' ? 'Otomatis (Order & WD)' : 'Automatic'}
                            </option>
                            <option value="manual">
                                {lang === 'id' ? 'Catatan Manual' : 'Manual'}
                            </option>
                        </select>

                        <select
                            aria-label={lang === 'id' ? 'Filter bulan' : 'Filter month'}
                            value={monthFilter}
                            onChange={(e) => setMonthFilter(e.target.value)}
                            className="h-10 rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-semibold text-td-canvas dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink"
                        >
                            <option value="all">
                                {lang === 'id' ? 'Semua Bulan' : 'All Months'}
                            </option>
                            {availableMonths.map((m) => (
                                <option key={m} value={m}>
                                    {m}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="relative w-full lg:max-w-xs">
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
                            value={localSearch}
                            onChange={(e) => setLocalSearch(e.target.value)}
                            placeholder={
                                lang === 'id'
                                    ? 'Cari keterangan, kode, kategori...'
                                    : 'Search title, code, category...'
                            }
                            className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F7F9FC] pr-3 pl-9 text-xs font-medium text-td-canvas placeholder:text-td-slate-mid focus:border-td-canvas focus:bg-white dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink dark:placeholder:text-td-text-soft dark:focus:border-td-ink dark:focus:bg-td-canvas"
                        />
                    </div>
                </div>

                {/* Filtered Subtotal Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF2F8] bg-[#F8FAFD] px-4 py-2.5 text-[11px] sm:px-5 dark:border-td-surface dark:bg-td-canvas/50">
                    <span className="font-semibold text-td-steel dark:text-td-text-soft">
                        {lang === 'id'
                            ? `Menampilkan ${filteredLedger.length} catatan`
                            : `Showing ${filteredLedger.length} records`}
                    </span>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="text-td-steel dark:text-td-text-soft">
                            {lang === 'id' ? 'Masuk:' : 'In:'}{' '}
                            <strong className="font-mono text-td-canvas dark:text-td-ink">
                                {formatIdr(filteredTotals.income)}
                            </strong>
                        </span>
                        <span className="text-td-steel dark:text-td-text-soft">
                            {lang === 'id' ? 'Keluar:' : 'Out:'}{' '}
                            <strong className="font-mono text-td-canvas dark:text-td-ink">
                                {formatIdr(filteredTotals.expense)}
                            </strong>
                        </span>
                        <span className="text-td-steel dark:text-td-text-soft">
                            {lang === 'id' ? 'Selisih:' : 'Net:'}{' '}
                            <strong className="font-mono text-td-canvas dark:text-td-ink">
                                {formatIdr(filteredTotals.net)}
                            </strong>
                        </span>
                    </div>
                </div>

                {paginatedLedger.length > 0 ? (
                    <>
                        {/* Mobile Card List (< md) */}
                        <div className="divide-y divide-[#EDF2F8] md:hidden dark:divide-td-surface">
                            {paginatedLedger.map((item) => (
                                <div key={item.uid} className="space-y-2 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span
                                                    className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                        item.type === 'income'
                                                            ? 'bg-td-canvas text-white dark:bg-td-ink dark:text-td-canvas'
                                                            : 'border border-[#DCE4F0] bg-[#F4F7FB] text-td-canvas dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink'
                                                    }`}
                                                >
                                                    {item.type === 'income'
                                                        ? lang === 'id'
                                                            ? 'Masuk'
                                                            : 'In'
                                                        : lang === 'id'
                                                          ? 'Keluar'
                                                          : 'Out'}
                                                </span>
                                                <span className="text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                                                    {item.category}
                                                </span>
                                            </div>
                                            <p className="mt-1 truncate text-sm font-bold text-td-canvas dark:text-td-ink">
                                                {item.title}
                                            </p>
                                        </div>
                                        <p className="shrink-0 font-mono text-sm font-bold text-td-canvas dark:text-td-ink">
                                            {item.type === 'income' ? '+' : '−'}
                                            {formatIdr(item.amount)}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 text-[11px] text-td-steel dark:text-td-text-soft">
                                        <span className="truncate font-mono">
                                            {item.display_date} · {item.reference_code}
                                        </span>
                                        {item.deletable ? (
                                            <button
                                                type="button"
                                                onClick={() => setDeletingItem(item)}
                                                className="shrink-0 cursor-pointer font-semibold text-td-steel hover:text-[#B91C1C] dark:text-td-text dark:hover:text-[#FCA5A5]"
                                            >
                                                {lang === 'id' ? 'Hapus' : 'Delete'}
                                            </button>
                                        ) : (
                                            <span className="shrink-0 rounded bg-[#F4F7FB] px-1.5 py-0.5 text-[10px] font-semibold dark:bg-td-surface">
                                                {lang === 'id' ? 'Otomatis' : 'Auto'}
                                            </span>
                                        )}
                                    </div>
                                    {item.notes && (
                                        <p className="text-[11px] text-td-steel dark:text-td-text-soft">
                                            {item.notes}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Desktop & Laptop Table (md+) */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-[#DCE4F0] bg-[#F7F9FC] text-xs font-semibold text-td-steel dark:border-td-surface dark:bg-td-canvas/60 dark:text-td-text-soft">
                                    <tr>
                                        <th className="px-5 py-3">
                                            {lang === 'id' ? 'Tanggal & Kode' : 'Date & Ref'}
                                        </th>
                                        <th className="px-5 py-3">
                                            {lang === 'id' ? 'Jenis' : 'Type'}
                                        </th>
                                        <th className="px-5 py-3">
                                            {lang === 'id' ? 'Keterangan' : 'Description'}
                                        </th>
                                        <th className="px-5 py-3">
                                            {lang === 'id' ? 'Kategori' : 'Category'}
                                        </th>
                                        <th className="px-5 py-3 text-right">
                                            {lang === 'id' ? 'Nominal' : 'Amount'}
                                        </th>
                                        <th className="px-5 py-3 text-right">
                                            {lang === 'id' ? 'Aksi' : 'Action'}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EDF2F8] dark:divide-td-surface">
                                    {paginatedLedger.map((item) => (
                                        <tr
                                            key={item.uid}
                                            className="transition-colors hover:bg-[#F7F9FC] dark:hover:bg-td-surface/40"
                                        >
                                            <td className="whitespace-nowrap px-5 py-3.5">
                                                <p className="text-xs font-semibold text-td-canvas dark:text-td-ink">
                                                    {item.display_date}
                                                </p>
                                                <p className="mt-0.5 font-mono text-[11px] text-td-steel dark:text-td-text-soft">
                                                    {item.reference_code}
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-3.5">
                                                <span
                                                    className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-bold ${
                                                        item.type === 'income'
                                                            ? 'bg-td-canvas text-white dark:bg-td-ink dark:text-td-canvas'
                                                            : 'border border-[#DCE4F0] bg-[#F4F7FB] text-td-canvas dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink'
                                                    }`}
                                                >
                                                    {item.type === 'income'
                                                        ? lang === 'id'
                                                            ? 'Uang Masuk'
                                                            : 'Income'
                                                        : lang === 'id'
                                                          ? 'Uang Keluar'
                                                          : 'Expense'}
                                                </span>
                                            </td>
                                            <td className="max-w-xs px-5 py-3.5 xl:max-w-md">
                                                <p className="truncate font-semibold text-td-canvas dark:text-td-ink">
                                                    {item.title}
                                                </p>
                                                {item.notes && (
                                                    <p className="mt-0.5 truncate text-xs text-td-steel dark:text-td-text-soft">
                                                        {item.notes}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-3.5">
                                                <p className="text-xs font-medium text-td-canvas dark:text-td-ink">
                                                    {item.category}
                                                </p>
                                                <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                    {item.source === 'manual'
                                                        ? 'Manual'
                                                        : item.source === 'order'
                                                          ? 'Otomatis · Order'
                                                          : 'Otomatis · ZannPay'}
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono text-sm font-bold text-td-canvas dark:text-td-ink">
                                                {item.type === 'income' ? '+' : '−'}
                                                {formatIdr(item.amount)}
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-3.5 text-right">
                                                {item.deletable ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeletingItem(item)
                                                        }
                                                        className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#DCE4F0] bg-white px-3 text-xs font-semibold text-td-steel transition-colors hover:border-[#FCA5A5] hover:text-[#B91C1C] dark:border-td-steel/60 dark:bg-td-surface dark:text-td-text dark:hover:border-[#991B1B] dark:hover:text-[#FCA5A5]"
                                                    >
                                                        {lang === 'id'
                                                            ? 'Hapus'
                                                            : 'Delete'}
                                                    </button>
                                                ) : (
                                                    <span className="inline-flex h-8 items-center rounded-lg bg-[#F4F7FB] px-2.5 text-[11px] font-semibold text-td-steel dark:bg-td-surface dark:text-td-text-soft">
                                                        {lang === 'id'
                                                            ? 'Tersinkron'
                                                            : 'Synced'}
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <Pagination
                            currentPage={safePage}
                            totalPages={totalPages}
                            totalItems={filteredLedger.length}
                            itemsPerPage={ITEMS_PER_PAGE}
                            onPageChange={setPage}
                            lang={lang}
                            alwaysShow
                            itemLabel={lang === 'id' ? 'catatan' : 'records'}
                            className="border-t border-[#DCE4F0] px-4 py-4 sm:px-5 dark:border-td-surface"
                        />
                    </>
                ) : (
                    <div className="px-6 py-12 text-center">
                        <p className="text-sm font-semibold text-td-canvas dark:text-td-ink">
                            {lang === 'id'
                                ? 'Belum ada catatan keuangan yang cocok.'
                                : 'No matching financial records.'}
                        </p>
                        <p className="mt-1 text-xs text-td-steel dark:text-td-text-soft">
                            {lang === 'id'
                                ? 'Catat uang masuk atau uang keluar lewat form di atas, atau ubah filter pencarian.'
                                : 'Record an income or expense above, or adjust your filters.'}
                        </p>
                    </div>
                )}
            </section>

            <ConfirmDeleteModal
                open={Boolean(deletingItem)}
                title={
                    lang === 'id'
                        ? 'Hapus Catatan Keuangan?'
                        : 'Delete Finance Record?'
                }
                itemName={deletingItem?.title}
                itemMeta={
                    deletingItem
                        ? `${deletingItem.reference_code} · ${formatIdr(deletingItem.amount)}`
                        : ''
                }
                description={
                    lang === 'id'
                        ? 'Catatan manual ini akan dihapus permanen dari laporan arus kas.'
                        : 'This manual record will be permanently removed from the cashflow report.'
                }
                confirmLabel={lang === 'id' ? 'Ya, Hapus' : 'Yes, Delete'}
                cancelLabel={lang === 'id' ? 'Batal' : 'Cancel'}
                onCancel={() => setDeletingItem(null)}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}
