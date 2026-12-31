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
        descId: 'Scan instan via GoPay, OVO, DANA, ShopeePay, Mobile Banking',
        descEn: 'Instant scan via GoPay, OVO, DANA, ShopeePay, Mobile Banking',
        badge: 'Instan',
    },
    {
        id: 'va',
        name: 'Virtual Account',
        descId: 'Transfer otomatis BCA, Mandiri, BNI, BRI, BSI, Permata',
        descEn: 'Automatic bank transfer (BCA, Mandiri, BNI, BRI, BSI)',
        badge: 'Otomatis',
    },
    {
        id: 'ewallet',
        name: 'E-Wallet',
        descId: 'Bayar langsung lewat akun GoPay, OVO, DANA, atau ShopeePay',
        descEn: 'Pay via GoPay, OVO, DANA, or ShopeePay',
        badge: 'Cepat',
    },
    {
        id: 'retail',
        name: 'Gerai Retail',
        descId: 'Bayar tunai di kasir Alfamart atau Indomaret terdekat',
        descEn: 'Pay in cash at Alfamart or Indomaret',
        badge: 'Tunai',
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
    const [paying, setPaying] = useState(false);
    const [errorText, setErrorText] = useState('');
    const [cartNotice, setCartNotice] = useState(null);
    const [purchasedOrders, setPurchasedOrders] = useState([]);
    const [savedIds, setSavedIds] = useState([]);
    const [apiModels, setApiModels] = useState([]);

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
    const grandTotal = Math.max(0, subtotal);

    const hasPaidSelected = selectedItems.some((item) => item.numericPrice > 0);
    const allFreeSelected = selectedItems.length > 0 && !hasPaidSelected;
    const freeSelectedCount = selectedItems.filter(
        (item) => item.numericPrice <= 0,
    ).length;
    const paidSelectedCount = selectedItems.length - freeSelectedCount;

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
                            ? {
                                  ...row,
                                  order: {
                                      ...row.order,
                                      ...data.order,
                                      status: 'paid',
                                  },
                              }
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
                            ? {
                                  ...row,
                                  order: {
                                      ...row.order,
                                      ...data.order,
                                      status: nextStatus,
                                  },
                              }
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
                    ? 'Pilih minimal 1 aset terlebih dahulu.'
                    : 'Select at least 1 asset first.',
            );
            return;
        }
        setPaying(true);
        setErrorText('');

        try {
            const results = [];
            for (const item of selectedItems) {
                const isFreeItem = item.numericPrice <= 0;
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
                            payment_method: isFreeItem ? 'qris' : paymentMethod,
                            model_title: item.title,
                            amount: item.numericPrice,
                            await_qris:
                                !isFreeItem && paymentMethod === 'qris',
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
                        ? 'Terjadi kesalahan saat memproses pesanan.'
                        : 'Failed to process order.'),
            );
        } finally {
            setPaying(false);
        }
    };

    const recommendedModels = apiModels
        .filter((s) => !cartItems.some((c) => c.id === s.id))
        .slice(0, 5);

    const primaryActionLabel = (() => {
        if (paying) {
            return lang === 'id' ? 'Memproses...' : 'Processing...';
        }
        if (allFreeSelected) {
            return lang === 'id'
                ? 'Klaim & Unduh Sekarang'
                : 'Claim & Download Now';
        }
        return lang === 'id'
            ? `Bayar Sekarang (${formatRupiah(grandTotal)})`
            : `Pay Now (${formatRupiah(grandTotal)})`;
    })();

    return (
        <div className="flex min-h-dvh flex-col bg-[#F7F9FC] text-td-canvas transition-colors duration-300 dark:bg-td-canvas dark:text-td-ink">
            <Head
                title={
                    lang === 'id' ? 'Keranjang Belanja' : 'Shopping Cart'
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

            <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 pt-24 pb-28 sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
                {/* Breadcrumb & Top Actions */}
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
                            className="inline-flex h-9 cursor-pointer items-center border border-[#DCE4F0] bg-white px-3.5 text-xs font-semibold text-td-steel transition-colors hover:border-td-canvas hover:text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-text-soft dark:hover:border-td-ink dark:hover:text-td-ink"
                        >
                            {lang === 'id'
                                ? 'Kosongkan Keranjang'
                                : 'Clear Cart'}
                        </button>
                    )}
                </div>

                {/* Page Header */}
                <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE4F0] pb-5 dark:border-td-surface">
                    <div>
                        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                            {lang === 'id'
                                ? 'Keranjang Belanja'
                                : 'Shopping Cart'}
                        </h1>
                        <p className="mt-1 text-xs text-td-steel sm:text-sm dark:text-td-text-soft">
                            {allFreeSelected
                                ? lang === 'id'
                                    ? 'Aset gratis dapat langsung diklaim ke akun Anda dan diunduh tanpa pembayaran.'
                                    : 'Free assets can be claimed to your account and downloaded without payment.'
                                : lang === 'id'
                                  ? 'Periksa aset pilihan Anda, pilih metode pembayaran, lalu unduh file 3D secara instan.'
                                  : 'Review your selected 3D assets, choose a payment method, and download instantly.'}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/pesanan"
                            className="inline-flex h-9 items-center border border-[#DCE4F0] bg-white px-3.5 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-ink"
                        >
                            {lang === 'id'
                                ? 'Aset Saya & Riwayat'
                                : 'My Assets & Orders'}
                        </Link>
                        <span className="inline-flex h-9 items-center border border-[#DCE4F0] bg-white px-3.5 font-mono text-xs font-bold text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-ink">
                            {cartCount} {lang === 'id' ? 'Item' : 'Items'}
                        </span>
                    </div>
                </div>

                {errorText && (
                    <div
                        role="alert"
                        className="mt-4 border border-[#DCE4F0] border-l-4 border-l-td-canvas bg-white px-4 py-3 text-xs font-semibold text-td-canvas dark:border-td-surface dark:border-l-td-ink dark:bg-td-recessed dark:text-td-ink"
                    >
                        {errorText}
                    </div>
                )}

                {cartNotice && (
                    <div
                        role="status"
                        className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-[#DCE4F0] bg-white px-4 py-2.5 text-xs text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-ink"
                    >
                        <span className="font-semibold">{cartNotice.text}</span>
                        <div className="flex items-center gap-2">
                            {cartNotice.undoItems?.length > 0 && (
                                <button
                                    type="button"
                                    onClick={handleUndoRemove}
                                    className="cursor-pointer border border-[#DCE4F0] bg-[#F7F9FC] px-3 py-1 text-[11px] font-bold text-td-canvas transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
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

                {/* Claimed / Purchased Result Box (Monochrome & Boxy) */}
                {purchasedOrders.length > 0 && (
                    <section className="mt-6 border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                        <div className="flex items-start justify-between gap-3 border-b border-[#EDF2F8] pb-4 dark:border-td-surface">
                            <div>
                                <h2 className="font-display text-lg font-bold text-td-canvas dark:text-td-ink">
                                    {purchasedOrders.every(
                                        (e) =>
                                            e.order?.status === 'paid' &&
                                            Number(e.order?.amount ?? 0) <= 0,
                                    )
                                        ? lang === 'id'
                                            ? 'Aset Gratis Berhasil Diklaim & Siap Diunduh'
                                            : 'Free Assets Claimed & Ready to Download'
                                        : purchasedOrders.every(
                                                (e) =>
                                                    e.order?.status === 'paid',
                                            )
                                          ? lang === 'id'
                                              ? 'Transaksi Berhasil! Aset Siap Diunduh'
                                              : 'Order Completed! Assets Ready to Download'
                                          : lang === 'id'
                                            ? 'Status Transaksi Pembayaran'
                                            : 'Payment Transaction Status'}
                                </h2>
                                <p className="mt-1 text-xs text-td-steel dark:text-td-text-soft">
                                    {purchasedOrders.every(
                                        (e) => e.order?.status === 'paid',
                                    )
                                        ? lang === 'id'
                                            ? 'Seluruh aset sudah tersimpan permanen di halaman Aset Saya (/pesanan).'
                                            : 'All assets are permanently saved in My Assets (/pesanan).'
                                        : lang === 'id'
                                          ? 'Selesaikan pembayaran pada invoice berstatus Menunggu lalu klik Refresh Status.'
                                          : 'Complete pending invoices then click Refresh Status.'}
                                </p>
                            </div>
                            <Link
                                href="/pesanan"
                                className="inline-flex h-9 shrink-0 items-center border border-[#DCE4F0] bg-[#F7F9FC] px-3.5 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                            >
                                {lang === 'id' ? 'Buka Aset Saya' : 'My Assets'}
                            </Link>
                        </div>

                        <ul className="mt-4 space-y-2.5">
                            {purchasedOrders.map((entry) => {
                                const isPaidOrder =
                                    entry.order?.status === 'paid';
                                const isFreeOrder =
                                    Number(
                                        entry.order?.amount ??
                                            entry.numericPrice,
                                    ) <= 0;

                                return (
                                    <li
                                        key={`${entry.id}-${entry.order?.order_code}`}
                                        className="flex flex-col gap-3 border border-[#DCE4F0] bg-[#F7F9FC] p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-td-surface dark:bg-td-canvas"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="truncate text-sm font-bold text-td-canvas dark:text-td-ink">
                                                    {entry.title}
                                                </p>
                                                <span
                                                    className={`px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                        isPaidOrder
                                                            ? 'bg-td-canvas text-white dark:bg-td-ink dark:text-td-canvas'
                                                            : 'border border-[#DCE4F0] bg-white text-td-steel dark:border-td-surface dark:bg-td-recessed dark:text-td-text-soft'
                                                    }`}
                                                >
                                                    {isPaidOrder
                                                        ? isFreeOrder
                                                            ? lang === 'id'
                                                                ? 'Diklaim'
                                                                : 'Claimed'
                                                            : 'Lunas'
                                                        : 'Menunggu Bayar'}
                                                </span>
                                            </div>
                                            <p className="mt-1 font-mono text-xs text-td-steel dark:text-td-text-soft">
                                                {entry.order?.order_code} &middot;{' '}
                                                {isFreeOrder
                                                    ? lang === 'id'
                                                        ? 'Gratis'
                                                        : 'Free'
                                                    : formatRupiah(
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
                                                    className="inline-flex h-9 items-center bg-td-blue-bright px-4 text-xs font-bold text-td-canvas hover:bg-[#5BA3E0]"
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
                                                            className="inline-flex h-9 items-center bg-td-blue-bright px-3.5 text-xs font-bold text-td-canvas hover:bg-[#5BA3E0]"
                                                        >
                                                            Bayar di ZannPay
                                                        </a>
                                                    )}
                                                    <Link
                                                        href={`/models/${encodeURIComponent(entry.id)}/checkout`}
                                                        className="inline-flex h-9 items-center border border-[#DCE4F0] bg-white px-3 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-ink"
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
                                                        className="inline-flex h-9 cursor-pointer items-center border border-[#DCE4F0] bg-white px-3 text-xs font-semibold text-td-canvas hover:border-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-ink"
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
                        {/* Left Column: Select All + Boxy Cart Items + Adaptive Payment / Free Info */}
                        <div className="space-y-4 lg:col-span-8">
                            {/* Select All Toolbar */}
                            <div className="flex items-center justify-between border border-[#DCE4F0] bg-white px-4 py-3 dark:border-td-surface dark:bg-td-recessed">
                                <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-bold sm:text-sm">
                                    <input
                                        type="checkbox"
                                        checked={allSelected}
                                        onChange={toggleSelectAll}
                                        className="h-4 w-4 accent-td-blue-bright"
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

                            {/* Boxy Item Cards */}
                            <section className="space-y-3">
                                {enrichedItems.map((item) => {
                                    const isChecked = selectedIds.includes(
                                        item.id,
                                    );
                                    const isFreeItem = item.numericPrice <= 0;
                                    return (
                                        <article
                                            key={item.id}
                                            className={`flex flex-col gap-4 border bg-white p-4 transition-colors sm:flex-row sm:items-center sm:p-5 dark:bg-td-recessed ${
                                                isChecked
                                                    ? 'border-td-canvas/40 dark:border-td-ink/35'
                                                    : 'border-[#DCE4F0] opacity-70 dark:border-td-surface'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3.5">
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
                                                    className="flex aspect-square w-20 shrink-0 items-center justify-center overflow-hidden border border-[#DCE4F0] bg-[#EDF2F8] sm:w-24 dark:border-td-surface dark:bg-td-canvas"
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
                                                        <span className="font-mono text-xs font-semibold text-td-steel dark:text-td-text-soft">
                                                            {item.formatExt}
                                                        </span>
                                                    )}
                                                </Link>
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="border border-[#DCE4F0] bg-[#F7F9FC] px-2 py-0.5 text-[10px] font-bold tracking-wide text-td-steel uppercase dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft">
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

                                                <div className="mt-1 flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] text-td-steel dark:text-td-text-soft">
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
                                                <span className="font-display text-base font-bold text-td-canvas sm:text-lg dark:text-td-ink">
                                                    {isFreeItem
                                                        ? lang === 'id'
                                                            ? 'Gratis'
                                                            : 'Free'
                                                        : item.price}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <Link
                                                        href={`/models/${item.id}/checkout`}
                                                        className="inline-flex h-8 items-center border border-[#DCE4F0] bg-[#F7F9FC] px-3 text-[11px] font-semibold text-td-canvas transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink dark:hover:border-td-blue-bright"
                                                    >
                                                        {isFreeItem
                                                            ? lang === 'id'
                                                                ? 'Unduh Gratis'
                                                                : 'Free Download'
                                                            : lang === 'id'
                                                              ? 'Checkout Satuan'
                                                              : 'Single Checkout'}
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleRemoveItem(
                                                                item,
                                                            )
                                                        }
                                                        aria-label={`Hapus ${item.title}`}
                                                        className="inline-flex h-8 cursor-pointer items-center border border-[#DCE4F0] bg-white px-2.5 text-[11px] font-semibold text-td-steel transition-colors hover:border-td-canvas hover:text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-text-soft dark:hover:border-td-ink dark:hover:text-td-ink"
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

                            {/* Payment Method (only shown when at least 1 paid asset is selected) */}
                            {hasPaidSelected ? (
                                <section className="border border-[#DCE4F0] bg-white p-5 sm:p-6 dark:border-td-surface dark:bg-td-recessed">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h2 className="font-display text-base font-bold">
                                            {lang === 'id'
                                                ? 'Metode Pembayaran'
                                                : 'Payment Method'}
                                        </h2>
                                        <span className="text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                                            {lang === 'id'
                                                ? 'Diproses otomatis via ZannPay'
                                                : 'Processed via ZannPay'}
                                        </span>
                                    </div>
                                    <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                        {PAYMENT_METHODS.map((pm) => {
                                            const active =
                                                paymentMethod === pm.id;
                                            return (
                                                <button
                                                    key={pm.id}
                                                    type="button"
                                                    onClick={() =>
                                                        setPaymentMethod(pm.id)
                                                    }
                                                    aria-pressed={active}
                                                    className={`flex cursor-pointer items-start justify-between gap-3 border p-3.5 text-left transition-colors ${
                                                        active
                                                            ? 'border-td-canvas bg-[#F4F7FB] dark:border-td-ink dark:bg-td-canvas'
                                                            : 'border-[#DCE4F0] bg-white hover:border-td-steel dark:border-td-surface dark:bg-td-recessed dark:hover:border-td-steel'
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
                                                    <span
                                                        className={`px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                            active
                                                                ? 'bg-td-canvas text-white dark:bg-td-ink dark:text-td-canvas'
                                                                : 'border border-[#DCE4F0] bg-[#F7F9FC] text-td-steel dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft'
                                                        }`}
                                                    >
                                                        {pm.badge}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </section>
                            ) : (
                                selectedItems.length > 0 && (
                                    <section className="border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                                        <h2 className="font-display text-sm font-bold text-td-canvas dark:text-td-ink">
                                            {lang === 'id'
                                                ? 'Aset Gratis — Tanpa Pembayaran'
                                                : 'Free Assets — No Payment Needed'}
                                        </h2>
                                        <p className="mt-1 text-xs leading-relaxed text-td-steel dark:text-td-text-soft">
                                            {lang === 'id'
                                                ? 'Semua aset yang Anda pilih berstatus gratis (Rp 0). Klik "Klaim & Unduh Sekarang" untuk langsung menyimpan aset ke akun Anda dan mengunduh file.'
                                                : 'All selected assets are free (Rp 0). Click "Claim & Download Now" to add them to your account and download immediately.'}
                                        </p>
                                    </section>
                                )
                            )}
                        </div>

                        {/* Right Column: Sticky Boxy Order Summary */}
                        <aside className="lg:col-span-4">
                            <div className="border border-[#DCE4F0] bg-white p-5 sm:p-6 lg:sticky lg:top-24 dark:border-td-surface dark:bg-td-recessed">
                                <h2 className="font-display text-base font-bold">
                                    {allFreeSelected
                                        ? lang === 'id'
                                            ? 'Ringkasan Klaim Aset'
                                            : 'Claim Summary'
                                        : lang === 'id'
                                          ? 'Ringkasan Belanja'
                                          : 'Order Summary'}
                                </h2>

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
                                    {freeSelectedCount > 0 &&
                                        paidSelectedCount > 0 && (
                                            <div className="flex items-center justify-between text-xs text-td-steel dark:text-td-text-soft">
                                                <dt>
                                                    {lang === 'id'
                                                        ? 'Rincian'
                                                        : 'Breakdown'}
                                                </dt>
                                                <dd>
                                                    {paidSelectedCount} berbayar
                                                    &middot; {freeSelectedCount}{' '}
                                                    gratis
                                                </dd>
                                            </div>
                                        )}
                                    <div className="flex items-center justify-between">
                                        <dt className="text-td-steel dark:text-td-text">
                                            Subtotal
                                        </dt>
                                        <dd className="font-semibold">
                                            {allFreeSelected
                                                ? lang === 'id'
                                                    ? 'Gratis'
                                                    : 'Free'
                                                : formatRupiah(subtotal)}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-[#EDF2F8] pt-3 text-base font-bold dark:border-td-surface">
                                        <dt>Total</dt>
                                        <dd className="text-td-canvas dark:text-td-ink">
                                            {allFreeSelected
                                                ? lang === 'id'
                                                    ? 'Gratis (Rp 0)'
                                                    : 'Free (Rp 0)'
                                                : formatRupiah(grandTotal)}
                                        </dd>
                                    </div>
                                </dl>

                                <button
                                    type="button"
                                    disabled={
                                        paying || selectedItems.length === 0
                                    }
                                    onClick={handlePaySelected}
                                    className="mt-5 hidden h-12 w-full cursor-pointer items-center justify-center gap-2 bg-td-blue-bright px-5 text-sm font-bold text-td-canvas transition-colors hover:bg-[#5BA3E0] disabled:cursor-not-allowed disabled:opacity-50 sm:inline-flex"
                                >
                                    {paying && (
                                        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-td-canvas border-t-transparent" />
                                    )}
                                    <span>{primaryActionLabel}</span>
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
                        <div className="mt-6 border border-dashed border-[#C5D3E6] bg-white px-6 py-14 text-center dark:border-td-surface dark:bg-td-recessed">
                            <p className="font-display text-lg font-bold">
                                {lang === 'id'
                                    ? 'Keranjang Anda Masih Kosong'
                                    : 'Your Cart is Empty'}
                            </p>
                            <p className="mx-auto mt-1.5 max-w-md text-xs text-td-steel sm:text-sm dark:text-td-text">
                                {lang === 'id'
                                    ? 'Jelajahi katalog aset 3D dan tambahkan model favorit Anda ke keranjang.'
                                    : 'Browse the 3D asset catalog and add models to your cart.'}
                            </p>
                            <Link
                                href="/"
                                className="mt-5 inline-flex h-11 items-center bg-td-blue-bright px-6 text-sm font-bold text-td-canvas hover:bg-[#5BA3E0]"
                            >
                                {lang === 'id'
                                    ? 'Jelajah Model 3D'
                                    : 'Browse 3D Models'}
                            </Link>
                        </div>
                    )
                )}

                {/* Recommended 3D Models Strip (matches 5-col wide monitor catalog grid) */}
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
                                : 'More 3D Assets'}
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
                                    onRequireAuth={() => addToCart(item)}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="hidden sm:mt-5 sm:grid sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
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

            {/* Clean Monochrome Boxy Floating Mobile Dock */}
            {enrichedItems.length > 0 && (
                <div className="pointer-events-none fixed inset-x-3 bottom-3 z-30 sm:hidden">
                    <div className="pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-3 border border-[#DCE4F0] bg-white/95 p-3 pl-4 shadow-[0_12px_30px_-8px_rgba(24,28,36,0.18)] backdrop-blur-md dark:border-td-surface dark:bg-td-recessed/95">
                        <div>
                            <p className="font-display text-lg leading-none font-bold text-td-canvas dark:text-td-ink">
                                {allFreeSelected
                                    ? lang === 'id'
                                        ? 'Gratis'
                                        : 'Free'
                                    : formatRupiah(grandTotal)}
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
                            className="inline-flex h-11 cursor-pointer items-center justify-center bg-td-blue-bright px-4 text-xs font-bold text-td-canvas hover:bg-[#5BA3E0] disabled:opacity-50"
                        >
                            {paying
                                ? lang === 'id'
                                    ? 'Memproses...'
                                    : 'Processing...'
                                : allFreeSelected
                                  ? lang === 'id'
                                      ? 'Klaim & Unduh'
                                      : 'Claim Free'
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
