import { Head, Link, router, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import Footer from '../Components/Footer';
import Navbar from '../Components/Navbar';
import { formatRupiah } from '../hooks/useCart';
import { useLocale } from '../hooks/useLocale';
import { useTheme } from '../hooks/useTheme';

const STATUS_META = {
    paid: {
        labelId: 'Dimiliki · Lunas',
        labelEn: 'Owned · Paid',
        badge: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] dark:border-[#14532D] dark:bg-[#0F291E] dark:text-[#4ADE80]',
    },
    pending: {
        labelId: 'Menunggu Bayar',
        labelEn: 'Awaiting Payment',
        badge: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] dark:border-[#78350F] dark:bg-[#2B1F0E] dark:text-[#FCD34D]',
    },
    expired: {
        labelId: 'Kedaluwarsa',
        labelEn: 'Expired',
        badge: 'border-[#DCE4F0] bg-[#F4F7FB] text-td-steel dark:border-td-surface dark:bg-td-surface dark:text-td-text-soft',
    },
    cancelled: {
        labelId: 'Dibatalkan',
        labelEn: 'Cancelled',
        badge: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]',
    },
    failed: {
        labelId: 'Gagal',
        labelEn: 'Failed',
        badge: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]',
    },
};

function formatMethodLabel(method, amount, lang) {
    if (method === 'free' || Number(amount) <= 0) {
        return lang === 'id' ? 'Klaim Gratis' : 'Free Claim';
    }
    const map = {
        qris: 'QRIS',
        va: 'Virtual Account',
        ewallet: 'E-Wallet',
        retail: 'Gerai Retail',
        card: lang === 'id' ? 'Kartu' : 'Card',
    };
    return map[method] || String(method || '-').toUpperCase();
}

