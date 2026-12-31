import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Footer from '../Components/Footer';
import ModelCard from '../Components/ModelCard';
import Navbar from '../Components/Navbar';
import { formatRupiah, parsePriceValue, useCart } from '../hooks/useCart';
import { useLocale } from '../hooks/useLocale';
import { useTheme } from '../hooks/useTheme';

const PAYMENT_METHODS = [
    {
        id: 'qris',
        name: 'QRIS',
        descId: 'Scan instan via GoPay, OVO, DANA, ShopeePay, BCA Mobile',
        descEn: 'Instant scan via GoPay, OVO, DANA, ShopeePay, Mobile Banking',
        badge: 'Instan',
    },
    {
        id: 'va',
        name: 'Virtual Account',
        descId: 'Transfer otomatis BCA, Mandiri, BNI, BRI',
        descEn: 'Automatic bank transfer (BCA, Mandiri, BNI, BRI)',
        badge: 'Otomatis',
    },
    {
        id: 'card',
        name: 'Kartu Kredit / Debit',
        descId: 'Visa, Mastercard, JCB (3D Secure)',
        descEn: 'Visa, Mastercard, JCB (3D Secure)',
        badge: 'Global',
    },
    {
        id: 'ewallet',
        name: 'E-Wallet',
        descId: 'Hubungkan akun GoPay, OVO, atau DANA',
        descEn: 'Link GoPay, OVO, or DANA account',
        badge: 'Cepat',
    },
];

