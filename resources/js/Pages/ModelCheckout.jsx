import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Footer from '../Components/Footer';
import Navbar from '../Components/Navbar';
import { parsePriceValue, useCart } from '../hooks/useCart';
import { useLocale } from '../hooks/useLocale';
import { useTheme } from '../hooks/useTheme';

const EWALLET_PROVIDERS = [
    { id: 'gopay', code: 'GOPAY', name: 'GoPay', color: '#00AED6' },
    { id: 'ovo', code: 'OVO', name: 'OVO', color: '#4C3494' },
    { id: 'dana', code: 'DANA', name: 'DANA', color: '#118EEA' },
    { id: 'shopeepay', code: 'SHOPEEPAY', name: 'ShopeePay', color: '#EE4D2D' },
    { id: 'linkaja', code: 'LINKAJA', name: 'LinkAja', color: '#E31E24' },
    { id: 'kaspro', code: 'KASPRO', name: 'KasPro', color: '#0F766E' },
];

const VA_BANKS = [
    { id: 'bca', code: '014', name: 'BCA' },
    { id: 'bri', code: '002', name: 'BRI' },
    { id: 'bni', code: '009', name: 'BNI' },
    { id: 'mandiri', code: '008', name: 'Mandiri' },
    { id: 'bsi', code: '451', name: 'BSI' },
    { id: 'permata', code: '013', name: 'Permata' },
    { id: 'cimb', code: '022', name: 'CIMB Niaga' },
    { id: 'danamon', code: '011', name: 'Danamon' },
];

const RETAIL_OUTLETS = [
    { id: 'alfamart', code: 'ALFAMART', name: 'Alfamart' },
    { id: 'indomaret', code: 'INDOMARET', name: 'Indomaret' },
];

const QRIS_CHANNELS = [
    {
        id: 'qris_realtime',
        code: 'QRIS',
        name: 'QRIS Realtime Dynamic',
        logo: '/images/payments/qris.webp',
    },
    {
        id: 'qris_danamon',
        code: 'QRIS_DANAMON',
        name: 'QRIS by Danamon',
        logo: '/images/payments/danamon.webp',
    },
    {
        id: 'qris_nobu',
        code: 'QRIS_NOBU',
        name: 'QRIS by National Nobu',
        logo: '/images/payments/qris.webp',
    },
    {
        id: 'qris_custom',
        code: 'QRIS_CUSTOM',
        name: 'QRIS Custom Name',
        logo: '/images/payments/qris.webp',
    },
    {
        id: 'qris_shopeepay',
        code: 'QRIS_SHOPEEPAY',
        name: 'QRIS ShopeePay',
        logo: '/images/payments/shopeepay.webp',
    },
];

function calculateServiceFee(baseAmount, paymentMethod) {
    if (!baseAmount || baseAmount <= 0) {
        return 0;
    }
    switch (paymentMethod) {
        case 'qris':
            return Math.ceil(baseAmount * 0.01) + 100;
        case 'ewallet':
            return Math.ceil(baseAmount * 0.02);
        case 'va':
            return 2500;
        case 'retail':
            return 3000;
        default:
            return Math.ceil(baseAmount * 0.015) + 100;
    }
}

function PaymentMark({ id }) {
    if (id === 'qris') {
        return (
            <span className="flex h-9 w-11 shrink-0 items-center justify-center rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] text-td-canvas dark:border-td-steel/50 dark:bg-td-canvas dark:text-td-ink">
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                >
                    <rect
                        x="3.5"
                        y="3.5"
                        width="6.5"
                        height="6.5"
                        rx="1.2"
                        stroke="currentColor"
                        strokeWidth="1.8"
                    />
                    <rect
                        x="14"
                        y="3.5"
                        width="6.5"
                        height="6.5"
                        rx="1.2"
                        stroke="currentColor"
                        strokeWidth="1.8"
                    />
                    <rect
                        x="3.5"
                        y="14"
                        width="6.5"
                        height="6.5"
                        rx="1.2"
                        stroke="currentColor"
                        strokeWidth="1.8"
                    />
                    <path
                        d="M14.5 14.5h2V16.5h-2v-2Zm4 0h2V16.5h-2v-2Zm-4 4h2V20.5h-2v-2Zm4 2h2v-2"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                    />
                </svg>
            </span>
        );
    }
    if (id === 'card') {
        return (
            <span className="flex h-9 w-11 shrink-0 items-center justify-center rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] dark:border-td-steel/50 dark:bg-td-canvas">
                <svg
                    width="24"
                    height="16"
                    viewBox="0 0 26 16"
                    fill="none"
                    aria-hidden="true"
                >
                    <circle cx="9.5" cy="8" r="5.5" fill="#EB001B" />
                    <circle
                        cx="16.5"
                        cy="8"
                        r="5.5"
                        fill="#F79E1B"
                        fillOpacity="0.9"
                    />
                </svg>
            </span>
        );
    }
    return (
        <span className="flex h-9 w-11 shrink-0 items-center justify-center rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] text-td-blue dark:border-td-steel/50 dark:bg-td-canvas dark:text-td-blue-bright">
            <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
            >
                <rect
                    x="3.5"
                    y="5.5"
                    width="17"
                    height="13"
                    rx="2.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                />
                <path
                    d="M15 11.5h5.5v3H15a1.5 1.5 0 0 1 0-3Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                />
            </svg>
        </span>
    );
}

function WalletMark({ id, color }) {
    return (
        <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: color }}
            aria-hidden="true"
        >
            {id === 'gopay' && (
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <circle
                        cx="8"
                        cy="8"
                        r="4.5"
                        stroke="currentColor"
                        strokeWidth="2.2"
                    />
                </svg>
            )}
            {id === 'ovo' && (
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <circle
                        cx="8"
                        cy="8"
                        r="4"
                        stroke="currentColor"
                        strokeWidth="2.5"
                    />
                </svg>
            )}
            {id === 'dana' && (
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <path
                        d="M3.5 9.5C5.2 7.5 10.8 7.5 12.5 9.5"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                    />
                </svg>
            )}
            {id === 'shopeepay' && (
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <path
                        d="M4.5 6.5h7l-.7 5.5H5.2l-.7-5.5Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                    />
                </svg>
            )}
        </span>
    );
}

function QrisCodeBox({ seed, amountLabel }) {
    const size = 21;
    const isFinder = (r, c) =>
        (r < 7 && c < 7) ||
        (r < 7 && c >= size - 7) ||
        (r >= size - 7 && c < 7);

    let hash = 2166136261;
    const str = String(seed || 'threedimensions-qris');
    for (let i = 0; i < str.length; i++) {
        hash ^= str.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    const cells = [];
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (isFinder(r, c)) {
                continue;
            }
            if (r === 6 || c === 6) {
                if ((r + c) % 2 === 0) {
                    cells.push([c, r]);
                }
                continue;
            }
            const bit =
                ((hash >>> ((r * 7 + c * 13) % 24)) ^ (r * 31 + c * 17)) & 1;
            if (bit === 1) {
                cells.push([c, r]);
            }
        }
    }

    return (
        <div className="shrink-0 rounded-xl border border-[#DCE4F0] bg-white p-2.5 shadow-2xs">
            <svg
                width="172"
                height="172"
                viewBox={`0 0 ${size} ${size}`}
                className="block text-[#181C24]"
                aria-label="Kode QRIS Pembayaran"
            >
                <rect width={size} height={size} fill="#FFFFFF" />
                {/* 3 Finder Patterns */}
                {[
                    [0, 0],
                    [size - 7, 0],
                    [0, size - 7],
                ].map(([fx, fy], idx) => (
                    <g key={idx}>
                        <rect
                            x={fx}
                            y={fy}
                            width="7"
                            height="7"
                            rx="1"
                            fill="currentColor"
                        />
                        <rect
                            x={fx + 1}
                            y={fy + 1}
                            width="5"
                            height="5"
                            rx="0.5"
                            fill="#FFFFFF"
                        />
                        <rect
                            x={fx + 2}
                            y={fy + 2}
                            width="3"
                            height="3"
                            rx="0.4"
                            fill="currentColor"
                        />
                    </g>
                ))}
                {cells.map(([x, y], i) => (
                    <rect
                        key={i}
                        x={x}
                        y={y}
                        width="0.92"
                        height="0.92"
                        rx="0.15"
                        fill="currentColor"
                    />
                ))}
            </svg>
        </div>
    );
}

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