export default function MyOrders({ orders = [], summary = {} }) {
    const { auth } = usePage().props;
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLocale();
    const [filter, setFilter] = useState('all'); // all | paid | pending | other
    const [query, setQuery] = useState('');

    const filteredOrders = useMemo(() => {
        const q = query.trim().toLowerCase();
        return orders.filter((item) => {
            if (filter === 'paid' && item.status !== 'paid') {
                return false;
            }
            if (filter === 'pending' && item.status !== 'pending') {
                return false;
            }
            if (
                filter === 'other' &&
                (item.status === 'paid' || item.status === 'pending')
            ) {
                return false;
            }
            if (!q) {
                return true;
            }
            const hay = `${item.model_title} ${item.order_code} ${item.category_name}`.toLowerCase();
            return hay.includes(q);
        });
    }, [orders, filter, query]);

    const tabs = [
        {
            id: 'all',
            label: lang === 'id' ? 'Semua' : 'All',
            count: orders.length,
        },
        {
            id: 'paid',
            label: lang === 'id' ? 'Aset Dimiliki' : 'Owned Assets',
            count: summary.paidOrders ?? 0,
        },
        {
            id: 'pending',
            label: lang === 'id' ? 'Menunggu Bayar' : 'Pending',
            count: summary.pendingOrders ?? 0,
        },
        {
            id: 'other',
            label: lang === 'id' ? 'Batal / Expired' : 'Cancelled / Expired',
            count: Math.max(
                0,
                orders.length -
                    (summary.paidOrders ?? 0) -
                    (summary.pendingOrders ?? 0),
            ),
        },
    ];

    return (
        <div className="flex min-h-dvh flex-col bg-white text-td-canvas transition-colors duration-300 dark:bg-td-canvas dark:text-td-ink">
            <Head
                title={
                    lang === 'id'
                        ? 'Aset Saya & Riwayat Transaksi'
                        : 'My Assets & Order History'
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

            <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
                {/* Header & Summary */}
                <section className="rounded-3xl border border-[#DCE4F0] bg-[#F7FAFE] p-5 sm:p-8 dark:border-td-surface dark:bg-td-recessed">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <span className="inline-flex items-center rounded-full border border-[#DCE4F0] bg-white px-3 py-1 text-[11px] font-bold tracking-wider text-td-blue uppercase dark:border-td-steel/50 dark:bg-td-canvas dark:text-td-blue-bright">
                                {lang === 'id'
                                    ? 'Perpustakaan Akun'
                                    : 'Account Library'}
                            </span>
                            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-td-canvas sm:text-3xl dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Aset Saya & Riwayat Transaksi'
                                    : 'My Assets & Order History'}
                            </h1>
                            <p className="mt-1.5 text-sm text-td-steel dark:text-td-text">
                                {lang === 'id'
                                    ? 'Semua model 3D yang sudah dibeli maupun diklaim gratis tersimpan permanen di akun Anda dan dapat diunduh ulang kapan saja.'
                                    : 'All purchased and claimed free 3D models stay permanently in your account and can be re-downloaded anytime.'}
                            </p>
                        </div>

                        <Link
                            href="/"
                            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-td-blue-bright px-4 text-xs font-bold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                        >
                            {lang === 'id'
                                ? 'Jelajahi Katalog 3D'
                                : 'Browse 3D Catalog'}
                        </Link>
                    </div>

                    {/* KPI Cards */}
                    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-4 dark:border-td-surface dark:bg-td-canvas">
                            <p className="text-[11px] font-semibold text-td-steel uppercase dark:text-td-text-soft">
                                {lang === 'id'
                                    ? 'Aset 3D Dimiliki'
                                    : 'Owned 3D Assets'}
                            </p>
                            <p className="mt-1.5 font-display text-2xl font-bold text-td-canvas dark:text-td-ink">
                                {summary.ownedAssets ?? 0}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-4 dark:border-td-surface dark:bg-td-canvas">
                            <p className="text-[11px] font-semibold text-td-steel uppercase dark:text-td-text-soft">
                                {lang === 'id'
                                    ? 'Transaksi Lunas'
                                    : 'Paid Orders'}
                            </p>
                            <p className="mt-1.5 font-display text-2xl font-bold text-td-canvas dark:text-td-ink">
                                {summary.paidOrders ?? 0}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-4 dark:border-td-surface dark:bg-td-canvas">
                            <p className="text-[11px] font-semibold text-td-steel uppercase dark:text-td-text-soft">
                                {lang === 'id'
                                    ? 'Menunggu Pembayaran'
                                    : 'Pending Payments'}
                            </p>
                            <p className="mt-1.5 font-display text-2xl font-bold text-td-canvas dark:text-td-ink">
                                {summary.pendingOrders ?? 0}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Filter Tabs + Search */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap gap-2">
                        {tabs.map((tab) => {
                            const active = filter === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setFilter(tab.id)}
                                    className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                                        active
                                            ? 'bg-td-canvas text-white dark:bg-td-ink dark:text-td-canvas'
                                            : 'border border-[#DCE4F0] bg-white text-td-steel hover:border-td-blue hover:text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-text dark:hover:text-td-ink'
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-bold dark:bg-white/10">
                                        {tab.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="relative w-full sm:w-72">
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={
                                lang === 'id'
                                    ? 'Cari nama aset atau kode INV...'
                                    : 'Search asset or INV code...'
                            }
                            className="h-9 w-full rounded-xl border border-[#DCE4F0] bg-white px-3.5 text-xs font-medium text-td-canvas placeholder:text-td-steel/70 focus:border-td-blue focus:outline-none dark:border-td-surface dark:bg-td-recessed dark:text-td-ink dark:placeholder:text-td-text-soft"
                        />
                    </div>
                </div>

                {/* Orders List */}
                <div className="mt-5 space-y-3">
                    {filteredOrders.length > 0 ? (
                        filteredOrders.map((item) => {
                            const statusMeta =
                                STATUS_META[item.status] || STATUS_META.expired;
                            const isFree =
                                item.payment_method === 'free' ||
                                Number(item.amount) <= 0;

                            return (
                                <article
                                    key={item.id}
                                    className="flex flex-col gap-4 rounded-2xl border border-[#DCE4F0] bg-white p-4 transition-colors hover:border-td-blue/50 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-td-surface dark:bg-td-recessed"
                                >
                                    <div className="flex min-w-0 items-center gap-4">
                                        <Link
                                            href={item.detail_url}
                                            className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#F1F5FA] dark:border-td-surface dark:bg-td-canvas"
                                        >
                                            {item.thumbnail_url ? (
                                                <img
                                                    src={item.thumbnail_url}
                                                    alt={item.model_title}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-td-steel">
                                                    3D
                                                </div>
                                            )}
                                        </Link>

                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusMeta.badge}`}
                                                >
                                                    {lang === 'id'
                                                        ? statusMeta.labelId
                                                        : statusMeta.labelEn}
                                                </span>
                                                <span className="font-mono text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                                    {item.order_code}
                                                </span>
                                            </div>

                                            <Link
                                                href={item.detail_url}
                                                className="mt-1 block truncate font-display text-sm font-bold text-td-canvas hover:text-td-blue sm:text-base dark:text-td-ink dark:hover:text-td-blue-bright"
                                            >
                                                {item.model_title}
                                            </Link>

                                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-td-steel dark:text-td-text-soft">
                                                <span>{item.category_name}</span>
                                                <span>&middot;</span>
                                                <span>
                                                    {formatMethodLabel(
                                                        item.payment_method,
                                                        item.amount,
                                                        lang,
                                                    )}
                                                </span>
                                                <span>&middot;</span>
                                                <span className="font-semibold text-td-canvas dark:text-td-ink">
                                                    {isFree
                                                        ? lang === 'id'
                                                            ? 'Gratis'
                                                            : 'Free'
                                                        : formatRupiah(
                                                              item.amount,
                                                          )}
                                                </span>
                                                <span>&middot;</span>
                                                <span>
                                                    {item.paid_at ||
                                                        item.created_at}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                                        {item.status === 'paid' && (
                                            <Link
                                                href={item.checkout_url}
                                                className="inline-flex h-10 items-center justify-center rounded-xl bg-td-blue-bright px-4 text-xs font-bold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                                            >
                                                {lang === 'id'
                                                    ? 'Buka & Unduh Aset'
                                                    : 'Open & Download'}
                                            </Link>
                                        )}

                                        {item.status === 'pending' && (
                                            <Link
                                                href={item.checkout_url}
                                                className="inline-flex h-10 items-center justify-center rounded-xl bg-td-blue-bright px-4 text-xs font-bold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                                            >
                                                {lang === 'id'
                                                    ? 'Lanjutkan Pembayaran'
                                                    : 'Continue Payment'}
                                            </Link>
                                        )}

                                        <Link
                                            href={item.detail_url}
                                            className="inline-flex h-10 items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-3.5 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                                        >
                                            {lang === 'id'
                                                ? 'Detail Aset'
                                                : 'Asset Detail'}
                                        </Link>
                                    </div>
                                </article>
                            );
                        })
                    ) : (
                        <div className="rounded-2xl border border-dashed border-[#C5D3E6] bg-[#F7F9FC] px-6 py-14 text-center dark:border-td-steel/60 dark:bg-td-recessed">
                            <p className="font-display text-base font-bold text-td-canvas dark:text-td-ink">
                                {lang === 'id'
                                    ? 'Belum ada aset atau riwayat transaksi.'
                                    : 'No assets or order history yet.'}
                            </p>
                            <p className="mt-1.5 text-xs text-td-steel dark:text-td-text">
                                {lang === 'id'
                                    ? 'Aset 3D yang Anda beli atau unduh gratis akan otomatis tersimpan di sini.'
                                    : '3D assets you purchase or download for free will automatically appear here.'}
                            </p>
                            <Link
                                href="/"
                                className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-td-blue-bright px-5 text-xs font-bold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                            >
                                {lang === 'id'
                                    ? 'Mulai Jelajahi Model 3D'
                                    : 'Explore 3D Models'}
                            </Link>
                        </div>
                    )}
                </div>
            </main>

            <Footer lang={lang} user={auth?.user} />
        </div>
    );
}