function getCsrfToken() {
    if (typeof document === 'undefined') {
        return '';
    }
    const meta = document.querySelector('meta[name="csrf-token"]');
    if (meta?.getAttribute('content')) {
        return meta.getAttribute('content');
    }
    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

export default function Cart() {
    const { auth } = usePage().props;
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLocale();
    const {
        items: cartItems,
        count: cartCount,
        addToCart,
        removeFromCart,
        clearCart,
    } = useCart();

    const [selectedIds, setSelectedIds] = useState(() =>
        cartItems.map((i) => i.id),
    );
    const [paymentMethod, setPaymentMethod] = useState('qris');
    const [promoInput, setPromoInput] = useState('');
    const [appliedPromo, setAppliedPromo] = useState(null); // { code, discountPct }
    const [promoFeedback, setPromoFeedback] = useState('');
    const [paying, setPaying] = useState(false);
    const [errorText, setErrorText] = useState('');
    const [cartNotice, setCartNotice] = useState(null);
    const [purchasedOrders, setPurchasedOrders] = useState([]);
    const [savedIds, setSavedIds] = useState([]);

    const showCartRemovedNotice = (text, undoItems = []) => {
        setCartNotice({ text, undoItems });
    };

    const handleRemoveItem = (item) => {
        removeFromCart(item.id);
        showCartRemovedNotice(
            lang === 'id'
                ? `"${item.title}" dihapus dari keranjang.`
                : `"${item.title}" removed from cart.`,
            [item],
        );
    };

    const handleClearAll = () => {
        const snapshot = [...cartItems];
        clearCart();
        showCartRemovedNotice(
            lang === 'id'
                ? 'Semua aset dihapus dari keranjang.'
                : 'All items removed from cart.',
            snapshot,
        );
    };

    const handleUndoRemove = () => {
        if (!cartNotice?.undoItems?.length) {
            return;
        }
        cartNotice.undoItems.forEach((entry) => addToCart(entry));
        setCartNotice(null);
    };
    const [apiModels, setApiModels] = useState([]);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/models', { headers: { Accept: 'application/json' } })
            .then((res) => (res.ok ? res.json() : { data: [] }))
            .then((json) => {
                if (!cancelled && Array.isArray(json?.data)) {
                    setApiModels(json.data);
                }
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        setSelectedIds((prev) => {
            const validIds = cartItems.map((i) => i.id);
            const kept = prev.filter((id) => validIds.includes(id));
            const added = validIds.filter((id) => !prev.includes(id));
            return [...kept, ...added];
        });
    }, [cartItems]);

    const enrichedItems = cartItems.map((entry) => {
        const match = apiModels.find((s) => s.id === entry.id);
        return {
            ...entry,
            previewImage: entry.previewImage || match?.previewImage || null,
            blenderVersion: match?.blenderVersion || 'Blender 4.2+',
            textures: match?.textures || '4K PBR',
            polygons: match?.polygons || 'Auto-detected',
            numericPrice: parsePriceValue(entry.price),
        };
    });

    const selectedItems = enrichedItems.filter((item) =>
        selectedIds.includes(item.id),
    );
    const allSelected =
        enrichedItems.length > 0 &&
        selectedItems.length === enrichedItems.length;

    const subtotal = selectedItems.reduce(
        (sum, item) => sum + item.numericPrice,
        0,
    );
    const discountAmount = appliedPromo
        ? Math.round(subtotal * (appliedPromo.discountPct / 100) * 100) / 100
        : 0;
    const grandTotal = Math.max(0, subtotal - discountAmount);

    const toggleSelectAll = () => {
        if (allSelected) {
            setSelectedIds([]);
        } else {
            setSelectedIds(enrichedItems.map((i) => i.id));
        }
    };

    const toggleSelectItem = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id)
                ? prev.filter((entry) => entry !== id)
                : [...prev, id],
        );
    };

    const handleApplyPromo = (event) => {
        event.preventDefault();
        const code = promoInput.trim().toUpperCase();
        if (!code) {
            return;
        }
        if (code === 'VIZZIO10' || code === 'BLENDER10') {
            setAppliedPromo({ code, discountPct: 10 });
            setPromoFeedback(
                lang === 'id'
                    ? `Kode ${code} diterapkan (Diskon 10%).`
                    : `Promo ${code} applied (10% off).`,
            );
            return;
        }
        setAppliedPromo(null);
        setPromoFeedback(
            lang === 'id'
                ? 'Kode promo tidak ditemukan. Coba VIZZIO10.'
                : 'Promo code not found. Try VIZZIO10.',
        );
    };

    const handleRefreshPendingOrder = async (entry) => {
        try {
            const res = await fetch(
                `/models/${encodeURIComponent(entry.id)}/payment-status`,
                {
                    headers: { Accept: 'application/json' },
                },
            );
            const data = await res.json();
            if (!res.ok) {
                return;
            }
            const nextStatus = data?.order?.status || data?.status;
            if (nextStatus === 'paid') {
                removeFromCart(entry.id);
                setPurchasedOrders((prev) =>
                    prev.map((row) =>
                        row.order?.order_code === entry.order?.order_code
                            ? { ...row, order: { ...row.order, ...data.order, status: 'paid' } }
                            : row,
                    ),
                );
            } else if (
                nextStatus === 'cancelled' ||
                nextStatus === 'expired' ||
                nextStatus === 'failed'
            ) {
                setPurchasedOrders((prev) =>
                    prev.map((row) =>
                        row.order?.order_code === entry.order?.order_code
                            ? { ...row, order: { ...row.order, ...data.order, status: nextStatus } }
                            : row,
                    ),
                );
            }
        } catch {
            // Keep existing status
        }
    };

    const handlePaySelected = async () => {
        if (selectedItems.length === 0) {
            setErrorText(
                lang === 'id'
                    ? 'Pilih minimal 1 aset untuk dibayar.'
                    : 'Select at least 1 asset to pay.',
            );
            return;
        }
        setPaying(true);
        setErrorText('');

        try {
            const results = [];
            for (const item of selectedItems) {
                const payableAmount = appliedPromo
                    ? Math.max(
                          0,
                          Math.round(
                              item.numericPrice *
                                  (1 - appliedPromo.discountPct / 100) *
                                  100,
                          ) / 100,
                      )
                    : item.numericPrice;

                const res = await fetch(
                    `/models/${encodeURIComponent(item.id)}/pay`,
                    {
                        method: 'POST',
                        headers: {
                            Accept: 'application/json',
                            'Content-Type': 'application/json',
                            'X-XSRF-TOKEN': getCsrfToken(),
                        },
                        body: JSON.stringify({
                            payment_method: paymentMethod,
                            model_title: item.title,
                            amount: payableAmount,
                            await_qris: paymentMethod === 'qris',
                        }),
                    },
                );
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(
                        data?.message || `Gagal memproses ${item.title}.`,
                    );
                }
                results.push({
                    ...item,
                    order: data.order,
                });
                if (data?.order?.status === 'paid') {
                    removeFromCart(item.id);
                }
            }

            setPurchasedOrders((prev) => [...results, ...prev]);
        } catch (err) {
            setErrorText(
                err?.message ||
                    (lang === 'id'
                        ? 'Terjadi kesalahan saat memproses pembayaran.'
                        : 'Failed to process payment.'),
            );
        } finally {
            setPaying(false);
        }
    };

    const recommendedModels = apiModels
        .filter((s) => !cartItems.some((c) => c.id === s.id))
        .slice(0, 6);

    return (
        <div className="flex min-h-dvh flex-col bg-[#F8FAFD] text-td-canvas transition-colors duration-300 dark:bg-td-canvas dark:text-td-ink">
            <Head
                title={`${lang === 'id' ? 'Keranjang Belanja' : 'Shopping Cart'} | ThreeDimensions`}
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

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-24 pb-28 sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
                {/* Breadcrumb & Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <nav
                        aria-label="Breadcrumb"
                        className="flex items-center gap-2 text-xs font-medium text-td-steel sm:text-sm dark:text-td-text-soft"
                    >
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 font-semibold text-td-canvas transition-colors hover:text-td-blue dark:text-td-ink dark:hover:text-td-blue-bright"
                        >
                            <svg
                                width="15"
                                height="15"
                                viewBox="0 0 16 16"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M10 3.5L5.5 8L10 12.5"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            <span>{lang === 'id' ? 'Katalog' : 'Catalog'}</span>
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span className="text-td-canvas dark:text-td-ink">
                            {lang === 'id'
                                ? 'Keranjang Belanja'
                                : 'Shopping Cart'}
                        </span>
                    </nav>

                    {cartCount > 0 && (
                        <button
                            type="button"
                            onClick={handleClearAll}
                            className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]"
                        >
                            {lang === 'id'
                                ? 'Kosongkan Keranjang'
                                : 'Clear Cart'}
                        </button>
                    )}
                </div>

                {/* Page Title */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                            {lang === 'id'
                                ? 'Keranjang Belanja'
                                : 'Shopping Cart'}
                        </h1>
                        <p className="mt-0.5 text-xs text-td-steel sm:text-sm dark:text-td-text-soft">
                            {lang === 'id'
                                ? 'Periksa detail aset 3D, pilih metode pembayaran, dan unduh file sumber secara instan.'
                                : 'Review 3D asset details, choose payment method, and download source files instantly.'}
                        </p>
                    </div>
                    <span className="rounded-full border border-[#DCE4F0] bg-white px-3.5 py-1.5 text-xs font-bold text-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-blue-bright">
                        {cartCount} {lang === 'id' ? 'aset di keranjang' : 'items'}
                    </span>
                </div>

                {errorText && (
                    <div
                        role="alert"
                        className="mt-4 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]"
                    >
                        {errorText}
                    </div>
                )}

                {cartNotice && (
                    <div
                        role="status"
                        className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FDBA74]/80 bg-[#FFF7ED] px-4 py-3 text-xs text-[#9A3412] shadow-2xs dark:border-[#9A3412]/60 dark:bg-[#2A1B12] dark:text-[#FED7AA]"
                    >
                        <div className="flex items-center gap-2.5">
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                                className="shrink-0"
                            >
                                <path
                                    d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            <span className="font-semibold">
                                {cartNotice.text}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            {cartNotice.undoItems?.length > 0 && (
                                <button
                                    type="button"
                                    onClick={handleUndoRemove}
                                    className="cursor-pointer rounded-lg bg-white px-3 py-1 text-[11px] font-bold text-[#9A3412] ring-1 ring-[#FDBA74] transition-colors hover:bg-[#FFEDD5] dark:bg-td-canvas/80 dark:text-[#FED7AA] dark:ring-[#9A3412]"
                                >
                                    {lang === 'id' ? 'Urungkan' : 'Undo'}
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setCartNotice(null)}
                                aria-label="Tutup pemberitahuan"
                                className="cursor-pointer px-1 text-sm font-bold opacity-70 hover:opacity-100"
                            >
                                &times;
                            </button>
                        </div>
                    </div>
                )}

                {/* Purchased Success View */}
                {purchasedOrders.length > 0 && (
                    <section className="mt-6 rounded-2xl border border-[#86EFAC] bg-[#F0FDF4] p-5 sm:p-6 dark:border-[#166534] dark:bg-[#12261C]">
                        <div className="flex items-start gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534] dark:bg-[#143324] dark:text-[#86EFAC]">
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M5 13l4 4L19 7"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>
                            <div>
                                <h2 className="font-display text-lg font-bold text-td-canvas dark:text-td-ink">
                                    {purchasedOrders.every(
                                        (e) => e.order?.status === 'paid',
                                    )
                                        ? lang === 'id'
                                            ? 'Pembayaran Berhasil! Aset Siap Diunduh'
                                            : 'Payment Successful! Assets Ready to Download'
                                        : lang === 'id'
                                          ? 'Status Transaksi Pembayaran'
                                          : 'Payment Transaction Status'}
                                </h2>
                                <p className="mt-1 text-xs text-td-steel dark:text-td-text-soft">
                                    {purchasedOrders.every(
                                        (e) => e.order?.status === 'paid',
                                    )
                                        ? lang === 'id'
                                            ? 'Transaksi telah tersimpan dan seluruh file sumber siap diunduh.'
                                            : 'Transactions recorded and all source files are ready for download.'
                                        : lang === 'id'
                                          ? 'Selesaikan pembayaran ZannPay pada invoice berstatus Menunggu lalu klik Refresh Status.'
                                          : 'Complete pending ZannPay invoices then click Refresh Status.'}
                                </p>
                            </div>
                        </div>

                        <ul className="mt-4 space-y-2.5">
                            {purchasedOrders.map((entry) => {
                                const isPaidOrder =
                                    entry.order?.status === 'paid';
                                const isPendingOrder =
                                    entry.order?.status === 'pending';

                                return (
                                    <li
                                        key={`${entry.id}-${entry.order?.order_code}`}
                                        className="flex flex-col gap-3 rounded-xl border border-[#DCE4F0] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-td-surface dark:bg-td-recessed"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="truncate text-sm font-bold text-td-canvas dark:text-td-ink">
                                                    {entry.title}
                                                </p>
                                                <span
                                                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                        isPaidOrder
                                                            ? 'bg-td-canvas text-white dark:bg-td-ink dark:text-td-canvas'
                                                            : 'border border-[#DCE4F0] bg-[#F4F7FB] text-td-steel dark:border-td-steel/50 dark:bg-td-surface dark:text-td-text'
                                                    }`}
                                                >
                                                    {isPaidOrder
                                                        ? 'Lunas'
                                                        : isPendingOrder
                                                          ? 'Menunggu Bayar'
                                                          : entry.order?.status ||
                                                            'Pending'}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 font-mono text-xs text-td-steel dark:text-td-text-soft">
                                                {entry.order?.order_code} &middot;{' '}
                                                {formatRupiah(
                                                    entry.order?.amount ??
                                                        entry.numericPrice,
                                                )}
                                                {entry.order?.va_number
                                                    ? ` · VA: ${entry.order.va_number}`
                                                    : ''}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            {isPaidOrder ? (
                                                <a
                                                    href={`/models/${encodeURIComponent(entry.id)}/download?download_group=all`}
                                                    className="inline-flex h-9 items-center rounded-lg bg-td-blue-bright px-4 text-xs font-semibold text-td-canvas hover:bg-[#5BA3E0]"
                                                >
                                                    {lang === 'id'
                                                        ? 'Unduh Paket (.zip)'
                                                        : 'Download (.zip)'}
                                                </a>
                                            ) : (
                                                <>
                                                    {entry.order
                                                        ?.checkout_url && (
                                                        <a
                                                            href={
                                                                entry.order
                                                                    .checkout_url
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex h-9 items-center rounded-lg bg-td-blue-bright px-3.5 text-xs font-semibold text-td-canvas hover:bg-[#5BA3E0]"
                                                        >
                                                            Bayar di ZannPay
                                                        </a>
                                                    )}
                                                    <Link
                                                        href={`/models/${encodeURIComponent(entry.id)}/checkout`}
                                                        className="inline-flex h-9 items-center rounded-lg border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel/60 dark:bg-td-surface dark:text-td-ink"
                                                    >
                                                        Lihat QR / Detail
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleRefreshPendingOrder(
                                                                entry,
                                                            )
                                                        }
                                                        className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#DCE4F0] bg-white px-3 text-xs font-semibold text-td-canvas hover:border-td-canvas dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink"
                                                    >
                                                        Refresh Status
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                )}

                {enrichedItems.length > 0 ? (
                    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Left Column: Select All Bar + Detailed Cart Items + Payment Method */}
                        <div className="space-y-5 lg:col-span-8">
                            {/* Select All Toolbar */}
                            <div className="flex items-center justify-between rounded-2xl border border-[#DCE4F0] bg-white px-4 py-3 dark:border-td-surface dark:bg-td-recessed">
                                <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-bold sm:text-sm">
                                    <input
                                        type="checkbox"
                                        checked={allSelected}
                                        onChange={toggleSelectAll}
                                        className="h-4 w-4 rounded accent-td-blue-bright"
                                    />
                                    <span>
                                        {lang === 'id'
                                            ? `Pilih Semua (${selectedItems.length}/${enrichedItems.length})`
                                            : `Select All (${selectedItems.length}/${enrichedItems.length})`}
                                    </span>
                                </label>
                                <span className="text-xs font-medium text-td-steel dark:text-td-text-soft">
                                    {lang === 'id'
                                        ? 'Lisensi Komersial Termasuk'
                                        : 'Commercial License Included'}
                                </span>
                            </div>

                            {/* Detailed Item Cards */}
                            <section className="space-y-3.5">
                                {enrichedItems.map((item) => {
                                    const isChecked = selectedIds.includes(
                                        item.id,
                                    );
                                    return (
                                        <article
                                            key={item.id}
                                            className={`flex flex-col gap-4 rounded-2xl border bg-white p-4 transition-colors sm:flex-row sm:items-center sm:p-5 dark:bg-td-recessed ${
                                                isChecked
                                                    ? 'border-td-blue/50 dark:border-td-blue-bright/40'
                                                    : 'border-[#DCE4F0] opacity-75 dark:border-td-surface'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={() =>
                                                        toggleSelectItem(
                                                            item.id,
                                                        )
                                                    }
                                                    aria-label={`Pilih ${item.title}`}
                                                    className="h-4 w-4 shrink-0 cursor-pointer accent-td-blue-bright"
                                                />
                                                <Link
                                                    href={`/models/${item.id}`}
                                                    className="flex aspect-[4/3] w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#EDF2F8] sm:h-24 sm:w-32 dark:border-td-surface dark:bg-td-canvas"
                                                >
                                                    {item.previewImage ? (
                                                        <img
                                                            src={
                                                                item.previewImage
                                                            }
                                                            alt={item.title}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                            {item.formatExt}
                                                        </span>
                                                    )}
                                                </Link>
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="rounded-full bg-[#EEF5FC] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-td-blue uppercase dark:bg-td-blue/20 dark:text-td-blue-bright">
                                                        {item.category}
                                                    </span>
                                                    <span className="text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                                                        {item.formatExt}{' '}
                                                        &middot; {item.fileSize}
                                                    </span>
                                                </div>

                                                <Link
                                                    href={`/models/${item.id}`}
                                                    className="mt-1.5 block truncate font-display text-base font-bold text-td-canvas hover:text-td-blue sm:text-lg dark:text-td-ink dark:hover:text-td-blue-bright"
                                                >
                                                    {item.title}
                                                </Link>

                                                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-td-steel dark:text-td-text-soft">
                                                    <span>
                                                        {item.blenderVersion}
                                                    </span>
                                                    <span>&middot;</span>
                                                    <span>{item.polygons}</span>
                                                    <span>&middot;</span>
                                                    <span>{item.textures}</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between gap-3 border-t border-[#EDF2F8] pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0 dark:border-td-surface">
                                                <span className="font-display text-lg font-bold text-td-canvas dark:text-td-ink">
                                                    {item.price}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <Link
                                                        href={`/models/${item.id}/checkout`}
                                                        className="inline-flex h-8 items-center rounded-lg border border-[#C5D3E6] bg-[#F4F7FB] px-3 text-[11px] font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:hover:border-td-blue-bright"
                                                    >
                                                        {lang === 'id'
                                                            ? 'Bayar Satuan'
                                                            : 'Pay Single'}
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleRemoveItem(
                                                                item,
                                                            )
                                                        }
                                                        aria-label={`Hapus ${item.title}`}
                                                        className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-2.5 text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]"
                                                    >
                                                        {lang === 'id'
                                                            ? 'Hapus'
                                                            : 'Remove'}
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </section>

                            {/* Payment Method Selection */}
                            <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                                <h2 className="font-display text-base font-bold">
                                    {lang === 'id'
                                        ? 'Metode Pembayaran'
                                        : 'Payment Method'}
                                </h2>
                                <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                    {PAYMENT_METHODS.map((pm) => {
                                        const active = paymentMethod === pm.id;
                                        return (
                                            <button
                                                key={pm.id}
                                                type="button"
                                                onClick={() =>
                                                    setPaymentMethod(pm.id)
                                                }
                                                aria-pressed={active}
                                                className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all ${
                                                    active
                                                        ? 'border-td-blue-bright bg-[#EEF5FC] ring-2 ring-td-blue-bright/20 dark:bg-td-blue/15'
                                                        : 'border-[#DCE4F0] bg-[#F7FAFE] hover:border-td-blue/60 dark:border-td-surface dark:bg-td-canvas/60'
                                                }`}
                                            >
                                                <div>
                                                    <p className="text-xs font-bold sm:text-sm">
                                                        {pm.name}
                                                    </p>
                                                    <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                        {lang === 'id'
                                                            ? pm.descId
                                                            : pm.descEn}
                                                    </p>
                                                </div>
                                                <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-td-blue dark:bg-td-surface dark:text-td-blue-bright">
                                                    {pm.badge}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>
                        </div>

                        {/* Right Column: Sticky Order Summary + Promo Code */}
                        <aside className="lg:col-span-4">
                            <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-xs sm:p-6 lg:sticky lg:top-24 dark:border-td-surface dark:bg-td-recessed">
                                <h2 className="font-display text-base font-bold">
                                    {lang === 'id'
                                        ? 'Ringkasan Belanja'
                                        : 'Order Summary'}
                                </h2>

                                {/* Promo Code Form */}
                                <form
                                    onSubmit={handleApplyPromo}
                                    className="mt-4 flex gap-2"
                                >
                                    <input
                                        type="text"
                                        value={promoInput}
                                        onChange={(e) =>
                                            setPromoInput(e.target.value)
                                        }
                                        placeholder="Kode promo (VIZZIO10)"
                                        className="h-9 min-w-0 flex-1 rounded-xl border border-[#C5D3E6] bg-[#F7FAFE] px-3 text-xs font-semibold uppercase focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                    />
                                    <button
                                        type="submit"
                                        className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-xl border border-[#C5D3E6] bg-[#F4F7FB] px-3 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink"
                                    >
                                        {lang === 'id' ? 'Pakai' : 'Apply'}
                                    </button>
                                </form>
                                {promoFeedback && (
                                    <p
                                        className={`mt-1.5 text-[11px] font-medium ${
                                            appliedPromo
                                                ? 'text-[#16A34A]'
                                                : 'text-td-steel dark:text-td-text-soft'
                                        }`}
                                    >
                                        {promoFeedback}
                                    </p>
                                )}

                                <dl className="mt-4 space-y-2.5 border-t border-[#EDF2F8] pt-4 text-xs sm:text-sm dark:border-td-surface">
                                    <div className="flex items-center justify-between">
                                        <dt className="text-td-steel dark:text-td-text">
                                            {lang === 'id'
                                                ? 'Aset Dipilih'
                                                : 'Selected Assets'}
                                        </dt>
                                        <dd className="font-semibold">
                                            {selectedItems.length} item
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <dt className="text-td-steel dark:text-td-text">
                                            Subtotal
                                        </dt>
                                        <dd className="font-semibold">
                                            {formatRupiah(subtotal)}
                                        </dd>
                                    </div>
                                    {discountAmount > 0 && (
                                        <div className="flex items-center justify-between text-[#16A34A]">
                                            <dt>
                                                Diskon ({appliedPromo.code})
                                            </dt>
                                            <dd className="font-semibold">
                                                -{formatRupiah(discountAmount)}
                                            </dd>
                                        </div>
                                    )}
                                    <div className="flex items-center justify-between">
                                        <dt className="text-td-steel dark:text-td-text">
                                            {lang === 'id'
                                                ? 'Biaya Layanan'
                                                : 'Platform Fee'}
                                        </dt>
                                        <dd className="font-semibold">Rp 0</dd>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-[#EDF2F8] pt-3 text-base font-bold dark:border-td-surface">
                                        <dt>Total</dt>
                                        <dd className="text-td-blue dark:text-td-blue-bright">
                                            {formatRupiah(grandTotal)}
                                        </dd>
                                    </div>
                                </dl>

                                <button
                                    type="button"
                                    disabled={
                                        paying || selectedItems.length === 0
                                    }
                                    onClick={handlePaySelected}
                                    className="mt-5 hidden h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-td-blue-bright px-5 text-sm font-semibold text-td-canvas shadow-xs transition-colors hover:bg-[#5BA3E0] disabled:cursor-not-allowed disabled:opacity-50 sm:inline-flex"
                                >
                                    {paying && (
                                        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-td-canvas border-t-transparent" />
                                    )}
                                    <span>
                                        {paying
                                            ? lang === 'id'
                                                ? 'Memproses Pembayaran...'
                                                : 'Processing...'
                                            : lang === 'id'
                                              ? `Bayar Sekarang (${formatRupiah(grandTotal)})`
                                              : `Pay Now (${formatRupiah(grandTotal)})`}
                                    </span>
                                </button>

                                <p className="mt-3 text-center text-[11px] text-td-steel dark:text-td-text-soft">
                                    {lang === 'id'
                                        ? `Akun pembeli: ${auth?.user?.email}`
                                        : `Buyer: ${auth?.user?.email}`}
                                </p>
                            </div>
                        </aside>
                    </div>
                ) : (
                    purchasedOrders.length === 0 && (
                        <div className="mt-6 rounded-2xl border border-dashed border-[#C5D3E6] bg-white px-6 py-14 text-center dark:border-td-steel dark:bg-td-recessed">
                            <p className="font-display text-lg font-bold">
                                {lang === 'id'
                                    ? 'Keranjang Anda Masih Kosong'
                                    : 'Your Cart is Empty'}
                            </p>
                            <p className="mx-auto mt-1.5 max-w-md text-xs text-td-steel sm:text-sm dark:text-td-text">
                                {lang === 'id'
                                    ? 'Jelajahi katalog aset 3D Blender dan tambahkan model favorit ke keranjang.'
                                    : 'Browse the Blender 3D catalog and add assets to your cart.'}
                            </p>
                            <Link
                                href="/"
                                className="mt-5 inline-flex h-11 items-center rounded-xl bg-td-blue-bright px-6 text-sm font-semibold text-td-canvas hover:bg-[#5BA3E0]"
                            >
                                {lang === 'id'
                                    ? 'Jelajah Model 3D'
                                    : 'Browse 3D Models'}
                            </Link>
                        </div>
                    )
                )}

                {/* Recommended 3D Models Strip (keeps page rich and scrollable) */}
                <section
                    aria-labelledby="cart-recommended-heading"
                    className="mt-12 border-t border-[#DCE4F0] pt-8 dark:border-td-surface"
                >
                    <div className="flex items-center justify-between gap-3">
                        <h2
                            id="cart-recommended-heading"
                            className="font-display text-lg font-bold tracking-tight sm:text-xl"
                        >
                            {lang === 'id'
                                ? 'Tambahkan Aset Lainnya'
                                : 'Recommended 3D Assets'}
                        </h2>
                        <Link
                            href="/"
                            className="text-xs font-semibold text-td-blue hover:underline sm:text-sm dark:text-td-blue-bright"
                        >
                            {lang === 'id' ? 'Lihat Katalog' : 'View Catalog'}
                        </Link>
                    </div>

                    <div className="-mx-4 mt-3 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pt-2 pb-3 sm:hidden">
                        {recommendedModels.map((item) => (
                            <div
                                key={item.id}
                                className="w-[43.5%] min-w-[156px] max-w-[200px] shrink-0 snap-start"
                            >
                                <ModelCard
                                    model={item}
                                    lang={lang}
                                    isLoggedIn={Boolean(auth?.user)}
                                    isSaved={savedIds.includes(item.id)}
                                    onToggleSave={(id) =>
                                        setSavedIds((prev) =>
                                            prev.includes(id)
                                                ? prev.filter((x) => x !== id)
                                                : [...prev, id],
                                        )
                                    }
                                    onRequireAuth={() =>
                                        addToCart(item)
                                    }
                                />
                            </div>
                        ))}
                    </div>

                    <div className="hidden sm:mt-5 sm:grid sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                        {recommendedModels.map((item) => (
                            <ModelCard
                                key={item.id}
                                model={item}
                                lang={lang}
                                isLoggedIn={Boolean(auth?.user)}
                                isSaved={savedIds.includes(item.id)}
                                onToggleSave={(id) =>
                                    setSavedIds((prev) =>
                                        prev.includes(id)
                                            ? prev.filter((x) => x !== id)
                                            : [...prev, id],
                                    )
                                }
                            />
                        ))}
                    </div>
                </section>
            </main>

            <Footer lang={lang} user={auth?.user} />

            {/* Clean Light/Surface Floating Mobile Checkout Dock */}
            {enrichedItems.length > 0 && (
                <div className="pointer-events-none fixed inset-x-3 bottom-3 z-30 sm:hidden">
                    <div className="pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#DCE4F0] bg-white/95 p-3 pl-4 shadow-[0_12px_30px_-8px_rgba(24,28,36,0.18)] backdrop-blur-md dark:border-td-steel/60 dark:bg-td-surface/95">
                        <div>
                            <p className="font-display text-xl leading-none font-bold text-td-canvas dark:text-td-ink">
                                {formatRupiah(grandTotal)}
                            </p>
                            <p className="mt-1 text-xs font-medium text-td-steel dark:text-td-text-soft">
                                {selectedItems.length}{' '}
                                {lang === 'id' ? 'aset dipilih' : 'selected'}
                            </p>
                        </div>
                        <button
                            type="button"
                            disabled={paying || selectedItems.length === 0}
                            onClick={handlePaySelected}
                            className="inline-flex h-12 cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright px-5 text-sm font-semibold text-td-canvas shadow-xs hover:bg-[#5BA3E0] disabled:opacity-50"
                        >
                            {paying
                                ? 'Memproses...'
                                : lang === 'id'
                                  ? 'Bayar Sekarang'
                                  : 'Pay Now'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