function formatCardNumber(value) {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value) {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) {
        return digits;
    }
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export default function ModelCheckout({
    modelId,
    selectedFileId = null,
    dbModel = null,
    extraDownloads = { licenseCount: 0, textureCount: 0 },
    existingOrder = null,
    pendingOrder: initialPendingOrder = null,
}) {
    const { auth } = usePage().props;
    const { theme, toggleTheme } = useTheme();
    const { lang, setLang } = useLocale();
    const { removeFromCart } = useCart();

    const model = dbModel ?? {
        id: modelId,
        title: 'Aset 3D',
        tier: 'free',
        price: 'Gratis',
        price_value: 0,
        formatExt: '.glb',
        fileSize: '-',
        files: [],
    };

    const [activeFileId, setActiveFileId] = useState(selectedFileId);
    const modelFiles = Array.isArray(model.files) ? model.files : [];
    const selectedFile =
        activeFileId && modelFiles.length > 0
            ? modelFiles.find((f) => f.id === activeFileId) ?? null
            : null;

    const numericPrice = selectedFile
        ? model.tier === 'free'
            ? 0
            : Number(selectedFile.price_value ?? 0)
        : model.tier === 'free'
          ? 0
          : Number(model.price_value ?? parsePriceValue(model.price)) || 0;

    const isFree = model.tier === 'free' || numericPrice <= 0;
    const formatIdr = (val) =>
        `Rp ${Math.round(Number(val || 0)).toLocaleString('id-ID')}`;
    const activePriceLabel = isFree
        ? lang === 'id'
            ? 'Gratis'
            : 'Free'
        : formatIdr(numericPrice);
    const activeFormatLabel = selectedFile
        ? selectedFile.formatExt
        : modelFiles.length > 1
          ? `${modelFiles.length} Format`
          : model.formatExt;
    const activeSizeLabel = selectedFile
        ? selectedFile.size_label
        : model.fileSize;

    const [paymentMethod, setPaymentMethod] = useState('qris');
    const [selectedQris, setSelectedQris] = useState('qris_realtime');
    const [selectedWallet, setSelectedWallet] = useState('gopay');
    const [walletPhone, setWalletPhone] = useState('');
    const [selectedBank, setSelectedBank] = useState('bca');
    const [selectedRetail, setSelectedRetail] = useState('alfamart');

    const serviceFee = isFree
        ? 0
        : calculateServiceFee(numericPrice, paymentMethod);
    const totalAmount = isFree ? 0 : numericPrice + serviceFee;
    const serviceFeeLabel = formatIdr(serviceFee);
    const totalPriceLabel = isFree ? 'Rp 0' : formatIdr(totalAmount);

    const [order, setOrder] = useState(existingOrder);
    const [pendingOrder, setPendingOrder] = useState(initialPendingOrder);
    const [justPaid, setJustPaid] = useState(false);
    const [qrisSecondsLeft, setQrisSecondsLeft] = useState(900);
    const [paying, setPaying] = useState(false);
    const [checkingStatus, setCheckingStatus] = useState(false);
    const [errorText, setErrorText] = useState('');
    const [copiedField, setCopiedField] = useState(null);

    const handleCopyText = (text, field) => {
        if (!text || typeof navigator === 'undefined' || !navigator.clipboard) {
            return;
        }
        navigator.clipboard.writeText(String(text)).then(() => {
            setCopiedField(field);
            setTimeout(() => setCopiedField(null), 1800);
        });
    };

    const canDownload = isFree || Boolean(order);
    const isWaitingQris = !canDownload && Boolean(pendingOrder);

    useEffect(() => {
        if (!isWaitingQris) {
            return;
        }
        const timer = setInterval(() => {
            setQrisSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [isWaitingQris]);

    useEffect(() => {
        if (!isWaitingQris) {
            return;
        }
        const query = selectedFile
            ? `?file=${encodeURIComponent(selectedFile.id)}`
            : '';
        const poller = setInterval(async () => {
            try {
                const res = await fetch(
                    `/models/${encodeURIComponent(model.id)}/payment-status${query}`,
                    { headers: { Accept: 'application/json' } },
                );
                if (!res.ok) {
                    return;
                }
                const data = await res.json();
                if (data?.status === 'paid' && data?.order) {
                    setPendingOrder(null);
                    setOrder(data.order);
                    setJustPaid(true);
                    removeFromCart(model.id);
                }
            } catch {
                // Silent retry on next tick
            }
        }, 5000);
        return () => clearInterval(poller);
    }, [isWaitingQris, model.id, selectedFile?.id]);

    const formatCountdown = (totalSec) => {
        const mins = Math.floor(totalSec / 60);
        const secs = totalSec % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };
    const fileParam = selectedFile
        ? `file=${encodeURIComponent(selectedFile.id)}`
        : '';
    const downloadHref = isFree
        ? `/models/${encodeURIComponent(model.id)}/download${fileParam ? `?${fileParam}` : ''}`
        : `/models/${encodeURIComponent(model.id)}/download?premium=1${fileParam ? `&${fileParam}` : ''}`;

    const handlePay = async () => {
        setErrorText('');

        if (paymentMethod === 'ewallet') {
            const phoneDigits = walletPhone.replace(/\D/g, '');
            if (phoneDigits.length < 9) {
                const walletLabel =
                    EWALLET_PROVIDERS.find((w) => w.id === selectedWallet)
                        ?.name || 'E-Wallet';
                setErrorText(
                    lang === 'id'
                        ? `Masukkan nomor HP akun ${walletLabel} Anda.`
                        : `Please enter your ${walletLabel} phone number.`,
                );
                return;
            }
        }

        const activeChannelCode =
            paymentMethod === 'qris'
                ? QRIS_CHANNELS.find((q) => q.id === selectedQris)?.code ||
                  'QRIS'
                : paymentMethod === 'ewallet'
                  ? EWALLET_PROVIDERS.find((w) => w.id === selectedWallet)?.code ||
                    'GOPAY'
                  : paymentMethod === 'va'
                    ? VA_BANKS.find((b) => b.id === selectedBank)?.code || '014'
                    : RETAIL_OUTLETS.find((r) => r.id === selectedRetail)
                          ?.code || 'ALFAMART';

        setPaying(true);

        try {
            const res = await fetch(
                `/models/${encodeURIComponent(model.id)}/pay`,
                {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        'X-XSRF-TOKEN': getCsrfToken(),
                    },
                    body: JSON.stringify({
                        payment_method: paymentMethod,
                        payment_channel: activeChannelCode,
                        model_title: model.title,
                        amount: totalAmount,
                        file_id: selectedFile?.id ?? null,
                        await_qris: paymentMethod === 'qris',
                    }),
                },
            );

            const data = await res.json();
            if (!res.ok) {
                setErrorText(data?.message || 'Pembayaran gagal diproses.');
                return;
            }

            if (data?.order?.status === 'pending') {
                setPendingOrder(data.order);
                setQrisSecondsLeft(900);
                return;
            }

            setPendingOrder(null);
            setOrder(data.order);
            setJustPaid(true);
            removeFromCart(model.id);
        } catch {
            setErrorText(
                lang === 'id'
                    ? 'Terjadi kesalahan jaringan saat memproses pembayaran.'
                    : 'Network error while processing payment.',
            );
        } finally {
            setPaying(false);
        }
    };

    const handleCheckZannPayStatus = async () => {
        setErrorText('');
        setCheckingStatus(true);
        try {
            const query = selectedFile
                ? `?file=${encodeURIComponent(selectedFile.id)}`
                : '';
            const res = await fetch(
                `/models/${encodeURIComponent(model.id)}/payment-status${query}`,
                {
                    headers: { Accept: 'application/json' },
                },
            );
            const data = await res.json();
            if (!res.ok) {
                setErrorText(
                    data?.message || 'Gagal memeriksa status pembayaran.',
                );
                return;
            }
            if (data?.status === 'paid' && data?.order) {
                setPendingOrder(null);
                setOrder(data.order);
                removeFromCart(model.id);
                return;
            }
            setErrorText(
                lang === 'id'
                    ? 'Pembayaran masih berstatus pending di ZannPay. Selesaikan pembayaran terlebih dahulu.'
                    : 'Payment is still pending in ZannPay.',
            );
        } catch {
            setErrorText('Gagal menghubungi server.');
        } finally {
            setCheckingStatus(false);
        }
    };

    const handleConfirmQris = async () => {
        setErrorText('');
        setPaying(true);

        try {
            const res = await fetch(
                `/models/${encodeURIComponent(model.id)}/pay`,
                {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        'X-XSRF-TOKEN': getCsrfToken(),
                    },
                    body: JSON.stringify({
                        payment_method: 'qris',
                        model_title: model.title,
                        amount: totalAmount,
                        file_id: selectedFile?.id ?? null,
                        confirm_qris: true,
                    }),
                },
            );

            const data = await res.json();
            if (!res.ok) {
                setErrorText(
                    data?.message || 'Gagal memverifikasi pembayaran QRIS.',
                );
                return;
            }

            setPendingOrder(null);
            setOrder(data.order);
            setJustPaid(true);
            removeFromCart(model.id);
        } catch {
            setErrorText(
                lang === 'id'
                    ? 'Terjadi kesalahan jaringan saat memverifikasi QRIS.'
                    : 'Network error while verifying QRIS.',
            );
        } finally {
            setPaying(false);
        }
    };

    const selectedMethodSummary =
        paymentMethod === 'qris'
            ? QRIS_CHANNELS.find((q) => q.id === selectedQris)?.name || 'QRIS'
            : paymentMethod === 'va'
              ? `VA ${VA_BANKS.find((b) => b.id === selectedBank)?.name || 'Bank'}`
              : paymentMethod === 'retail'
                ? RETAIL_OUTLETS.find((r) => r.id === selectedRetail)?.name ||
                  'Retail'
                : EWALLET_PROVIDERS.find((w) => w.id === selectedWallet)
                      ?.name || 'E-Wallet';

    return (
        <div
            className={`min-h-dvh bg-[#F5F8FC] text-td-canvas transition-colors duration-300 lg:pb-0 dark:bg-td-canvas dark:text-td-ink ${
                canDownload ? 'pb-0' : 'pb-24'
            }`}
        >
            <Head
                title={`${isFree ? 'Unduh' : 'Pembayaran'} - ${model.title} | ThreeDimensions`}
            />

            <Navbar
                tierFilter="all"
                onSelectTier={() => router.visit('/')}
                user={auth?.user}
                theme={theme}
                onToggleTheme={toggleTheme}
                lang={lang}
                setLang={setLang}
            />

            {/* Clean Checkout Header */}
            <header className="border-b border-[#DCE4F0] bg-white pt-20 pb-4 sm:pt-24 sm:pb-6 dark:border-td-surface dark:bg-td-recessed">
                <div className="mx-auto flex max-w-[1480px] flex-col gap-3.5 px-4 sm:gap-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link
                            href={`/models/${model.id}`}
                            aria-label={
                                lang === 'id'
                                    ? 'Kembali ke detail aset'
                                    : 'Back to asset'
                            }
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] text-td-canvas transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink dark:hover:border-td-blue-bright"
                        >
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M10 3.5L5.5 8L10 12.5"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </Link>

                        <div className="min-w-0 flex-1">
                            <h1 className="truncate font-display text-base font-bold tracking-tight text-td-canvas sm:text-xl dark:text-td-ink">
                                {canDownload
                                    ? lang === 'id'
                                        ? 'Aset Siap Diunduh'
                                        : 'Ready to Download'
                                    : lang === 'id'
                                      ? 'Pembayaran'
                                      : 'Checkout'}
                            </h1>
                            <p className="mt-0.5 truncate text-xs text-td-steel dark:text-td-text-soft">
                                {model.title} &middot; {activeFormatLabel} &middot; {activeSizeLabel}
                            </p>
                        </div>
                    </div>

                    {/* Clean Single-Row Step Indicator (Mobile & Desktop) */}
                    <div className="grid grid-cols-3 gap-1.5 text-[11px] font-semibold sm:flex sm:w-auto sm:items-center sm:gap-2">
                        {[
                            {
                                num: '1',
                                label: lang === 'id' ? 'Metode' : 'Method',
                                active: !isWaitingQris && !canDownload,
                                done: isWaitingQris || canDownload,
                            },
                            {
                                num: '2',
                                label: lang === 'id' ? 'Bayar' : 'Pay',
                                active: isWaitingQris,
                                done: canDownload,
                            },
                            {
                                num: '3',
                                label: lang === 'id' ? 'Unduh' : 'Download',
                                active: canDownload,
                                done: false,
                            },
                        ].map((step, idx) => (
                            <div
                                key={step.num}
                                className="flex min-w-0 items-center gap-2"
                            >
                                {idx > 0 && (
                                    <span
                                        aria-hidden="true"
                                        className="hidden h-px w-4 bg-[#DCE4F0] sm:inline-block sm:w-6 dark:bg-td-surface"
                                    />
                                )}
                                <span
                                    className={`inline-flex w-full items-center justify-center gap-1.5 truncate rounded-full border px-2 py-1.5 sm:w-auto sm:px-2.5 sm:py-1 ${
                                        step.active
                                            ? 'border-td-blue-bright bg-[#EEF5FC] text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright'
                                            : step.done
                                              ? 'border-[#DCE4F0] bg-[#F8FAFD] text-td-canvas dark:border-td-surface dark:bg-td-canvas dark:text-td-ink'
                                              : 'border-[#EDF2F8] bg-[#FAFBFD] text-td-steel sm:border-transparent sm:bg-transparent dark:border-td-surface dark:bg-td-canvas/40 dark:text-td-text-soft sm:dark:bg-transparent'
                                    }`}
                                >
                                    <span className="font-mono text-[10px]">
                                        {step.done ? '✓' : step.num}
                                    </span>
                                    <span className="truncate">{step.label}</span>
                                </span>
                            </div>
                        ))}
                    </div>

                    {auth?.user && (
                        <div className="hidden items-center gap-2.5 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-3 py-1.5 xl:flex dark:border-td-surface dark:bg-td-canvas/70">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EEF5FC] text-xs font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                {(auth.user.name || 'U')
                                    .slice(0, 1)
                                    .toUpperCase()}
                            </span>
                            <div className="min-w-0 max-w-[180px]">
                                <p className="truncate text-xs font-semibold leading-tight text-td-canvas dark:text-td-ink">
                                    {auth.user.name}
                                </p>
                                <p className="truncate text-[10px] text-td-steel dark:text-td-text-soft">
                                    {auth.user.email}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </header>

            <main className="mx-auto max-w-[1480px] px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
                {errorText && (
                    <div
                        role="alert"
                        className="mb-4 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]"
                    >
                        {errorText}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
                    {/* Left Column */}
                    <div
                        className={`lg:col-span-8 ${
                            canDownload || isWaitingQris
                                ? 'order-1'
                                : 'order-2 lg:order-1'
                        }`}
                    >
                        {canDownload ? (
                            <section className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-2xs dark:border-td-surface dark:bg-td-recessed">
                                <div className="relative overflow-hidden border-b border-[#DCECE2] bg-gradient-to-r from-[#ECFDF3] via-[#F0FDF4] to-[#F8FAFD] px-5 py-5 sm:px-6 dark:border-[#1E3A2B] dark:from-[#0F291E] dark:via-[#12261D] dark:to-td-recessed">
                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                        <div className="flex items-center gap-3.5">
                                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#16A34A] text-white shadow-sm ring-4 ring-[#16A34A]/15">
                                                <svg
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        d="M5 13l4 4L19 7"
                                                        stroke="currentColor"
                                                        strokeWidth="2.5"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </span>
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h2 className="font-display text-lg font-bold text-[#14532D] sm:text-xl dark:text-[#DCFCE7]">
                                                        {isFree
                                                            ? lang === 'id'
                                                                ? 'Aset Gratis Siap Diunduh'
                                                                : 'Free Asset Ready'
                                                            : justPaid
                                                              ? lang === 'id'
                                                                  ? 'Pembayaran Berhasil!'
                                                                  : 'Payment Successful!'
                                                              : lang === 'id'
                                                                ? 'Pembayaran Lunas'
                                                                : 'Payment Confirmed'}
                                                    </h2>
                                                    <span className="rounded-full bg-[#16A34A]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#15803D] dark:bg-[#22C55E]/20 dark:text-[#86EFAC]">
                                                        {isFree
                                                            ? 'Gratis'
                                                            : 'Lunas · Terverifikasi'}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-xs text-[#166534]/85 sm:text-sm dark:text-[#BBF7D0]/80">
                                                    {isFree
                                                        ? lang === 'id'
                                                            ? 'Akses unduhan aset 3D Anda sudah aktif.'
                                                            : 'Your 3D asset download access is ready.'
                                                        : lang === 'id'
                                                          ? 'Terima kasih! Pembayaran Anda telah diterima dan file 3D siap diunduh.'
                                                          : 'Thank you! Your payment is confirmed and your 3D files are ready.'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-5 sm:p-6">
                                    {order && (
                                        <div className="rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] p-4 dark:border-td-surface dark:bg-td-canvas/50">
                                            <div className="mb-3 flex items-center justify-between border-b border-[#E6EEF8] pb-2.5 dark:border-td-surface">
                                                <span className="text-[11px] font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                                    Bukti Pembayaran
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleCopyText(
                                                            order.order_code,
                                                            'paid-invoice',
                                                        )
                                                    }
                                                    className="cursor-pointer text-[11px] font-semibold text-td-blue hover:underline dark:text-td-blue-bright"
                                                >
                                                    {copiedField ===
                                                    'paid-invoice'
                                                        ? 'Invoice Tersalin'
                                                        : 'Salin No. Invoice'}
                                                </button>
                                            </div>
                                            <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
                                                <div>
                                                    <dt className="text-td-steel dark:text-td-text-soft">
                                                        No. Invoice
                                                    </dt>
                                                    <dd className="mt-1 truncate font-mono font-bold text-td-canvas dark:text-td-ink">
                                                        {order.order_code}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="text-td-steel dark:text-td-text-soft">
                                                        Tanggal Bayar
                                                    </dt>
                                                    <dd className="mt-1 truncate font-semibold">
                                                        {order.paid_at || '-'}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="text-td-steel dark:text-td-text-soft">
                                                        Metode
                                                    </dt>
                                                    <dd className="mt-1 font-semibold uppercase">
                                                        {order.payment_method}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="text-td-steel dark:text-td-text-soft">
                                                        Total Dibayar
                                                    </dt>
                                                    <dd className="mt-1 font-display text-sm font-bold text-td-blue dark:text-td-blue-bright">
                                                        {formatIdr(
                                                            order.amount || 0,
                                                        )}
                                                    </dd>
                                                </div>
                                            </dl>
                                        </div>
                                    )}

                                    {!selectedFile && modelFiles.length > 1 ? (
                                        <div className="mt-5 space-y-2.5">
                                            <div className="flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
                                                <div className="flex items-center justify-between gap-2 sm:justify-start">
                                                    <span className="font-semibold text-td-canvas dark:text-td-ink">
                                                        {lang === 'id'
                                                            ? 'Unduh Per Format'
                                                            : 'Download Per Format'}
                                                    </span>
                                                    <span className="text-td-steel dark:text-td-text-soft">
                                                        {model.fileSize}
                                                    </span>
                                                </div>
                                                <a
                                                    href={`/models/${encodeURIComponent(model.id)}/download?download_group=all`}
                                                    className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-td-blue/40 bg-[#EEF5FC] px-3 text-xs font-bold text-td-blue transition-colors hover:bg-td-blue hover:text-white sm:h-8 sm:w-auto sm:text-[11px] dark:border-td-blue-bright/40 dark:bg-td-blue/20 dark:text-td-blue-bright"
                                                >
                                                    <span>Unduh Semua Folder (.zip)</span>
                                                </a>
                                            </div>
                                            <div className="space-y-2">
                                                {modelFiles.map((fileItem) => (
                                                    <div
                                                        key={fileItem.id}
                                                        className="flex items-center justify-between gap-2.5 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-3 py-2.5 sm:px-3.5 dark:border-td-surface dark:bg-td-canvas/60"
                                                    >
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <span className="shrink-0 rounded bg-td-blue-bright/15 px-1.5 py-0.5 text-[10px] font-bold text-td-blue uppercase dark:text-td-blue-bright">
                                                                    {(
                                                                        fileItem.ext ||
                                                                        'FILE'
                                                                    ).toUpperCase()}
                                                                </span>
                                                                <span className="truncate text-xs font-semibold text-td-canvas dark:text-td-ink">
                                                                    {fileItem.name}
                                                                </span>
                                                            </div>
                                                            <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                                {fileItem.size_label}
                                                            </p>
                                                        </div>
                                                        <a
                                                            href={`/models/${encodeURIComponent(model.id)}/download?file=${encodeURIComponent(fileItem.id)}`}
                                                            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-td-blue-bright px-3 text-xs font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0] sm:px-3.5"
                                                        >
                                                            <span>
                                                                {lang === 'id'
                                                                    ? 'Unduh'
                                                                    : 'Download'}
                                                            </span>
                                                        </a>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
                                                <Link
                                                    href="/pesanan"
                                                    className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl border border-td-blue/40 bg-td-blue-bright/10 px-5 py-2 text-sm font-semibold text-td-blue transition-colors hover:bg-td-blue-bright/20 dark:border-td-blue-bright/40 dark:text-td-blue-bright"
                                                >
                                                    {lang === 'id'
                                                        ? 'Lihat di Aset Saya'
                                                        : 'View in My Assets'}
                                                </Link>
                                                <Link
                                                    href="/"
                                                    className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-5 py-2 text-sm font-semibold text-td-canvas transition-colors hover:border-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-ink"
                                                >
                                                    {lang === 'id'
                                                        ? 'Kembali ke Katalog'
                                                        : 'Back to Catalog'}
                                                </Link>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                                            <a
                                                href={downloadHref}
                                                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-td-blue-bright px-5 py-2.5 text-sm font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0] sm:w-auto sm:flex-1"
                                            >
                                                <svg
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        d="M12 4v11m0 0-4-4m4 4 4-4M5 19.5h14"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                                <span>
                                                    {lang === 'id'
                                                        ? `Unduh ${activeFormatLabel}`
                                                        : `Download ${activeFormatLabel}`}
                                                </span>
                                            </a>
                                            <Link
                                                href="/"
                                                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-5 py-2.5 text-sm font-semibold text-td-canvas transition-colors hover:border-td-blue sm:w-auto dark:border-td-steel dark:bg-td-surface dark:text-td-ink"
                                            >
                                                {lang === 'id'
                                                    ? 'Katalog'
                                                    : 'Catalog'}
                                            </Link>
                                        </div>
                                    )}
                                    {(extraDownloads?.textureCount > 0 ||
                                        extraDownloads?.licenseCount > 0) && (
                                        <div className="mt-4 rounded-xl border border-[#DCE4F0] bg-[#FAFBFD] p-4 dark:border-td-surface dark:bg-td-canvas/50">
                                            <p className="text-[11px] font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                                Folder Tekstur &amp; Lisensi
                                            </p>
                                            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-2.5">
                                                {extraDownloads.textureCount >
                                                    0 && (
                                                    <a
                                                        href={`/models/${encodeURIComponent(model.id)}/download?download_group=textures`}
                                                        className="inline-flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-[#C5D3E6] bg-white px-3.5 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue hover:text-td-blue sm:h-9 sm:w-auto sm:justify-start dark:border-td-surface dark:bg-td-recessed dark:text-td-ink dark:hover:border-td-blue-bright"
                                                    >
                                                        <span className="truncate">
                                                            Unduh Folder Tekstur (.zip)
                                                        </span>
                                                        <span className="shrink-0 rounded bg-[#EEF5FC] px-1.5 py-0.5 font-mono text-[10px] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                                            {
                                                                extraDownloads.textureCount
                                                            }{' '}
                                                            file
                                                        </span>
                                                    </a>
                                                )}
                                                {extraDownloads.licenseCount >
                                                    0 && (
                                                    <a
                                                        href={`/models/${encodeURIComponent(model.id)}/download?download_group=licenses`}
                                                        className="inline-flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-[#C5D3E6] bg-white px-3.5 text-xs font-semibold text-td-canvas transition-colors hover:border-td-blue hover:text-td-blue sm:h-9 sm:w-auto sm:justify-start dark:border-td-surface dark:bg-td-recessed dark:text-td-ink dark:hover:border-td-blue-bright"
                                                    >
                                                        <span className="truncate">
                                                            Unduh File Lisensi
                                                            {extraDownloads.licenseCount >
                                                            1
                                                                ? ' (.zip)'
                                                                : ''}
                                                        </span>
                                                        <span className="shrink-0 rounded bg-[#EEF5FC] px-1.5 py-0.5 font-mono text-[10px] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                                            {
                                                                extraDownloads.licenseCount
                                                            }{' '}
                                                            file
                                                        </span>
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </section>
                        ) : isWaitingQris ? (
                            <section className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-2xs dark:border-td-surface dark:bg-td-recessed">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF2F8] px-4 py-3.5 sm:px-6 dark:border-td-surface">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-8 items-center rounded-lg bg-white px-2 dark:shadow-2xs">
                                            <img
                                                src="/images/payments/qris.webp"
                                                alt="QRIS"
                                                className="h-5 w-auto object-contain"
                                            />
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <span className="relative flex h-2.5 w-2.5">
                                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-td-blue-bright opacity-75" />
                                                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-td-blue-bright" />
                                            </span>
                                            <h2 className="text-sm font-bold sm:text-base">
                                                {lang === 'id'
                                                    ? 'Menunggu Pembayaran QRIS'
                                                    : 'Waiting for QRIS Payment'}
                                            </h2>
                                        </div>
                                    </div>
                                    <span className="rounded-lg bg-[#EEF5FC] px-2.5 py-1 font-mono text-xs font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                        {lang === 'id' ? 'Berlaku ' : 'Expires '}
                                        {formatCountdown(qrisSecondsLeft)}
                                    </span>
                                </div>

                                <div className="space-y-5 p-4 sm:p-6">
                                    {/* Invoice & Total Nominal Bar */}
                                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] px-3.5 py-2.5 dark:border-td-surface dark:bg-td-canvas/60">
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-semibold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                                    Kode Invoice
                                                </p>
                                                <p className="truncate font-mono text-xs font-bold text-td-canvas dark:text-td-ink">
                                                    {pendingOrder?.order_code}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleCopyText(
                                                        pendingOrder?.order_code,
                                                        'invoice',
                                                    )
                                                }
                                                className="shrink-0 cursor-pointer rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1 text-[11px] font-semibold text-td-blue transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-blue-bright"
                                            >
                                                {copiedField === 'invoice'
                                                    ? 'Tersalin'
                                                    : 'Salin'}
                                            </button>
                                        </div>

                                        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] px-3.5 py-2.5 dark:border-td-surface dark:bg-td-canvas/60">
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-semibold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                                    Total Pembayaran
                                                </p>
                                                <p className="font-display text-sm font-bold text-td-blue dark:text-td-blue-bright">
                                                    {pendingOrder?.amount > 0
                                                        ? formatIdr(
                                                              pendingOrder.amount,
                                                          )
                                                        : totalPriceLabel}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleCopyText(
                                                        Math.round(
                                                            pendingOrder?.amount > 0
                                                                ? pendingOrder.amount
                                                                : totalAmount,
                                                        ),
                                                        'amount',
                                                    )
                                                }
                                                className="shrink-0 cursor-pointer rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1 text-[11px] font-semibold text-td-blue transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:text-td-blue-bright"
                                            >
                                                {copiedField === 'amount'
                                                    ? 'Tersalin'
                                                    : 'Salin Nominal'}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Main QRIS Card + Instructions */}
                                    <div className="grid grid-cols-1 gap-5 rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-4 sm:p-5 md:grid-cols-12 dark:border-td-surface dark:bg-td-canvas/60">
                                        <div className="flex flex-col items-center justify-center rounded-xl border border-[#DCE4F0] bg-white p-4 text-center shadow-2xs md:col-span-6 dark:border-td-surface">
                                            <div className="mb-3 flex w-full items-center justify-between border-b border-[#EDF2F8] pb-2">
                                                <img
                                                    src="/images/payments/qris.webp"
                                                    alt="QRIS"
                                                    className="h-5 w-auto object-contain"
                                                />
                                                <span className="text-[10px] font-bold tracking-wider text-td-steel uppercase">
                                                    ThreeDimensions
                                                </span>
                                            </div>

                                            {pendingOrder?.qr_url ? (
                                                <img
                                                    src={pendingOrder.qr_url}
                                                    alt="QRIS ZannPay"
                                                    className="h-48 w-48 object-contain"
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center">
                                                    <QrisCodeBox
                                                        seed={`${pendingOrder?.order_code || model.id}-${pendingOrder?.amount > 0 ? formatIdr(pendingOrder.amount) : totalPriceLabel}`}
                                                        amountLabel={
                                                            pendingOrder?.amount > 0
                                                                ? formatIdr(
                                                                      pendingOrder.amount,
                                                                  )
                                                                : totalPriceLabel
                                                        }
                                                    />
                                                </div>
                                            )}

                                            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 border-t border-[#EDF2F8] pt-2.5">
                                                {[
                                                    'gopay',
                                                    'ovo',
                                                    'dana',
                                                    'shopeepay',
                                                    'linkaja',
                                                ].map((logo) => (
                                                    <img
                                                        key={logo}
                                                        src={`/images/payments/${logo}.webp`}
                                                        alt={logo}
                                                        className="h-4 w-auto object-contain opacity-85"
                                                    />
                                                ))}
                                            </div>

                                            {pendingOrder?.checkout_url && (
                                                <a
                                                    href={pendingOrder.checkout_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-td-blue hover:underline"
                                                >
                                                    Buka Halaman Pembayaran ZannPay &rarr;
                                                </a>
                                            )}
                                        </div>

                                        <div className="flex flex-col justify-between space-y-4 md:col-span-6">
                                            <div>
                                                <p className="text-xs font-bold tracking-wider text-td-canvas uppercase dark:text-td-ink">
                                                    {lang === 'id'
                                                        ? 'Cara Bayar dengan QRIS'
                                                        : 'How to Pay with QRIS'}
                                                </p>
                                                <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-td-steel dark:text-td-text-soft">
                                                    <li className="flex items-start gap-2.5">
                                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-td-blue-bright/15 text-[11px] font-bold text-td-blue dark:text-td-blue-bright">
                                                            1
                                                        </span>
                                                        <span>
                                                            Buka aplikasi{' '}
                                                            <strong className="text-td-canvas dark:text-td-ink">
                                                                GoPay, OVO, DANA,
                                                                ShopeePay
                                                            </strong>{' '}
                                                            atau{' '}
                                                            <strong className="text-td-canvas dark:text-td-ink">
                                                                Mobile Banking
                                                            </strong>{' '}
                                                            Anda.
                                                        </span>
                                                    </li>
                                                    <li className="flex items-start gap-2.5">
                                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-td-blue-bright/15 text-[11px] font-bold text-td-blue dark:text-td-blue-bright">
                                                            2
                                                        </span>
                                                        <span>
                                                            Pilih menu{' '}
                                                            <strong className="text-td-canvas dark:text-td-ink">
                                                                Scan / Bayar QRIS
                                                            </strong>{' '}
                                                            lalu arahkan kamera ke
                                                            kode QR di samping.
                                                        </span>
                                                    </li>
                                                    <li className="flex items-start gap-2.5">
                                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-td-blue-bright/15 text-[11px] font-bold text-td-blue dark:text-td-blue-bright">
                                                            3
                                                        </span>
                                                        <span>
                                                            Pastikan nominal
                                                            sesuai, selesaikan
                                                            pembayaran, lalu klik{' '}
                                                            <strong className="text-td-canvas dark:text-td-ink">
                                                                Refresh Status Pembayaran
                                                            </strong>
                                                            .
                                                        </span>
                                                    </li>
                                                </ol>
                                            </div>

                                            <div className="flex items-center gap-2.5 rounded-xl border border-[#DCE4F0] bg-white px-3 py-2.5 dark:border-td-surface dark:bg-td-recessed">
                                                <span className="flex h-7 w-16 shrink-0 items-center justify-center rounded-md bg-white px-1">
                                                    <img
                                                        src="/images/payments/zannpay.webp"
                                                        alt="ZannPay"
                                                        className="h-4 w-auto object-contain"
                                                    />
                                                </span>
                                                <p className="text-[11px] text-td-steel dark:text-td-text-soft">
                                                    Terverifikasi otomatis oleh
                                                    gateway{' '}
                                                    <strong className="text-td-canvas dark:text-td-ink">
                                                        ZannPay
                                                    </strong>
                                                    .
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                        <button
                                            type="button"
                                            disabled={checkingStatus}
                                            onClick={handleCheckZannPayStatus}
                                            className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-td-blue-bright px-5 py-2.5 text-sm font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0] disabled:opacity-60"
                                        >
                                            <svg
                                                className={`h-4 w-4 ${checkingStatus ? 'animate-spin' : ''}`}
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >
                                                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                                                <polyline points="21 3 21 9 15 9" />
                                            </svg>
                                            <span>
                                                {checkingStatus
                                                    ? lang === 'id'
                                                        ? 'Memeriksa Status Pembayaran...'
                                                        : 'Checking Payment Status...'
                                                    : lang === 'id'
                                                      ? 'Refresh Status Pembayaran'
                                                      : 'Refresh Payment Status'}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </section>
                        ) : (
                            <section className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-2xs dark:border-td-surface dark:bg-td-recessed">
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF2F8] px-4 py-3.5 sm:px-5 dark:border-td-surface">
                                        <div>
                                            <h2 className="text-sm font-bold sm:text-base">
                                                {lang === 'id'
                                                    ? 'Metode Pembayaran'
                                                    : 'Payment Method'}
                                            </h2>
                                            <p className="text-[11px] text-td-steel dark:text-td-text-soft">
                                                {lang === 'id'
                                                    ? 'Pilih metode pembayaran yang paling nyaman untuk Anda.'
                                                    : 'Choose your preferred payment method.'}
                                            </p>
                                        </div>
                                        <span className="rounded-full bg-[#EEF5FC] px-3 py-1 text-[11px] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                            {selectedMethodSummary}
                                        </span>
                                    </div>

                                    <div className="space-y-5 p-3.5 sm:space-y-6 sm:p-6">
                                        {/* 1. QRIS Instan (5 Kanal ZannPay) */}
                                        <div>
                                            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1.5 sm:mb-3 sm:gap-2">
                                                <span className="text-[11px] font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                                    QRIS
                                                </span>
                                                <span className="text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                                                    Biaya 1% + Rp 100 &middot; Instan
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5 xl:grid-cols-3">
                                                {QRIS_CHANNELS.map((channel) => {
                                                    const isQrisActive =
                                                        paymentMethod ===
                                                            'qris' &&
                                                        selectedQris ===
                                                            channel.id;
                                                    return (
                                                        <button
                                                            key={channel.id}
                                                            type="button"
                                                            onClick={() => {
                                                                setPaymentMethod(
                                                                    'qris',
                                                                );
                                                                setSelectedQris(
                                                                    channel.id,
                                                                );
                                                                setErrorText(
                                                                    '',
                                                                );
                                                            }}
                                                            aria-pressed={
                                                                isQrisActive
                                                            }
                                                            className={`group relative flex cursor-pointer items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all duration-150 sm:gap-3 sm:p-3 ${
                                                                isQrisActive
                                                                    ? 'border-td-blue-bright bg-[#F3F8FE] shadow-xs ring-2 ring-td-blue-bright/20 dark:bg-td-blue/15'
                                                                    : 'border-[#DCE4F0] bg-white shadow-[0_1px_2px_rgba(24,28,36,0.03)] hover:-translate-y-0.5 hover:border-[#BFD2EA] hover:shadow-xs dark:border-td-surface dark:bg-td-canvas/70 dark:hover:border-td-blue/50'
                                                            }`}
                                                        >
                                                            <span className="flex h-9 w-14 shrink-0 items-center justify-center rounded-lg bg-white px-1.5 sm:h-10 sm:w-16 dark:shadow-2xs">
                                                                <img
                                                                    src={
                                                                        channel.logo
                                                                    }
                                                                    alt={
                                                                        channel.name
                                                                    }
                                                                    className="h-6 w-auto max-w-full object-contain transition-transform duration-150 group-hover:scale-105"
                                                                />
                                                            </span>
                                                            <div className="min-w-0 flex-1 pr-5">
                                                                <p className="truncate text-xs font-bold text-td-canvas dark:text-td-ink">
                                                                    {
                                                                        channel.name
                                                                    }
                                                                </p>
                                                                <p className="truncate text-[10px] text-td-steel dark:text-td-text-soft">
                                                                    Semua E-Wallet &amp; M-Banking
                                                                </p>
                                                            </div>
                                                            {isQrisActive && (
                                                                <span
                                                                    aria-hidden="true"
                                                                    className="absolute top-2.5 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-td-blue-bright text-white"
                                                                >
                                                                    <svg
                                                                        className="h-2.5 w-2.5"
                                                                        viewBox="0 0 24 24"
                                                                        fill="none"
                                                                        stroke="currentColor"
                                                                        strokeWidth="3.5"
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                    >
                                                                        <polyline points="20 6 9 17 4 12" />
                                                                    </svg>
                                                                </span>
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* 2. E-Wallet (All 6 ZannPay Channels) */}
                                        <div className="border-t border-[#EDF2F8] pt-5 dark:border-td-surface">
                                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                                <p className="text-[11px] font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                                    E-Wallet
                                                </p>
                                                <span className="text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                                                    Biaya 2% &middot; Verifikasi Instan
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 xl:grid-cols-6">
                                                {EWALLET_PROVIDERS.map(
                                                    (wallet) => {
                                                        const isWalletActive =
                                                            paymentMethod ===
                                                                'ewallet' &&
                                                            selectedWallet ===
                                                                wallet.id;
                                                        return (
                                                            <button
                                                                key={wallet.id}
                                                                type="button"
                                                                onClick={() => {
                                                                    setPaymentMethod(
                                                                        'ewallet',
                                                                    );
                                                                    setSelectedWallet(
                                                                        wallet.id,
                                                                    );
                                                                    setErrorText(
                                                                        '',
                                                                    );
                                                                }}
                                                                aria-pressed={
                                                                    isWalletActive
                                                                }
                                                                className={`group relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-center transition-all duration-150 sm:gap-2 sm:px-3 sm:py-3 ${
                                                                    isWalletActive
                                                                        ? 'border-td-blue-bright bg-[#F3F8FE] shadow-xs ring-2 ring-td-blue-bright/20 dark:bg-td-blue/15'
                                                                        : 'border-[#DCE4F0] bg-white shadow-[0_1px_2px_rgba(24,28,36,0.03)] hover:-translate-y-0.5 hover:border-[#BFD2EA] hover:shadow-xs dark:border-td-surface dark:bg-td-canvas/70 dark:hover:border-td-blue/50'
                                                                }`}
                                                            >
                                                                {isWalletActive && (
                                                                    <span
                                                                        aria-hidden="true"
                                                                        className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-td-blue-bright text-white"
                                                                    >
                                                                        <svg
                                                                            className="h-2.5 w-2.5"
                                                                            viewBox="0 0 24 24"
                                                                            fill="none"
                                                                            stroke="currentColor"
                                                                            strokeWidth="3.5"
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                        >
                                                                            <polyline points="20 6 9 17 4 12" />
                                                                        </svg>
                                                                    </span>
                                                                )}
                                                                <span className="flex h-9 w-full items-center justify-center rounded-lg px-1.5 sm:h-10 sm:px-2 dark:bg-white">
                                                                    <img
                                                                        src={`/images/payments/${wallet.id}.webp`}
                                                                        alt={
                                                                            wallet.name
                                                                        }
                                                                        className="h-6 w-auto max-w-[92px] object-contain transition-transform duration-150 group-hover:scale-105 sm:h-7 sm:max-w-[120px]"
                                                                    />
                                                                </span>
                                                                <span className="text-xs font-semibold text-td-canvas dark:text-td-ink">
                                                                    {
                                                                        wallet.name
                                                                    }
                                                                </span>
                                                            </button>
                                                        );
                                                    },
                                                )}
                                            </div>

                                            {paymentMethod === 'ewallet' && (
                                                <div className="mt-3 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] p-3.5 dark:border-td-surface dark:bg-td-canvas/50">
                                                    <label className="block text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                                        Nomor HP Terdaftar (
                                                        {
                                                            EWALLET_PROVIDERS.find(
                                                                (w) =>
                                                                    w.id ===
                                                                    selectedWallet,
                                                            )?.name
                                                        }
                                                        )
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        inputMode="tel"
                                                        value={walletPhone}
                                                        onChange={(e) =>
                                                            setWalletPhone(
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="0812 3456 7890"
                                                        className="mt-1.5 h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-sm font-medium focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-recessed"
                                                    />
                                                </div>
                                            )}
                                        </div>

                                        {/* 3. Virtual Account / Bank (ZannPay kode-bank) */}
                                        <div className="border-t border-[#EDF2F8] pt-5 dark:border-td-surface">
                                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                                <p className="text-[11px] font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                                    Virtual Account / Transfer Bank
                                                </p>
                                                <span className="text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                                                    Biaya Rp 2.500 &middot; Cek Otomatis
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5">
                                                {VA_BANKS.map((bank) => {
                                                    const isBankActive =
                                                        paymentMethod ===
                                                            'va' &&
                                                        selectedBank ===
                                                            bank.id;
                                                    return (
                                                        <button
                                                            key={bank.id}
                                                            type="button"
                                                            onClick={() => {
                                                                setPaymentMethod(
                                                                    'va',
                                                                );
                                                                setSelectedBank(
                                                                    bank.id,
                                                                );
                                                                setErrorText(
                                                                    '',
                                                                );
                                                            }}
                                                            aria-pressed={
                                                                isBankActive
                                                            }
                                                            className={`group relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-center transition-all duration-150 sm:gap-2 sm:px-3 sm:py-3 ${
                                                                isBankActive
                                                                    ? 'border-td-blue-bright bg-[#F3F8FE] shadow-xs ring-2 ring-td-blue-bright/20 dark:bg-td-blue/15'
                                                                    : 'border-[#DCE4F0] bg-white shadow-[0_1px_2px_rgba(24,28,36,0.03)] hover:-translate-y-0.5 hover:border-[#BFD2EA] hover:shadow-xs dark:border-td-surface dark:bg-td-canvas/70 dark:hover:border-td-blue/50'
                                                            }`}
                                                        >
                                                            {isBankActive && (
                                                                <span
                                                                    aria-hidden="true"
                                                                    className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-td-blue-bright text-white"
                                                                >
                                                                    <svg
                                                                        className="h-2.5 w-2.5"
                                                                        viewBox="0 0 24 24"
                                                                        fill="none"
                                                                        stroke="currentColor"
                                                                        strokeWidth="3.5"
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                    >
                                                                        <polyline points="20 6 9 17 4 12" />
                                                                    </svg>
                                                                </span>
                                                            )}
                                                            <span className="flex h-9 w-full items-center justify-center rounded-lg px-1.5 sm:h-10 sm:px-2 dark:bg-white">
                                                                <img
                                                                    src={`/images/payments/${bank.id}.webp`}
                                                                    alt={
                                                                        bank.name
                                                                    }
                                                                    className="h-6 w-auto max-w-[92px] object-contain transition-transform duration-150 group-hover:scale-105 sm:h-7 sm:max-w-[116px]"
                                                                />
                                                            </span>
                                                            <span className="text-xs font-semibold text-td-canvas dark:text-td-ink">
                                                                VA {bank.name}
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* 4. Gerai Retail (ZannPay Retail) */}
                                        <div className="border-t border-[#EDF2F8] pt-5 dark:border-td-surface">
                                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                                <p className="text-[11px] font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                                    Gerai Retail Tunai
                                                </p>
                                                <span className="text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                                                    Biaya Rp 3.000 &middot; Bayar di Kasir
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                                {RETAIL_OUTLETS.map(
                                                    (outlet) => {
                                                        const isOutletActive =
                                                            paymentMethod ===
                                                                'retail' &&
                                                            selectedRetail ===
                                                                outlet.id;
                                                        return (
                                                            <button
                                                                key={outlet.id}
                                                                type="button"
                                                                onClick={() => {
                                                                    setPaymentMethod(
                                                                        'retail',
                                                                    );
                                                                    setSelectedRetail(
                                                                        outlet.id,
                                                                    );
                                                                    setErrorText(
                                                                        '',
                                                                    );
                                                                }}
                                                                aria-pressed={
                                                                    isOutletActive
                                                                }
                                                                className={`group flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all duration-150 ${
                                                                    isOutletActive
                                                                        ? 'border-td-blue-bright bg-[#F3F8FE] shadow-xs ring-2 ring-td-blue-bright/20 dark:bg-td-blue/15'
                                                                        : 'border-[#DCE4F0] bg-white shadow-[0_1px_2px_rgba(24,28,36,0.03)] hover:-translate-y-0.5 hover:border-[#BFD2EA] hover:shadow-xs dark:border-td-surface dark:bg-td-canvas/70 dark:hover:border-td-blue/50'
                                                                }`}
                                                            >
                                                                <div className="flex min-w-0 items-center gap-3">
                                                                    <span className="flex h-10 w-24 shrink-0 items-center justify-center rounded-lg bg-white px-2 dark:shadow-2xs">
                                                                        <img
                                                                            src={`/images/payments/${outlet.id}.webp`}
                                                                            alt={
                                                                                outlet.name
                                                                            }
                                                                            className="h-7 w-auto max-w-[112px] object-contain transition-transform duration-150 group-hover:scale-105"
                                                                        />
                                                                    </span>
                                                                    <div className="min-w-0">
                                                                        <p className="text-xs font-bold text-td-canvas dark:text-td-ink">
                                                                            {
                                                                                outlet.name
                                                                            }
                                                                        </p>
                                                                        <p className="text-[11px] text-td-steel dark:text-td-text-soft">
                                                                            Bayar
                                                                            di
                                                                            kasir
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                <span
                                                                    aria-hidden="true"
                                                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                                                                        isOutletActive
                                                                            ? 'border-td-blue-bright bg-td-blue-bright text-white'
                                                                            : 'border-[#C5D3E6] bg-white dark:border-td-steel dark:bg-transparent'
                                                                    }`}
                                                                >
                                                                    {isOutletActive && (
                                                                        <svg
                                                                            className="h-3 w-3"
                                                                            viewBox="0 0 24 24"
                                                                            fill="none"
                                                                            stroke="currentColor"
                                                                            strokeWidth="3"
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                        >
                                                                            <polyline points="20 6 9 17 4 12" />
                                                                        </svg>
                                                                    )}
                                                                </span>
                                                            </button>
                                                        );
                                                    },
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </section>
                        )}
                    </div>

                    {/* Right Column: Order Summary */}
                    <aside
                        className={`lg:col-span-4 ${
                            canDownload || isWaitingQris
                                ? 'order-2'
                                : 'order-1 lg:order-2'
                        }`}
                    >
                        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-4 shadow-2xs sm:p-6 lg:sticky lg:top-24 dark:border-td-surface dark:bg-td-recessed">
                            <div className="flex items-center justify-between gap-2 border-b border-[#EDF2F8] pb-3 sm:pb-3.5 dark:border-td-surface">
                                <h2 className="text-sm font-bold sm:text-base">
                                    {lang === 'id'
                                        ? 'Ringkasan Pesanan'
                                        : 'Order Summary'}
                                </h2>
                                <span className="truncate rounded-full bg-[#EEF5FC] px-2.5 py-0.5 text-[10px] font-semibold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                    {model.category}
                                </span>
                            </div>

                            <div className="mt-3.5 flex items-center gap-3 sm:mt-4 sm:gap-3.5">
                                <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#EDF2F8] sm:h-20 sm:w-24 dark:border-td-surface dark:bg-td-surface">
                                    {model.previewImage ? (
                                        <img
                                            src={model.previewImage}
                                            alt=""
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-[10px] font-bold text-td-blue dark:text-td-blue-bright">
                                            {activeFormatLabel}
                                        </span>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <span className="inline-flex items-center rounded-md bg-[#EEF5FC] px-2 py-0.5 text-[10px] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                        {selectedFile
                                            ? `File Satuan · ${(selectedFile.ext || 'FILE').toUpperCase()}`
                                            : modelFiles.length > 1
                                              ? `Paket Lengkap (${modelFiles.length} Format)`
                                              : activeFormatLabel}
                                    </span>
                                    <p className="mt-1 truncate font-display text-sm font-bold sm:text-base">
                                        {model.title}
                                    </p>
                                    <p className="mt-0.5 truncate text-xs text-td-steel dark:text-td-text-soft">
                                        {activeSizeLabel}
                                        {model.textures
                                            ? ` · ${model.textures}`
                                            : ''}
                                    </p>
                                    {model.author && (
                                        <p className="mt-0.5 truncate text-[11px] text-td-steel dark:text-td-text-soft">
                                            {lang === 'id'
                                                ? 'Oleh'
                                                : 'By'}{' '}
                                            <span className="font-semibold text-td-canvas dark:text-td-ink">
                                                {model.author}
                                            </span>
                                        </p>
                                    )}
                                </div>
                            </div>

                            {selectedFile && (
                                <div className="mt-3.5 rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] px-3 py-2.5 dark:border-td-surface dark:bg-td-canvas/50">
                                    <p className="text-[10px] font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                        File yang Dibeli
                                    </p>
                                    <p className="mt-0.5 truncate font-mono text-xs font-semibold text-td-canvas dark:text-td-ink">
                                        {selectedFile.name}
                                    </p>
                                </div>
                            )}

                            {!selectedFile && modelFiles.length > 1 && (
                                <div className="mt-4 border-t border-[#EDF2F8] pt-3.5 dark:border-td-surface">
                                    <p className="mb-2 text-[11px] font-bold tracking-wide text-td-steel uppercase dark:text-td-text-soft">
                                        {lang === 'id'
                                            ? `Format dalam Paket (${modelFiles.length})`
                                            : `Included Formats (${modelFiles.length})`}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {modelFiles.map((f) => (
                                            <span
                                                key={f.id}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFD] px-2.5 py-1 text-[11px] dark:border-td-surface dark:bg-td-canvas/60"
                                            >
                                                <span className="font-bold text-td-blue uppercase dark:text-td-blue-bright">
                                                    {(
                                                        f.ext || 'FILE'
                                                    ).toUpperCase()}
                                                </span>
                                                <span className="text-td-steel dark:text-td-text-soft">
                                                    {f.size_label}
                                                </span>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {canDownload ? (
                                <dl className="mt-4 space-y-2 border-t border-[#EDF2F8] pt-4 text-xs sm:text-sm dark:border-td-surface">
                                    <div className="flex items-center justify-between">
                                        <dt className="text-td-steel dark:text-td-text">
                                            {lang === 'id'
                                                ? 'Status Akses'
                                                : 'Access Status'}
                                        </dt>
                                        <dd className="font-semibold text-[#166534] dark:text-[#86EFAC]">
                                            {lang === 'id'
                                                ? 'Aktif (Siap Unduh)'
                                                : 'Active'}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <dt className="text-td-steel dark:text-td-text">
                                            {lang === 'id'
                                                ? 'Lisensi'
                                                : 'License'}
                                        </dt>
                                        <dd className="font-medium">
                                            {model.metadata?.licenseType ||
                                                'Royalty-Free Commercial'}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-[#EDF2F8] pt-3 text-base font-bold dark:border-td-surface">
                                        <dt>
                                            {lang === 'id' ? 'Total' : 'Total'}
                                        </dt>
                                        <dd className="text-td-blue dark:text-td-blue-bright">
                                            {isFree
                                                ? 'Gratis'
                                                : order?.amount > 0
                                                  ? formatIdr(order.amount)
                                                  : activePriceLabel}
                                        </dd>
                                    </div>
                                </dl>
                            ) : (
                                <div className="mt-4 rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] p-3.5 dark:border-td-surface dark:bg-td-canvas/50">
                                    <dl className="space-y-2 text-xs sm:text-sm">
                                        <div className="flex items-center justify-between gap-2">
                                            <dt className="text-td-steel dark:text-td-text">
                                                {lang === 'id'
                                                    ? 'Harga Aset'
                                                    : 'Asset Price'}
                                            </dt>
                                            <dd className="font-semibold">
                                                {activePriceLabel}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            <dt className="text-td-steel dark:text-td-text">
                                                {lang === 'id'
                                                    ? 'Metode'
                                                    : 'Method'}
                                            </dt>
                                            <dd className="truncate font-medium text-td-canvas dark:text-td-ink">
                                                {selectedMethodSummary}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            <dt className="text-td-steel dark:text-td-text">
                                                {lang === 'id'
                                                    ? 'Biaya Layanan'
                                                    : 'Service Fee'}
                                            </dt>
                                            <dd className="font-semibold">
                                                {serviceFeeLabel}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-[#DCE4F0] pt-2.5 text-base font-bold dark:border-td-surface">
                                            <dt>Total Bayar</dt>
                                            <dd className="text-td-blue dark:text-td-blue-bright">
                                                {totalPriceLabel}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            )}

                            {!canDownload && !isWaitingQris && (
                                <div className="mt-4 hidden lg:block">
                                    <button
                                        type="button"
                                        disabled={paying}
                                        onClick={handlePay}
                                        className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-td-blue-bright px-5 text-sm font-semibold text-td-canvas shadow-xs transition-colors hover:bg-[#5BA3E0] disabled:opacity-60"
                                    >
                                        {paying && (
                                            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-td-canvas border-t-transparent" />
                                        )}
                                        <span>
                                            {paying
                                                ? lang === 'id'
                                                    ? 'Memproses...'
                                                    : 'Processing...'
                                                : lang === 'id'
                                                  ? `Bayar ${totalPriceLabel}`
                                                  : `Pay ${totalPriceLabel}`}
                                        </span>
                                    </button>
                                    <ul className="mt-4 space-y-2 border-t border-[#EDF2F8] pt-3.5 text-[11px] text-td-steel dark:border-td-surface dark:text-td-text-soft">
                                        <li className="flex items-center gap-2">
                                            <svg className="h-3.5 w-3.5 shrink-0 text-td-blue dark:text-td-blue-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                            <span>
                                                {lang === 'id'
                                                    ? 'File langsung terbuka otomatis setelah lunas'
                                                    : 'Files unlock automatically once paid'}
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <svg className="h-3.5 w-3.5 shrink-0 text-td-blue dark:text-td-blue-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                            <span>
                                                {model.metadata?.licenseType ||
                                                    'Royalty-Free Commercial'}
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <svg className="h-3.5 w-3.5 shrink-0 text-td-blue dark:text-td-blue-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                            <span>
                                                {lang === 'id'
                                                    ? 'Pembayaran terenkripsi & otomatis via ZannPay'
                                                    : 'Encrypted automated payment via ZannPay'}
                                            </span>
                                        </li>
                                    </ul>
                                </div>
                            )}
                        </div>
                    </aside>
                </div>
            </main>

            <Footer lang={lang} />

            {/* Mobile Sticky Bottom Pay Bar */}
            {!canDownload && (
                <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DCE4F0] bg-white/95 px-3.5 pt-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgba(24,28,36,0.16)] backdrop-blur-md sm:px-4 sm:pt-3 lg:hidden dark:border-td-surface dark:bg-td-recessed/95 dark:shadow-[0_-10px_28px_-12px_rgba(0,0,0,0.55)]">
                    <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-medium text-td-steel dark:text-td-text-soft">
                                {isWaitingQris
                                    ? `QRIS · ${formatCountdown(qrisSecondsLeft)}`
                                    : selectedMethodSummary}
                            </p>
                            <p className="truncate font-display text-base font-bold leading-tight text-td-canvas sm:text-lg dark:text-td-ink">
                                {isWaitingQris && pendingOrder?.amount > 0
                                    ? formatIdr(pendingOrder.amount)
                                    : totalPriceLabel}
                            </p>
                        </div>
                        <button
                            type="button"
                            disabled={paying || checkingStatus}
                            onClick={
                                isWaitingQris
                                    ? handleCheckZannPayStatus
                                    : handlePay
                            }
                            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-td-blue-bright px-4 text-xs font-semibold whitespace-nowrap text-td-canvas shadow-xs transition-colors hover:bg-[#5BA3E0] active:scale-[0.98] disabled:opacity-60 sm:px-6 sm:text-sm"
                        >
                            {(paying || checkingStatus) && (
                                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-td-canvas border-t-transparent" />
                            )}
                            <span>
                                {paying || checkingStatus
                                    ? lang === 'id'
                                        ? 'Memeriksa...'
                                        : 'Checking...'
                                    : isWaitingQris
                                      ? lang === 'id'
                                          ? 'Refresh Status'
                                          : 'Refresh Status'
                                      : lang === 'id'
                                        ? 'Bayar Sekarang'
                                        : 'Pay Now'}
                            </span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
