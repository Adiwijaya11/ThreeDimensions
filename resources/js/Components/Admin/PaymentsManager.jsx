import { router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import Pagination from '../Pagination';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const ORDERS_PER_PAGE = 10;

const ZANNPAY_API_CHANNELS = [
    { group: 'QRIS', code: 'QRIS', label: 'QRIS Realtime Dynamic' },
    { group: 'QRIS', code: 'QRIS_DANAMON', label: 'QRIS by Danamon' },
    { group: 'QRIS', code: 'QRIS_NOBU', label: 'QRIS by National Nobu' },
    { group: 'QRIS', code: 'QRIS_CUSTOM', label: 'QRIS Custom Name' },
    { group: 'QRIS', code: 'QRIS_SHOPEEPAY', label: 'QRIS ShopeePay' },
    { group: 'E-Wallet', code: 'GOPAY', label: 'GoPay' },
    { group: 'E-Wallet', code: 'OVO', label: 'OVO' },
    { group: 'E-Wallet', code: 'DANA', label: 'DANA' },
    { group: 'E-Wallet', code: 'SHOPEEPAY', label: 'ShopeePay' },
    { group: 'E-Wallet', code: 'LINKAJA', label: 'LinkAja' },
    { group: 'E-Wallet', code: 'KASPRO', label: 'KasPro' },
    { group: 'Virtual Account', code: '014', label: 'VA BCA (014)' },
    { group: 'Virtual Account', code: '002', label: 'VA BRI (002)' },
    { group: 'Virtual Account', code: '009', label: 'VA BNI (009)' },
    { group: 'Virtual Account', code: '008', label: 'VA Mandiri (008)' },
    { group: 'Virtual Account', code: '451', label: 'VA BSI (451)' },
    { group: 'Virtual Account', code: '013', label: 'VA Permata (013)' },
    { group: 'Virtual Account', code: '022', label: 'VA CIMB Niaga (022)' },
    { group: 'Virtual Account', code: '011', label: 'VA Danamon (011)' },
    { group: 'Gerai Retail', code: 'ALFAMART', label: 'Alfamart' },
    { group: 'Gerai Retail', code: 'INDOMARET', label: 'Indomaret' },
];

const DEFAULT_FEE_MAP = {
    qris_realtime: { pct: 0.006, flat: 0, minFee: 100, maxFee: 7500 },
    qris_danamon: { pct: 0.009, flat: 0, minFee: 100, maxFee: 7500 },
    qris_nobu: { pct: 0.003, flat: 0, minFee: 100, maxFee: 7500 },
    qris_custom: { pct: 0.007, flat: 100, minFee: 100, maxFee: 7500 },
    qris_shopeepay: { pct: 0.004, flat: 0, minFee: 100, maxFee: 7500 },
    gopay: { pct: 0.02, flat: 0, minFee: 100, maxFee: 10000 },
    ovo: { pct: 0.02, flat: 0, minFee: 100, maxFee: 10000 },
    dana: { pct: 0.02, flat: 0, minFee: 100, maxFee: 10000 },
    shopeepay: { pct: 0.02, flat: 0, minFee: 100, maxFee: 10000 },
    linkaja: { pct: 0.02, flat: 0, minFee: 100, maxFee: 10000 },
    kaspro: { pct: 0.02, flat: 0, minFee: 100, maxFee: 10000 },
    bca: { pct: 0, flat: 4500, minFee: 4500, maxFee: 4500 },
    bri: { pct: 0, flat: 3500, minFee: 3500, maxFee: 3500 },
    bni: { pct: 0, flat: 3500, minFee: 3500, maxFee: 3500 },
    mandiri: { pct: 0, flat: 3500, minFee: 3500, maxFee: 3500 },
    bsi: { pct: 0, flat: 3500, minFee: 3500, maxFee: 3500 },
    permata: { pct: 0, flat: 3500, minFee: 3500, maxFee: 3500 },
    cimb: { pct: 0, flat: 3500, minFee: 3500, maxFee: 3500 },
    danamon: { pct: 0, flat: 3500, minFee: 3500, maxFee: 3500 },
    alfamart: { pct: 0, flat: 3000, minFee: 3000, maxFee: 3000 },
    indomaret: { pct: 0, flat: 3000, minFee: 3000, maxFee: 3000 },
};

const FALLBACK_BANKS = [
    { code: '014', name: 'Bank BCA', type_bank: 'bank' },
    { code: '002', name: 'Bank BRI', type_bank: 'bank' },
    { code: '009', name: 'Bank BNI', type_bank: 'bank' },
    { code: '008', name: 'Bank Mandiri', type_bank: 'bank' },
    { code: '451', name: 'Bank Syariah Indonesia (BSI)', type_bank: 'bank' },
    { code: '022', name: 'Bank CIMB Niaga', type_bank: 'bank' },
    { code: '013', name: 'Bank Permata', type_bank: 'bank' },
    { code: '011', name: 'Bank Danamon', type_bank: 'bank' },
];

const FALLBACK_EWALLETS = [
    { code: 'DANA', name: 'DANA', type_bank: 'emoney' },
    { code: 'OVO', name: 'OVO', type_bank: 'emoney' },
    { code: 'GOPAY', name: 'GoPay', type_bank: 'emoney' },
    { code: 'SHOPEEPAY', name: 'ShopeePay', type_bank: 'emoney' },
    { code: 'LINKAJA', name: 'LinkAja', type_bank: 'emoney' },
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

function formatIdr(val) {
    return `Rp ${Math.round(Number(val || 0)).toLocaleString('id-ID')}`;
}

function formatEta(group, feePercent, feeFlat) {
    const prefix = group === 'ewallet' ? 'Instan' : '1–2 mnt';
    const parts = [];
    if (feePercent > 0) {
        parts.push(`${(feePercent * 100).toFixed(2).replace(/\.?0+$/, '')}%`);
    }
    if (feeFlat > 0) {
        parts.push(`Rp${feeFlat.toLocaleString('id-ID')}`);
    }
    return parts.length > 0 ? `${prefix} · ${parts.join(' + ')}` : `${prefix} · Gratis`;
}

function calcChannelFee(ch, amount) {
    const base = Math.max(0, amount);
    const pct = Math.max(0, Math.min(0.05, Number(ch.fee_percent) || 0));
    const flat = Math.max(0, Math.min(25000, Math.round(Number(ch.fee_flat) || 0)));
    let fee = Math.ceil(base * pct) + flat;
    const minFee = Math.max(0, Math.min(10000, Math.round(Number(ch.fee_min) || 0)));
    const maxFee = Math.max(0, Math.min(50000, Math.round(Number(ch.fee_max) || 0)));
    if (minFee > 0 && fee < minFee) fee = minFee;
    if (maxFee > 0 && maxFee >= minFee && fee > maxFee) fee = maxFee;
    return fee;
}

function evaluateChannelSafety(ch) {
    const def = DEFAULT_FEE_MAP[ch.id];
    const pct = Number(ch.fee_percent) || 0;
    const flat = Math.round(Number(ch.fee_flat) || 0);
    const minFee = Math.round(Number(ch.fee_min) || 0);
    const maxFee = Math.round(Number(ch.fee_max) || 0);

    if (ch.group === 'ewallet') {
        const fee100k = calcChannelFee(ch, 100000);
        const base100k = def ? Math.ceil(100000 * def.pct) + def.flat : 300;
        const maxAllowedPct = ch.id.startsWith('qris') ? 0.015 : 0.03;
        if (pct > maxAllowedPct || flat > 1000 || fee100k > 3500) {
            return { status: 'too_high', reason: 'Di atas tarif wajar channel.' };
        }
        if (fee100k < base100k || (maxFee > 0 && maxFee < base100k)) {
            return {
                status: 'too_low',
                reason: `Di bawah modal dasar ZannPay (${formatIdr(base100k)} di Rp 100rb).`,
            };
        }
        if (minFee > 1000) {
            return { status: 'too_high', reason: 'Fee minimum terlalu tinggi untuk transaksi kecil.' };
        }
        return { status: 'safe', reason: 'Rentang aman untuk transaksi kecil & besar.' };
    }

    const baseFlat = def ? def.flat : 3500;
    const fee100k = calcChannelFee(ch, 100000);
    if (pct > 0.005 || flat > 6000 || fee100k > 6500) {
        return { status: 'too_high', reason: 'Biaya terlalu mahal (maks Rp 6.000 disarankan).' };
    }
    if (fee100k < baseFlat - 500 || (maxFee > 0 && maxFee < baseFlat)) {
        return { status: 'too_low', reason: `Di bawah tarif resmi (${formatIdr(baseFlat)}).` };
    }
    return { status: 'safe', reason: 'Tarif aman & kompetitif.' };
}

function clampChannelToSafe(ch) {
    const def = DEFAULT_FEE_MAP[ch.id];
    if (ch.group === 'ewallet') {
        const pct = def ? def.pct : 0.007;
        const flat = def ? def.flat : 0;
        const minFee = def ? def.minFee : 100;
        const maxFee = def ? def.maxFee : 7500;
        return {
            ...ch,
            fee_percent: pct,
            fee_flat: flat,
            fee_min: minFee,
            fee_max: maxFee,
            eta: formatEta('ewallet', pct, flat),
        };
    }
    const flat = def ? def.flat : 3500;
    return {
        ...ch,
        fee_percent: 0,
        fee_flat: flat,
        fee_min: flat,
        fee_max: flat,
        eta: formatEta('va', 0, flat),
    };
}

function getBankVisual(opt) {
    const hay = `${opt.code} ${opt.name}`.toUpperCase();
    if (hay.includes('BCA')) return { bg: 'bg-[#0060AF]', text: 'text-white', short: 'BCA' };
    if (hay.includes('MANDIRI')) return { bg: 'bg-[#003D79]', text: 'text-[#F6C400]', short: 'MDR' };
    if (hay.includes('BRI')) return { bg: 'bg-[#00529C]', text: 'text-white', short: 'BRI' };
    if (hay.includes('BNI')) return { bg: 'bg-[#F15A22]', text: 'text-white', short: 'BNI' };
    if (hay.includes('BSI') || hay.includes('SYARIAH')) return { bg: 'bg-[#00A39D]', text: 'text-white', short: 'BSI' };
    if (hay.includes('CIMB')) return { bg: 'bg-[#780000]', text: 'text-white', short: 'CMB' };
    if (hay.includes('DANAMON')) return { bg: 'bg-[#F7941D]', text: 'text-[#111113]', short: 'DNM' };
    if (hay.includes('PERMATA')) return { bg: 'bg-[#008B46]', text: 'text-white', short: 'PRM' };
    if (hay.includes('DANA')) return { bg: 'bg-[#118EEA]', text: 'text-white', short: 'DANA' };
    if (hay.includes('OVO')) return { bg: 'bg-[#4C3494]', text: 'text-white', short: 'OVO' };
    if (hay.includes('GOPAY')) return { bg: 'bg-[#00AED6]', text: 'text-white', short: 'GPY' };
    if (hay.includes('SHOPEE') || hay.includes('SPAY')) return { bg: 'bg-[#EE4D2D]', text: 'text-white', short: 'SPY' };
    if (hay.includes('LINKAJA')) return { bg: 'bg-[#E11D48]', text: 'text-white', short: 'LKA' };
    const letters = String(opt.name || '')
        .replace(/^BANK\s+/i, '')
        .replace(/[^A-Za-z0-9]/g, '')
        .slice(0, 3)
        .toUpperCase();
    return { bg: 'bg-td-canvas', text: 'text-white', short: letters || 'BNK' };
}

function getBankRule(typeBank, code, name) {
    if (typeBank === 'emoney') {
        return { min: 10, max: 13, label: 'No. HP E-Wallet (08..., 10–13 digit)' };
    }
    const upper = `${code} ${name}`.toUpperCase();
    if (code === '014' || upper.includes('BCA')) return { min: 10, max: 10, label: 'BCA wajib tepat 10 digit' };
    if (code === '002' || upper.includes('BRI')) return { min: 15, max: 15, label: 'BRI wajib tepat 15 digit' };
    if (code === '009' || upper.includes('BNI')) return { min: 10, max: 10, label: 'BNI wajib tepat 10 digit' };
    if (code === '008' || upper.includes('MANDIRI')) return { min: 13, max: 13, label: 'Mandiri wajib tepat 13 digit' };
    if (code === '451' || upper.includes('BSI')) return { min: 10, max: 10, label: 'BSI wajib tepat 10 digit' };
    if (code === '022' || upper.includes('CIMB')) return { min: 10, max: 13, label: 'CIMB Niaga 10–13 digit' };
    if (code === '013' || upper.includes('PERMATA')) return { min: 10, max: 10, label: 'Permata wajib tepat 10 digit' };
    if (code === '011' || upper.includes('DANAMON')) return { min: 10, max: 10, label: 'Danamon wajib tepat 10 digit' };
    return { min: 8, max: 16, label: 'Rekening bank valid 8–16 digit' };
}

function BankDropdown({ options, value, onChange, placeholder }) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const wrapperRef = useRef(null);

    const selected = useMemo(
        () => options.find((o) => o.code === value) ?? options[0],
        [options, value],
    );
    const selectedVisual = selected ? getBankVisual(selected) : null;

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return options;
        return options.filter(
            (o) =>
                o.name.toLowerCase().includes(q) ||
                o.code.toLowerCase().includes(q),
        );
    }, [options, query]);

    useEffect(() => {
        if (!open) return;
        const onOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setOpen(false);
                setQuery('');
            }
        };
        document.addEventListener('mousedown', onOutside);
        return () => document.removeEventListener('mousedown', onOutside);
    }, [open]);

    return (
        <div ref={wrapperRef} className="relative">
            <button
                type="button"
                onClick={() => {
                    setOpen((prev) => !prev);
                    setQuery('');
                }}
                className={`flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-white px-3 text-left transition-colors dark:bg-td-canvas ${
                    open
                        ? 'border-td-blue-bright ring-2 ring-td-blue-bright/20'
                        : 'border-[#C5D3E6] hover:border-td-blue dark:border-td-steel'
                }`}
            >
                <div className="flex min-w-0 items-center gap-2.5">
                    {selected && selectedVisual && (
                        <span
                            className={`inline-flex h-6 min-w-[38px] shrink-0 items-center justify-center rounded-md px-1.5 font-mono text-[10px] font-bold uppercase ${selectedVisual.bg} ${selectedVisual.text}`}
                        >
                            {selectedVisual.short}
                        </span>
                    )}
                    <span className="truncate text-xs font-semibold text-td-canvas dark:text-td-ink">
                        {selected ? selected.name : placeholder}
                    </span>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-td-steel dark:text-td-text-soft">
                    {selected?.code} ▾
                </span>
            </button>

            {open && (
                <div className="absolute right-0 left-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-[#DCE4F0] bg-white shadow-lg dark:border-td-surface dark:bg-td-recessed">
                    <div className="border-b border-[#EDF2F8] p-2 dark:border-td-surface">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={placeholder}
                            className="h-8 w-full rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] px-2.5 text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                        />
                    </div>
                    <div className="max-h-56 overflow-y-auto p-1.5">
                        {filtered.length === 0 ? (
                            <p className="py-4 text-center text-xs text-td-steel">
                                Tidak ditemukan.
                            </p>
                        ) : (
                            filtered.map((opt) => {
                                const v = getBankVisual(opt);
                                const isActive = opt.code === value;
                                return (
                                    <button
                                        key={`${opt.type_bank}-${opt.code}`}
                                        type="button"
                                        onClick={() => {
                                            onChange(opt.code);
                                            setOpen(false);
                                            setQuery('');
                                        }}
                                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                                            isActive
                                                ? 'bg-[#EEF5FC] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright'
                                                : 'hover:bg-[#F8FAFD] dark:hover:bg-td-canvas/60'
                                        }`}
                                    >
                                        <span className="flex min-w-0 items-center gap-2">
                                            <span
                                                className={`inline-flex h-5 min-w-[36px] shrink-0 items-center justify-center rounded px-1 font-mono text-[9px] font-bold uppercase ${v.bg} ${v.text}`}
                                            >
                                                {v.short}
                                            </span>
                                            <span className="truncate">
                                                {opt.name}
                                            </span>
                                        </span>
                                        <span className="font-mono text-[10px] text-td-steel">
                                            {opt.code}
                                        </span>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function StatusBadge({ status }) {
    const normalized = String(status || '').toLowerCase();
    const label =
        normalized === 'paid'
            ? 'Lunas'
            : normalized === 'pending'
              ? 'Pending'
              : normalized === 'expired'
                ? 'Kedaluwarsa'
                : 'Dibatalkan';
    const dotClass =
        normalized === 'paid'
            ? 'bg-emerald-500'
            : normalized === 'pending'
              ? 'bg-amber-500'
              : 'bg-td-steel/60';
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-[#F8FAFD] px-2.5 py-0.5 text-[11px] font-semibold text-td-canvas dark:border-td-surface dark:bg-td-canvas/70 dark:text-td-ink">
            <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
            {label}
        </span>
    );
}

export default function PaymentsManager({
    view = 'channels',
    orders: initialOrders = [],
    paymentStats = {},
    zannpayConfig = {},
    initialChannels = [],
    initialAccounts = [],
    initialWithdrawals = [],
    searchQuery = '',
    lang = 'id',
}) {
    const subTab = view;

    // === TAB 1: CHANNELS & FEES (vizziostore PaymentsManagerPanel) ===
    const [channels, setChannels] = useState(() =>
        initialChannels.map((c) => ({
            ...c,
            fee_min: Number(c.fee_min) || 0,
            fee_max: Number(c.fee_max) || 0,
        })),
    );
    const [savingChannels, setSavingChannels] = useState(false);
    const [channelFeedback, setChannelFeedback] = useState(null);
    const [copiedWebhook, setCopiedWebhook] = useState(false);

    useEffect(() => {
        if (initialChannels.length > 0) {
            setChannels(
                initialChannels.map((c) => ({
                    ...c,
                    fee_min: Number(c.fee_min) || 0,
                    fee_max: Number(c.fee_max) || 0,
                })),
            );
        }
    }, [initialChannels]);

    const safetyMap = useMemo(() => {
        const map = {};
        for (const ch of channels) {
            map[ch.id] = evaluateChannelSafety(ch);
        }
        return map;
    }, [channels]);

    const channelStats = useMemo(() => {
        const enabled = channels.filter((c) => c.enabled).length;
        let safe = 0;
        let tooLow = 0;
        let tooHigh = 0;
        for (const ch of channels) {
            const st = safetyMap[ch.id]?.status;
            if (st === 'too_low') tooLow += 1;
            else if (st === 'too_high') tooHigh += 1;
            else safe += 1;
        }
        return { total: channels.length, enabled, hidden: channels.length - enabled, safe, tooLow, tooHigh };
    }, [channels, safetyMap]);

    const updateChannel = (id, key, value) => {
        setChannels((prev) =>
            prev.map((c) => {
                if (c.id !== id) return c;
                const next = { ...c, [key]: value };
                if (key === 'fee_percent' || key === 'fee_flat') {
                    next.eta = formatEta(
                        next.group,
                        Number(next.fee_percent) || 0,
                        Math.round(Number(next.fee_flat) || 0),
                    );
                }
                return next;
            }),
        );
        setChannelFeedback(null);
    };

    const applyAutoPreset = (mode) => {
        setChannels((prev) =>
            prev.map((c) => {
                const def = DEFAULT_FEE_MAP[c.id];
                if (mode === 'safe') return clampChannelToSafe(c);
                if (mode === 'hemat') {
                    if (c.group === 'ewallet') {
                        const pct = def ? def.pct : 0.004;
                        return { ...c, fee_percent: pct, fee_flat: 0, fee_min: 0, fee_max: 5000, eta: formatEta('ewallet', pct, 0) };
                    }
                    const flat = Math.max(2500, (def?.flat ?? 3500) - 500);
                    return { ...c, fee_percent: 0, fee_flat: flat, fee_min: flat, fee_max: flat, eta: formatEta('va', 0, flat) };
                }
                if (c.group === 'ewallet') {
                    const pct = Math.max(0.01, def?.pct ?? 0.01);
                    return { ...c, fee_percent: pct, fee_flat: 100, fee_min: 150, fee_max: 10000, eta: formatEta('ewallet', pct, 100) };
                }
                const flat = Math.min(5000, (def?.flat ?? 3500) + 500);
                return { ...c, fee_percent: 0, fee_flat: flat, fee_min: flat, fee_max: flat, eta: formatEta('va', 0, flat) };
            }),
        );
        const label =
            mode === 'safe'
                ? 'Otomatis Aman'
                : mode === 'hemat'
                  ? 'Otomatis Hemat'
                  : 'Otomatis Anti-Rugi';
        setChannelFeedback({
            type: 'success',
            text: `Template ${label} diterapkan. Klik Simpan Pengaturan untuk menyimpan ke database.`,
        });
    };

    const autoFixRisky = () => {
        setChannels((prev) =>
            prev.map((c) =>
                evaluateChannelSafety(c).status === 'safe' ? c : clampChannelToSafe(c),
            ),
        );
        setChannelFeedback({
            type: 'success',
            text: 'Semua channel berisiko sudah disesuaikan ke rentang aman. Klik Simpan Pengaturan.',
        });
    };

    const handleSaveChannels = async () => {
        setSavingChannels(true);
        setChannelFeedback(null);
        try {
            const res = await fetch('/superadmin/payments/channels', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({ channels }),
            });
            const json = await res.json();
            if (!res.ok || !json.ok) {
                setChannelFeedback({
                    type: 'error',
                    text: json.message || 'Gagal menyimpan pengaturan channel.',
                });
                return;
            }
            if (Array.isArray(json.channels)) {
                setChannels(json.channels);
            }
            setChannelFeedback({
                type: 'success',
                text: json.message || 'Pengaturan channel berhasil disimpan.',
            });
        } catch {
            setChannelFeedback({
                type: 'error',
                text: 'Kesalahan jaringan saat menyimpan pengaturan.',
            });
        } finally {
            setSavingChannels(false);
        }
    };

    // === TAB 2: SALDO & TARIK DANA (vizziostore ZannPayWithdrawPanel) ===
    const [profilePin, setProfilePin] = useState('');
    const [loadingProfile, setLoadingProfile] = useState(false);
    const [profileInfo, setProfileInfo] = useState(null);
    const [profileError, setProfileError] = useState('');

    const [banks, setBanks] = useState(FALLBACK_BANKS);
    const [ewallets, setEwallets] = useState(FALLBACK_EWALLETS);
    const [loadingBanks, setLoadingBanks] = useState(false);
    const [wdType, setWdType] = useState('bank');
    const [wdBankCode, setWdBankCode] = useState('014');
    const [wdTujuan, setWdTujuan] = useState('');
    const [wdAccountName, setWdAccountName] = useState('');
    const [wdAmount, setWdAmount] = useState('50000');
    const [wdPin, setWdPin] = useState('');
    const [wdBusy, setWdBusy] = useState(false);
    const [wdFeedback, setWdFeedback] = useState(null);
    const [savedAccounts, setSavedAccounts] = useState(initialAccounts);
    const [withdrawals, setWithdrawals] = useState(initialWithdrawals);

    useEffect(() => {
        if (subTab !== 'withdraw') return;
        let cancelled = false;
        setLoadingBanks(true);
        fetch('/superadmin/payments/zannpay/banks', { headers: { Accept: 'application/json' } })
            .then((r) => r.json())
            .then((json) => {
                if (cancelled || !json?.ok) return;
                if (Array.isArray(json.banks) && json.banks.length > 0) setBanks(json.banks);
                if (Array.isArray(json.ewallets) && json.ewallets.length > 0) setEwallets(json.ewallets);
            })
            .catch(() => {})
            .finally(() => {
                if (!cancelled) setLoadingBanks(false);
            });
        return () => {
            cancelled = true;
        };
    }, [subTab]);

    const activeWithdrawOptions = wdType === 'emoney' ? ewallets : banks;
    const selectedWdOption =
        activeWithdrawOptions.find((o) => o.code === wdBankCode) ??
        activeWithdrawOptions[0];
    const bankRule = getBankRule(
        wdType,
        selectedWdOption?.code || wdBankCode,
        selectedWdOption?.name || '',
    );

    const handleCheckProfile = async (e) => {
        e?.preventDefault();
        setProfileError('');
        setLoadingProfile(true);
        try {
            const res = await fetch('/superadmin/payments/zannpay/profile', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({ pin: profilePin.trim() }),
            });
            const json = await res.json();
            if (!res.ok || !json.ok) {
                setProfileError(json.message || 'Gagal memuat saldo ZannPay.');
                return;
            }
            setProfileInfo({
                balance: json.balance,
                name: json.name,
                message: json.message,
            });
            if (!wdPin) {
                setWdPin(profilePin.trim());
            }
        } catch {
            setProfileError('Gagal menghubungi server.');
        } finally {
            setLoadingProfile(false);
        }
    };

    const handleSaveAccount = async () => {
        const cleanTujuan = wdTujuan.replace(/\D/g, '');
        if (!cleanTujuan || !wdAccountName.trim()) {
            setWdFeedback({
                type: 'error',
                text: 'Isi nomor rekening/HP dan nama pemilik rekening untuk menyimpan.',
            });
            return;
        }
        try {
            const res = await fetch('/superadmin/payments/zannpay/accounts', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({
                    type_bank: wdType,
                    bank_code: selectedWdOption?.code || wdBankCode,
                    bank_name: selectedWdOption?.name || wdBankCode,
                    tujuan: cleanTujuan,
                    account_name: wdAccountName.trim(),
                }),
            });
            const json = await res.json();
            if (json.ok && Array.isArray(json.accounts)) {
                setSavedAccounts(json.accounts);
                setWdFeedback({ type: 'success', text: json.message || 'Rekening disimpan.' });
            } else {
                setWdFeedback({ type: 'error', text: json.message || 'Gagal menyimpan rekening.' });
            }
        } catch {
            setWdFeedback({ type: 'error', text: 'Gagal menyimpan rekening.' });
        }
    };

    const handleDeleteAccount = async (id) => {
        try {
            const res = await fetch(`/superadmin/payments/zannpay/accounts/${id}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
            });
            const json = await res.json();
            if (json.ok && Array.isArray(json.accounts)) {
                setSavedAccounts(json.accounts);
            }
        } catch {
            // ignore
        }
    };

    const handleWithdrawSubmit = async (e) => {
        e.preventDefault();
        setWdFeedback(null);
        const cleanTujuan = wdTujuan.replace(/\D/g, '');
        if (cleanTujuan.length < bankRule.min || cleanTujuan.length > bankRule.max) {
            setWdFeedback({ type: 'error', text: `Nomor tujuan tidak valid: ${bankRule.label}.` });
            return;
        }
        setWdBusy(true);
        try {
            const res = await fetch('/superadmin/payments/zannpay/withdraw', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({
                    pin: wdPin.trim(),
                    amount: Number(String(wdAmount).replace(/\D/g, '')) || 0,
                    type_bank: wdType,
                    bank_code: selectedWdOption?.code || wdBankCode,
                    bank_name: selectedWdOption?.name || wdBankCode,
                    tujuan: cleanTujuan,
                    account_name: wdAccountName.trim(),
                }),
            });
            const json = await res.json();
            if (!res.ok || !json.ok) {
                setWdFeedback({ type: 'error', text: json.message || 'Penarikan gagal.' });
                return;
            }
            if (Array.isArray(json.history)) {
                setWithdrawals(json.history);
            }
            setWdFeedback({
                type: 'success',
                text: `${json.message || 'Penarikan diproses.'}${json.ref_id ? ` (Ref: ${json.ref_id})` : ''}`,
            });
        } catch {
            setWdFeedback({ type: 'error', text: 'Gagal menghubungi server saat menarik dana.' });
        } finally {
            setWdBusy(false);
        }
    };

    // === TAB 3: TRANSACTIONS & API TESTER ===
    const [orders, setOrders] = useState(initialOrders);
    const [statusFilter, setStatusFilter] = useState('all');
    const [localSearch, setLocalSearch] = useState('');
    const [page, setPage] = useState(1);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [creatingTx, setCreatingTx] = useState(false);
    const [busyOrderId, setBusyOrderId] = useState(null);
    const [deletingOrder, setDeletingOrder] = useState(null);
    const [newTxChannel, setNewTxChannel] = useState('QRIS');
    const [newTxAmount, setNewTxAmount] = useState('10000');
    const [newTxNote, setNewTxNote] = useState('');
    const [newTxId, setNewTxId] = useState('');
    const [saveOrder, setSaveOrder] = useState(true);
    const [apiResult, setApiResult] = useState(null);

    useEffect(() => {
        setOrders(initialOrders);
    }, [initialOrders]);

    useEffect(() => {
        setPage(1);
    }, [statusFilter, localSearch, searchQuery]);

    const liveOrderStats = useMemo(() => {
        const paidOrders = orders.filter((o) => o.status === 'paid');
        const pendingOrders = orders.filter((o) => o.status === 'pending');
        const cancelledOrders = orders.filter((o) =>
            ['cancelled', 'expired', 'failed'].includes(o.status),
        );
        return {
            totalRevenue: paidOrders.reduce((s, o) => s + Number(o.amount || 0), 0),
            paidCount: paidOrders.length,
            pendingCount: pendingOrders.length,
            cancelledCount: cancelledOrders.length,
            totalCount: orders.length,
        };
    }, [orders]);

    const filteredOrders = useMemo(() => {
        const q = (localSearch || searchQuery).trim().toLowerCase();
        return orders.filter((o) => {
            if (statusFilter === 'cancelled') {
                if (!['cancelled', 'expired', 'failed'].includes(o.status)) return false;
            } else if (statusFilter !== 'all' && o.status !== statusFilter) {
                return false;
            }
            if (!q) return true;
            return (
                String(o.order_code || '').toLowerCase().includes(q) ||
                String(o.model_title || '').toLowerCase().includes(q) ||
                String(o.payment_method || '').toLowerCase().includes(q) ||
                String(o.user?.name || '').toLowerCase().includes(q) ||
                String(o.user?.email || '').toLowerCase().includes(q)
            );
        });
    }, [orders, statusFilter, localSearch, searchQuery]);

    const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ORDERS_PER_PAGE));
    const safePage = Math.min(page, totalPages);
    const paginatedOrders = filteredOrders.slice(
        (safePage - 1) * ORDERS_PER_PAGE,
        safePage * ORDERS_PER_PAGE,
    );

    const handleCopyWebhook = () => {
        const url = zannpayConfig.webhookUrl || '/api/webhooks/zannpay';
        navigator.clipboard?.writeText(url).catch(() => {});
        setCopiedWebhook(true);
        setTimeout(() => setCopiedWebhook(false), 1800);
    };

    const handleCreateTransaction = async (e) => {
        e.preventDefault();
        setCreatingTx(true);
        try {
            const res = await fetch('/superadmin/payments/zannpay/create', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({
                    payment_channel: newTxChannel,
                    amount: Number(String(newTxAmount).replace(/\D/g, '')) || 0,
                    note: newTxNote.trim() || null,
                    trx_id: newTxId.trim() || null,
                    save_order: saveOrder,
                }),
            });
            const json = await res.json();
            setApiResult({
                title: `ZannPay API · Buat Transaksi (${json.trx_id || newTxChannel})`,
                ok: Boolean(json.ok),
                statusCode: json.status_code ?? res.status,
                message: json.message || 'Selesai',
                data: json.data ?? {},
            });
            if (saveOrder && res.ok) {
                router.reload({ only: ['orders', 'paymentStats'] });
                setNewTxNote('');
                setNewTxId('');
            }
        } catch {
            setApiResult({
                title: 'ZannPay API · Buat Transaksi',
                ok: false,
                statusCode: 0,
                message: 'Gagal menghubungi server.',
                data: {},
            });
        } finally {
            setCreatingTx(false);
        }
    };

    const handleSyncOrder = async (order) => {
        setBusyOrderId(order.id);
        try {
            const res = await fetch(`/superadmin/payments/${order.id}/sync`, {
                method: 'POST',
                headers: { Accept: 'application/json', 'X-XSRF-TOKEN': getCsrfToken() },
            });
            const json = await res.json();
            if (json.order) {
                setOrders((prev) => prev.map((o) => (o.id === order.id ? json.order : o)));
            }
            setApiResult({
                title: `ZannPay API · Cek Status (${order.order_code})`,
                ok: Boolean(json.ok),
                statusCode: json.status_code ?? res.status,
                message: json.message || 'Status diperiksa.',
                data: json.data ?? {},
            });
        } finally {
            setBusyOrderId(null);
        }
    };

    const handleCancelOrder = async (order) => {
        setBusyOrderId(order.id);
        try {
            const res = await fetch(`/superadmin/payments/${order.id}/cancel`, {
                method: 'POST',
                headers: { Accept: 'application/json', 'X-XSRF-TOKEN': getCsrfToken() },
            });
            const json = await res.json();
            if (json.order) {
                setOrders((prev) => prev.map((o) => (o.id === order.id ? json.order : o)));
            }
            setApiResult({
                title: `ZannPay API · Batalkan (${order.order_code})`,
                ok: Boolean(json.ok),
                statusCode: json.status_code ?? res.status,
                message: json.message || 'Transaksi dibatalkan.',
                data: json.data ?? {},
            });
        } finally {
            setBusyOrderId(null);
        }
    };

    const handleMarkPaid = (order) => {
        router.post(`/superadmin/payments/${order.id}/mark-paid`, {}, { preserveScroll: true });
    };

    const handleConfirmDelete = () => {
        if (!deletingOrder) return;
        router.delete(`/superadmin/payments/${deletingOrder.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeletingOrder(null),
        });
    };

    const ewalletChannels = channels.filter((c) => c.group === 'ewallet');
    const vaChannels = channels.filter((c) => c.group !== 'ewallet');

    return (
        <div className="space-y-5">
            {/* Top Gateway Banner */}
            <section className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-2xs dark:border-td-surface dark:bg-td-recessed">
                <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                    <div className="flex items-center gap-3.5">
                        <span className="flex h-11 w-24 shrink-0 items-center justify-center rounded-xl border border-[#DCE4F0] bg-white px-2.5">
                            <img
                                src="/images/payments/zannpay.webp"
                                alt="ZannPay"
                                className="h-6 w-auto object-contain"
                            />
                        </span>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-sm font-bold sm:text-base">
                                    {subTab === 'withdraw'
                                        ? 'Saldo & Tarik Dana ZannPay'
                                        : subTab === 'orders'
                                          ? 'Riwayat Transaksi & ZannPay API'
                                          : 'Kelola Channel & Tarif Pembayaran'}
                                </h2>
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                        zannpayConfig.configured
                                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                    }`}
                                >
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full ${
                                            zannpayConfig.configured
                                                ? 'bg-emerald-500'
                                                : 'bg-rose-500'
                                        }`}
                                    />
                                    {zannpayConfig.configured
                                        ? `Terhubung (${zannpayConfig.merchant})`
                                        : 'Belum Dikonfigurasi'}
                                </span>
                            </div>
                            <p className="mt-0.5 text-xs text-td-steel dark:text-td-text-soft">
                                {subTab === 'withdraw'
                                    ? 'Cek saldo merchant live dengan PIN dan tarik dana otomatis ke rekening bank atau e-wallet.'
                                    : subTab === 'orders'
                                      ? 'Pantau seluruh pesanan, sinkronkan status real-time ke ZannPay, batalkan, atau uji API transaksi.'
                                      : 'Aktifkan metode pembayaran dan atur tarif fee otomatis agar transaksi aman dan menguntungkan.'}
                            </p>
                        </div>
                    </div>

                    {subTab === 'channels' && (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleCopyWebhook}
                                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#C5D3E6] bg-[#F8FAFD] px-3 text-xs font-semibold text-td-blue hover:border-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-blue-bright"
                            >
                                <span>
                                    {copiedWebhook
                                        ? 'Webhook Tersalin'
                                        : 'Salin Webhook URL'}
                                </span>
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* ==================== TAB 1: CHANNELS & FEES ==================== */}
            {subTab === 'channels' && (
                <div className="space-y-5">
                    {/* Summary + Presets */}
                    <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div className="rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] p-3.5 dark:border-td-surface dark:bg-td-canvas/50">
                                <p className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                    Channel Aktif
                                </p>
                                <p className="mt-1 font-display text-xl font-bold text-td-blue dark:text-td-blue-bright">
                                    {channelStats.enabled} / {channelStats.total}
                                </p>
                            </div>
                            <div className="rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] p-3.5 dark:border-td-surface dark:bg-td-canvas/50">
                                <p className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                    Disembunyikan
                                </p>
                                <p className="mt-1 font-display text-xl font-bold">
                                    {channelStats.hidden}
                                </p>
                            </div>
                            <div className="rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] p-3.5 dark:border-td-surface dark:bg-td-canvas/50">
                                <p className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                    Tarif Aman
                                </p>
                                <p className="mt-1 font-display text-xl font-bold text-emerald-600 dark:text-emerald-400">
                                    {channelStats.safe}
                                </p>
                            </div>
                            <div className="rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] p-3.5 dark:border-td-surface dark:bg-td-canvas/50">
                                <p className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                    Perlu Cek
                                </p>
                                <p className="mt-1 font-display text-xl font-bold text-amber-600 dark:text-amber-400">
                                    {channelStats.tooLow + channelStats.tooHigh}
                                </p>
                            </div>
                        </div>

                        {/* Preset Toolbar */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => applyAutoPreset('safe')}
                                    className="cursor-pointer rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                                >
                                    Otomatis Aman
                                </button>
                                <button
                                    type="button"
                                    onClick={() => applyAutoPreset('hemat')}
                                    className="cursor-pointer rounded-xl border border-[#C5D3E6] bg-[#F8FAFD] px-3 py-1.5 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-ink"
                                >
                                    Otomatis Hemat
                                </button>
                                <button
                                    type="button"
                                    onClick={() => applyAutoPreset('buffer')}
                                    className="cursor-pointer rounded-xl border border-[#C5D3E6] bg-[#F8FAFD] px-3 py-1.5 text-xs font-semibold text-td-canvas hover:border-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-ink"
                                >
                                    Otomatis Anti-Rugi
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setChannels((prev) =>
                                            prev.map((c) => ({ ...c, enabled: true })),
                                        )
                                    }
                                    className="cursor-pointer rounded-xl border border-[#DCE4F0] px-3 py-1.5 text-xs font-semibold text-td-steel hover:border-td-blue hover:text-td-canvas dark:border-td-surface dark:text-td-text-soft"
                                >
                                    Aktifkan Semua
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setChannels((prev) =>
                                            prev.map((c) => ({
                                                ...c,
                                                enabled: c.group === 'ewallet',
                                            })),
                                        )
                                    }
                                    className="cursor-pointer rounded-xl border border-[#DCE4F0] px-3 py-1.5 text-xs font-semibold text-td-steel hover:border-td-blue hover:text-td-canvas dark:border-td-surface dark:text-td-text-soft"
                                >
                                    QRIS &amp; E-Wallet Saja
                                </button>
                                {channelStats.tooLow + channelStats.tooHigh > 0 && (
                                    <button
                                        type="button"
                                        onClick={autoFixRisky}
                                        className="cursor-pointer rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-600"
                                    >
                                        Auto-Perbaiki ({channelStats.tooLow + channelStats.tooHigh})
                                    </button>
                                )}
                            </div>

                            <button
                                type="button"
                                disabled={savingChannels}
                                onClick={handleSaveChannels}
                                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-td-blue-bright px-5 text-xs font-bold text-td-canvas shadow-xs transition-colors hover:bg-[#5BA3E0] disabled:opacity-60"
                            >
                                {savingChannels && (
                                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-td-canvas border-t-transparent" />
                                )}
                                <span>Simpan Pengaturan</span>
                            </button>
                        </div>

                        {channelFeedback && (
                            <div
                                className={`mt-4 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
                                    channelFeedback.type === 'success'
                                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                        : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                                }`}
                            >
                                {channelFeedback.text}
                            </div>
                        )}
                    </section>

                    {/* Channel Groups */}
                    {[
                        { title: 'QRIS & E-Wallet', items: ewalletChannels },
                        { title: 'Virtual Account Bank & Gerai Retail', items: vaChannels },
                    ].map((group) => (
                        <section
                            key={group.title}
                            className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white dark:border-td-surface dark:bg-td-recessed"
                        >
                            <div className="border-b border-[#EDF2F8] bg-[#F8FAFD] px-5 py-3 dark:border-td-surface dark:bg-td-canvas/40">
                                <h3 className="text-xs font-bold tracking-wider text-td-steel uppercase dark:text-td-text-soft">
                                    {group.title} ({group.items.length})
                                </h3>
                            </div>
                            <div className="divide-y divide-[#EDF2F8] dark:divide-td-surface">
                                {group.items.map((ch) => {
                                    const safety = safetyMap[ch.id] || { status: 'safe', reason: '' };
                                    const sim10k = calcChannelFee(ch, 10000);
                                    const sim100k = calcChannelFee(ch, 100000);
                                    return (
                                        <div
                                            key={ch.id}
                                            className={`flex flex-col gap-3 px-5 py-3.5 lg:flex-row lg:items-center lg:justify-between ${
                                                !ch.enabled ? 'opacity-60' : ''
                                            }`}
                                        >
                                            <div className="flex min-w-0 items-center gap-3 lg:w-64">
                                                <input
                                                    type="checkbox"
                                                    checked={Boolean(ch.enabled)}
                                                    onChange={(e) =>
                                                        updateChannel(ch.id, 'enabled', e.target.checked)
                                                    }
                                                    className="h-4 w-4 shrink-0 cursor-pointer rounded accent-td-blue"
                                                />
                                                <span className="flex h-9 w-16 shrink-0 items-center justify-center rounded-lg border border-[#E6EEF8] bg-white px-1.5">
                                                    <img
                                                        src={ch.logo}
                                                        alt={ch.name}
                                                        className="h-5 w-auto max-w-full object-contain"
                                                    />
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-bold text-td-canvas dark:text-td-ink">
                                                        {ch.name}
                                                    </p>
                                                    <p className="font-mono text-[10px] text-td-steel dark:text-td-text-soft">
                                                        {ch.code} · {ch.eta}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex-1 lg:max-w-lg">
                                                <label className="block">
                                                    <span className="text-[10px] font-semibold text-td-steel">
                                                        Fee (%)
                                                    </span>
                                                    <input
                                                        type="number"
                                                        step="0.1"
                                                        min="0"
                                                        max="5"
                                                        value={Number(((ch.fee_percent || 0) * 100).toFixed(2))}
                                                        onChange={(e) =>
                                                            updateChannel(
                                                                ch.id,
                                                                'fee_percent',
                                                                Math.max(0, Math.min(5, Number(e.target.value) || 0)) / 100,
                                                            )
                                                        }
                                                        className="mt-0.5 h-8 w-full rounded-lg border border-[#C5D3E6] bg-white px-2 font-mono text-xs dark:border-td-steel dark:bg-td-canvas"
                                                    />
                                                </label>
                                                <label className="block">
                                                    <span className="text-[10px] font-semibold text-td-steel">
                                                        Flat (Rp)
                                                    </span>
                                                    <input
                                                        type="number"
                                                        step="100"
                                                        min="0"
                                                        max="25000"
                                                        value={ch.fee_flat || 0}
                                                        onChange={(e) =>
                                                            updateChannel(
                                                                ch.id,
                                                                'fee_flat',
                                                                Math.max(0, Number(e.target.value) || 0),
                                                            )
                                                        }
                                                        className="mt-0.5 h-8 w-full rounded-lg border border-[#C5D3E6] bg-white px-2 font-mono text-xs dark:border-td-steel dark:bg-td-canvas"
                                                    />
                                                </label>
                                                <label className="block">
                                                    <span className="text-[10px] font-semibold text-td-steel">
                                                        Min (Rp)
                                                    </span>
                                                    <input
                                                        type="number"
                                                        step="50"
                                                        min="0"
                                                        max="10000"
                                                        value={ch.fee_min || 0}
                                                        onChange={(e) =>
                                                            updateChannel(
                                                                ch.id,
                                                                'fee_min',
                                                                Math.max(0, Number(e.target.value) || 0),
                                                            )
                                                        }
                                                        className="mt-0.5 h-8 w-full rounded-lg border border-[#C5D3E6] bg-white px-2 font-mono text-xs dark:border-td-steel dark:bg-td-canvas"
                                                    />
                                                </label>
                                                <label className="block">
                                                    <span className="text-[10px] font-semibold text-td-steel">
                                                        Max (Rp)
                                                    </span>
                                                    <input
                                                        type="number"
                                                        step="500"
                                                        min="0"
                                                        max="50000"
                                                        value={ch.fee_max || 0}
                                                        onChange={(e) =>
                                                            updateChannel(
                                                                ch.id,
                                                                'fee_max',
                                                                Math.max(0, Number(e.target.value) || 0),
                                                            )
                                                        }
                                                        className="mt-0.5 h-8 w-full rounded-lg border border-[#C5D3E6] bg-white px-2 font-mono text-xs dark:border-td-steel dark:bg-td-canvas"
                                                    />
                                                </label>
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-2 lg:w-52 lg:flex-col lg:items-end">
                                                <span
                                                    title={safety.reason}
                                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                                        safety.status === 'safe'
                                                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                                            : safety.status === 'too_low'
                                                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                                    }`}
                                                >
                                                    {safety.status === 'safe'
                                                        ? 'Tarif Aman'
                                                        : safety.status === 'too_low'
                                                          ? 'Terlalu Murah'
                                                          : 'Terlalu Mahal'}
                                                </span>
                                                <span className="font-mono text-[10px] text-td-steel dark:text-td-text-soft">
                                                    10rb: {formatIdr(sim10k)} · 100rb: {formatIdr(sim100k)}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            )}

            {/* ==================== TAB 2: SALDO & TARIK DANA ==================== */}
            {subTab === 'withdraw' && (
                <div className="space-y-5">
                    {/* Top: Profile Balance + Withdraw Form */}
                    <div className="space-y-5">
                        {/* Check Balance Card */}
                        <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-bold sm:text-base">
                                        Saldo Merchant ZannPay
                                    </h3>
                                    <p className="text-xs text-td-steel dark:text-td-text-soft">
                                        Masukkan PIN ZannPay (4–8 digit) untuk mengecek saldo real-time.
                                    </p>
                                </div>
                                {profileInfo && (
                                    <div className="text-right">
                                        <p className="text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                            {profileInfo.name || zannpayConfig.merchant}
                                        </p>
                                        <p className="font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                            {profileInfo.balance != null
                                                ? formatIdr(profileInfo.balance)
                                                : 'Terhubung'}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <form
                                onSubmit={handleCheckProfile}
                                className="mt-4 flex flex-wrap items-center gap-2.5"
                            >
                                <input
                                    type="password"
                                    inputMode="numeric"
                                    maxLength={8}
                                    required
                                    value={profilePin}
                                    onChange={(e) =>
                                        setProfilePin(e.target.value.replace(/\D/g, ''))
                                    }
                                    placeholder="PIN ZannPay (4–8 digit)"
                                    className="h-10 flex-1 rounded-xl border border-[#C5D3E6] bg-[#F8FAFD] px-3.5 font-mono text-sm focus:border-td-blue focus:bg-white focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                />
                                <button
                                    type="submit"
                                    disabled={loadingProfile}
                                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-td-blue-bright px-5 text-xs font-bold text-td-canvas hover:bg-[#5BA3E0] disabled:opacity-60"
                                >
                                    {loadingProfile && (
                                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-td-canvas border-t-transparent" />
                                    )}
                                    <span>Cek Saldo Live</span>
                                </button>
                            </form>

                            {profileError && (
                                <p className="mt-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                                    {profileError}
                                </p>
                            )}
                            {profileInfo?.message && !profileError && (
                                <p className="mt-2 text-[11px] text-emerald-700 dark:text-emerald-300">
                                    {profileInfo.message}
                                </p>
                            )}
                        </section>

                        {/* Withdraw Form Card */}
                        <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-sm font-bold sm:text-base">
                                        Tarik Saldo Otomatis (`withdraw_auto`)
                                    </h3>
                                    <p className="text-xs text-td-steel dark:text-td-text-soft">
                                        Minimal Rp 10.000 · Daftar bank &amp; e-wallet diambil langsung dari ZannPay.
                                    </p>
                                </div>
                                {loadingBanks && (
                                    <span className="text-[11px] text-td-steel">
                                        Memuat daftar bank...
                                    </span>
                                )}
                            </div>

                            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
                                {/* Type toggle */}
                                <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] p-1 dark:border-td-surface dark:bg-td-canvas/50">
                                    {[
                                        { id: 'bank', label: `Rekening Bank (${banks.length})` },
                                        { id: 'emoney', label: `E-Wallet (${ewallets.length})` },
                                    ].map((t) => (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => {
                                                setWdType(t.id);
                                                const first =
                                                    t.id === 'emoney'
                                                        ? ewallets[0]?.code
                                                        : banks[0]?.code;
                                                if (first) setWdBankCode(first);
                                            }}
                                            className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition-colors ${
                                                wdType === t.id
                                                    ? 'bg-white text-td-blue shadow-2xs dark:bg-td-recessed dark:text-td-blue-bright'
                                                    : 'text-td-steel dark:text-td-text-soft'
                                            }`}
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>

                                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                            {wdType === 'emoney' ? 'Pilih E-Wallet' : 'Pilih Bank'}
                                        </label>
                                        <BankDropdown
                                            options={activeWithdrawOptions}
                                            value={wdBankCode}
                                            onChange={setWdBankCode}
                                            placeholder="Cari nama / kode..."
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                            {wdType === 'emoney'
                                                ? 'Nomor HP E-Wallet'
                                                : 'Nomor Rekening'}
                                        </label>
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            required
                                            value={wdTujuan}
                                            onChange={(e) =>
                                                setWdTujuan(e.target.value.replace(/\D/g, ''))
                                            }
                                            placeholder={
                                                wdType === 'emoney'
                                                    ? '081234567890'
                                                    : '1234567890'
                                            }
                                            className="h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 font-mono text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                        <p className="mt-1 text-[10px] text-td-steel dark:text-td-text-soft">
                                            {bankRule.label}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                            Nama Pemilik Rekening
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={wdAccountName}
                                                onChange={(e) =>
                                                    setWdAccountName(e.target.value)
                                                }
                                                placeholder="Atas nama pemilik"
                                                className="h-10 flex-1 rounded-xl border border-[#C5D3E6] bg-white px-3 text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleSaveAccount}
                                                className="shrink-0 cursor-pointer rounded-xl border border-[#C5D3E6] bg-[#F8FAFD] px-3 text-[11px] font-bold text-td-blue hover:border-td-blue dark:border-td-steel dark:bg-td-canvas dark:text-td-blue-bright"
                                            >
                                                Simpan
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                            Nominal Penarikan (Rp)
                                        </label>
                                        <input
                                            type="number"
                                            min="10000"
                                            required
                                            value={wdAmount}
                                            onChange={(e) => setWdAmount(e.target.value)}
                                            className="h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 font-mono text-xs font-bold focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                    </div>
                                </div>

                                {/* Quick nominal chips */}
                                <div className="flex flex-wrap gap-1.5">
                                    {[50000, 100000, 250000, 500000].map((amt) => (
                                        <button
                                            key={amt}
                                            type="button"
                                            onClick={() => setWdAmount(String(amt))}
                                            className="cursor-pointer rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] px-2.5 py-1 text-[11px] font-semibold text-td-canvas hover:border-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                                        >
                                            {formatIdr(amt)}
                                        </button>
                                    ))}
                                    {profileInfo?.balance >= 10000 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setWdAmount(String(profileInfo.balance))
                                            }
                                            className="cursor-pointer rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                                        >
                                            Tarik Semua ({formatIdr(profileInfo.balance)})
                                        </button>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-end gap-3 border-t border-[#EDF2F8] pt-4 dark:border-td-surface">
                                    <div className="flex-1 min-w-[160px]">
                                        <label className="mb-1 block text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                            PIN Konfirmasi ZannPay
                                        </label>
                                        <input
                                            type="password"
                                            inputMode="numeric"
                                            maxLength={8}
                                            required
                                            value={wdPin}
                                            onChange={(e) =>
                                                setWdPin(e.target.value.replace(/\D/g, ''))
                                            }
                                            placeholder="Masukkan PIN"
                                            className="h-10 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 font-mono text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={wdBusy}
                                        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-td-blue-bright px-5 text-xs font-bold text-td-canvas hover:bg-[#5BA3E0] disabled:opacity-60"
                                    >
                                        {wdBusy && (
                                            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-td-canvas border-t-transparent" />
                                        )}
                                        <span>Tarik Saldo Sekarang</span>
                                    </button>
                                </div>

                                {wdFeedback && (
                                    <div
                                        className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                                            wdFeedback.type === 'success'
                                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                                : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                                        }`}
                                    >
                                        {wdFeedback.text}
                                    </div>
                                )}
                            </form>
                        </section>
                    </div>

                    {/* Bottom: Saved Accounts + Withdrawal History */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                            <h3 className="text-sm font-bold">
                                Rekening Tersimpan ({savedAccounts.length})
                            </h3>
                            <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                Klik rekening untuk mengisi form penarikan otomatis.
                            </p>
                            {savedAccounts.length === 0 ? (
                                <p className="mt-4 rounded-xl border border-dashed border-[#DCE4F0] py-6 text-center text-xs text-td-steel dark:border-td-surface">
                                    Belum ada rekening tersimpan.
                                </p>
                            ) : (
                                <div className="mt-3 space-y-2">
                                    {savedAccounts.map((acc) => (
                                        <div
                                            key={acc.id}
                                            className="flex items-center justify-between gap-2 rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] px-3 py-2.5 dark:border-td-surface dark:bg-td-canvas/50"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setWdType(acc.type_bank === 'emoney' ? 'emoney' : 'bank');
                                                    setWdBankCode(acc.bank_code);
                                                    setWdTujuan(acc.tujuan);
                                                    setWdAccountName(acc.account_name);
                                                }}
                                                className="min-w-0 flex-1 cursor-pointer text-left"
                                            >
                                                <p className="truncate text-xs font-bold text-td-canvas dark:text-td-ink">
                                                    {acc.bank_name} · {acc.account_name}
                                                </p>
                                                <p className="font-mono text-[11px] text-td-steel dark:text-td-text-soft">
                                                    {acc.tujuan}
                                                </p>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteAccount(acc.id)}
                                                className="shrink-0 cursor-pointer text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="rounded-2xl border border-[#DCE4F0] bg-white p-5 dark:border-td-surface dark:bg-td-recessed">
                            <h3 className="text-sm font-bold">
                                Riwayat Penarikan ({withdrawals.length})
                            </h3>
                            {withdrawals.length === 0 ? (
                                <p className="mt-4 rounded-xl border border-dashed border-[#DCE4F0] py-6 text-center text-xs text-td-steel dark:border-td-surface">
                                    Belum ada riwayat penarikan saldo.
                                </p>
                            ) : (
                                <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
                                    {withdrawals.map((wd) => (
                                        <div
                                            key={wd.id}
                                            className="rounded-xl border border-[#E6EEF8] bg-[#F8FAFD] p-3 text-xs dark:border-td-surface dark:bg-td-canvas/50"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-display font-bold text-td-blue dark:text-td-blue-bright">
                                                    {formatIdr(wd.amount)}
                                                </span>
                                                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                                    {wd.status}
                                                </span>
                                            </div>
                                            <p className="mt-1 font-semibold">
                                                {wd.bank_name} · {wd.tujuan}
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                {wd.message}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </div>
            )}

            {/* ==================== TAB 3: TRANSACTIONS & API ==================== */}
            {subTab === 'orders' && (
                <div className="space-y-5">
                    {/* Clean Monochrome Segmented Stats Bar */}
                    <div className="grid grid-cols-1 divide-y divide-[#EDF2F8] overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-[0_1px_2px_rgba(24,28,36,0.03)] sm:grid-cols-2 sm:divide-y-0 xl:grid-cols-4 xl:divide-x dark:divide-td-surface dark:border-td-surface dark:bg-td-recessed">
                        <div className="p-5">
                            <p className="text-[11px] font-semibold tracking-wide text-td-steel uppercase dark:text-td-text-soft">
                                Pendapatan Lunas
                            </p>
                            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-td-canvas tabular-nums dark:text-td-ink">
                                {formatIdr(
                                    liveOrderStats.totalRevenue ??
                                        paymentStats.totalRevenue ??
                                        0,
                                )}
                            </p>
                            <p className="mt-1 text-[11px] text-td-steel dark:text-td-text-soft">
                                Dari {liveOrderStats.paidCount} transaksi terverifikasi
                            </p>
                        </div>

                        <div className="border-t border-[#EDF2F8] p-5 sm:border-t-0 sm:border-l xl:border-l-0 dark:border-td-surface">
                            <p className="text-[11px] font-semibold tracking-wide text-td-steel uppercase dark:text-td-text-soft">
                                Transaksi Lunas
                            </p>
                            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-td-canvas tabular-nums dark:text-td-ink">
                                {liveOrderStats.paidCount}
                            </p>
                            <p className="mt-1 text-[11px] text-td-steel dark:text-td-text-soft">
                                Akses unduhan aktif
                            </p>
                        </div>

                        <div className="border-t border-[#EDF2F8] p-5 xl:border-t-0 dark:border-td-surface">
                            <p className="text-[11px] font-semibold tracking-wide text-td-steel uppercase dark:text-td-text-soft">
                                Menunggu Bayar
                            </p>
                            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-td-canvas tabular-nums dark:text-td-ink">
                                {liveOrderStats.pendingCount}
                            </p>
                            <p className="mt-1 text-[11px] text-td-steel dark:text-td-text-soft">
                                Belum diselesaikan pembeli
                            </p>
                        </div>

                        <div className="border-t border-[#EDF2F8] p-5 sm:border-l xl:border-t-0 xl:border-l-0 dark:border-td-surface">
                            <p className="text-[11px] font-semibold tracking-wide text-td-steel uppercase dark:text-td-text-soft">
                                Dibatalkan
                            </p>
                            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-td-canvas tabular-nums dark:text-td-ink">
                                {liveOrderStats.cancelledCount}
                            </p>
                            <p className="mt-1 text-[11px] text-td-steel dark:text-td-text-soft">
                                Total semua order: {liveOrderStats.totalCount}
                            </p>
                        </div>
                    </div>

                    {/* Orders Table Card */}
                    <section className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-[0_1px_2px_rgba(24,28,36,0.03)] dark:border-td-surface dark:bg-td-recessed">
                        {/* Row 1: Title + Primary Action */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF2F8] px-5 py-4 dark:border-td-surface">
                            <div className="flex items-center gap-2.5">
                                <h3 className="text-base font-bold text-td-canvas dark:text-td-ink">
                                    Daftar Transaksi
                                </h3>
                                <span className="rounded-full bg-[#EEF5FC] px-2.5 py-0.5 font-mono text-[11px] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                    {filteredOrders.length}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowCreateForm((v) => !v)}
                                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition-colors ${
                                    showCreateForm
                                        ? 'border border-[#C5D3E6] bg-[#F8FAFD] text-td-canvas dark:border-td-steel dark:bg-td-canvas dark:text-td-ink'
                                        : 'bg-td-blue-bright text-td-canvas shadow-2xs hover:bg-[#5BA3E0]'
                                }`}
                            >
                                <span>
                                    {showCreateForm
                                        ? 'Tutup Form API'
                                        : '+ Buat Transaksi API'}
                                </span>
                            </button>
                        </div>

                        {/* Row 2: Search & Status Filter Bar */}
                        <div className="flex flex-col gap-3 border-b border-[#EDF2F8] bg-[#F8FAFD]/70 px-5 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-td-surface dark:bg-td-canvas/40">
                            <div className="relative w-full sm:max-w-xs">
                                <svg
                                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-td-steel"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
                                    <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                </svg>
                                <input
                                    type="search"
                                    value={localSearch}
                                    onChange={(e) => setLocalSearch(e.target.value)}
                                    placeholder="Cari invoice, pembeli, atau aset..."
                                    className="h-9 w-full rounded-xl border border-[#DCE4F0] bg-white pr-3 pl-9 text-xs text-td-canvas placeholder-td-steel/70 focus:border-td-blue focus:outline-none dark:border-td-surface dark:bg-td-recessed dark:text-td-ink"
                                />
                            </div>

                            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#DCE4F0] bg-white p-1 dark:border-td-surface dark:bg-td-recessed">
                                {[
                                    { id: 'all', label: 'Semua', count: liveOrderStats.totalCount },
                                    { id: 'paid', label: 'Lunas', count: liveOrderStats.paidCount },
                                    { id: 'pending', label: 'Pending', count: liveOrderStats.pendingCount },
                                    { id: 'cancelled', label: 'Batal', count: liveOrderStats.cancelledCount },
                                ].map((tab) => {
                                    const active = statusFilter === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => setStatusFilter(tab.id)}
                                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                                active
                                                    ? 'bg-[#EEF5FC] text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright'
                                                    : 'text-td-steel hover:text-td-canvas dark:text-td-text-soft dark:hover:text-td-ink'
                                            }`}
                                        >
                                            <span>{tab.label}</span>
                                            <span className="font-mono text-[10px] opacity-75">
                                                {tab.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Collapsible Create Transaction Form */}
                        {showCreateForm && (
                            <form
                                onSubmit={handleCreateTransaction}
                                className="border-b border-[#EDF2F8] bg-[#F8FAFD] p-5 dark:border-td-surface dark:bg-td-canvas/40"
                            >
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                    <div>
                                        <label className="block text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                            Kanal ZannPay
                                        </label>
                                        <select
                                            value={newTxChannel}
                                            onChange={(e) => setNewTxChannel(e.target.value)}
                                            className="mt-1 h-9 w-full rounded-xl border border-[#C5D3E6] bg-white px-2.5 text-xs font-semibold focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        >
                                            {ZANNPAY_API_CHANNELS.map((ch) => (
                                                <option key={ch.code} value={ch.code}>
                                                    [{ch.group}] {ch.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                            Nominal (Rp)
                                        </label>
                                        <input
                                            type="number"
                                            min="100"
                                            required
                                            value={newTxAmount}
                                            onChange={(e) => setNewTxAmount(e.target.value)}
                                            className="mt-1 h-9 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-xs font-semibold focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                            Catatan
                                        </label>
                                        <input
                                            type="text"
                                            value={newTxNote}
                                            onChange={(e) => setNewTxNote(e.target.value)}
                                            placeholder="Invoice custom"
                                            className="mt-1 h-9 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-semibold text-td-steel dark:text-td-text-soft">
                                            Trx ID (Opsional)
                                        </label>
                                        <input
                                            type="text"
                                            value={newTxId}
                                            onChange={(e) => setNewTxId(e.target.value)}
                                            placeholder="Auto"
                                            className="mt-1 h-9 w-full rounded-xl border border-[#C5D3E6] bg-white px-3 font-mono text-xs focus:border-td-blue focus:outline-none dark:border-td-steel dark:bg-td-canvas"
                                        />
                                    </div>
                                </div>
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-td-steel dark:text-td-text-soft">
                                        <input
                                            type="checkbox"
                                            checked={saveOrder}
                                            onChange={(e) => setSaveOrder(e.target.checked)}
                                            className="h-4 w-4 rounded accent-td-blue"
                                        />
                                        <span>Simpan ke tabel transaksi</span>
                                    </label>
                                    <button
                                        type="submit"
                                        disabled={creatingTx}
                                        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl bg-td-blue-bright px-4 text-xs font-bold text-td-canvas hover:bg-[#5BA3E0] disabled:opacity-60"
                                    >
                                        <span>{creatingTx ? 'Mengirim...' : 'Kirim ke ZannPay'}</span>
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* Live API Response Panel */}
                        {apiResult && (
                            <div className="border-b border-[#EDF2F8] bg-[#F8FAFD] p-4 dark:border-td-surface dark:bg-td-canvas/60">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                                                apiResult.ok
                                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                            }`}
                                        >
                                            HTTP {apiResult.statusCode}
                                        </span>
                                        <p className="text-xs font-bold text-td-canvas dark:text-td-ink">
                                            {apiResult.title}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setApiResult(null)}
                                        className="cursor-pointer text-xs font-semibold text-td-steel hover:text-td-canvas dark:text-td-text-soft"
                                    >
                                        Tutup
                                    </button>
                                </div>
                                <p className="mt-1 text-xs text-td-steel dark:text-td-text-soft">
                                    {apiResult.message}
                                </p>
                                <pre className="mt-2.5 max-h-48 overflow-auto rounded-xl bg-[#181C24] p-3 font-mono text-[11px] text-[#E2E8F0]">
                                    {JSON.stringify(apiResult.data, null, 2)}
                                </pre>
                            </div>
                        )}

                        {paginatedOrders.length > 0 ? (
                            <>
                                {/* Desktop Clean Table */}
                                <div className="hidden overflow-x-auto md:block">
                                    <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                                        <thead>
                                            <tr className="border-b border-[#EDF2F8] bg-[#FAFBFD] text-[10px] font-bold tracking-wider text-td-steel uppercase dark:border-td-surface dark:bg-td-canvas/30 dark:text-td-text-soft">
                                                <th className="px-5 py-3">Invoice &amp; Waktu</th>
                                                <th className="px-4 py-3">Pembeli</th>
                                                <th className="px-4 py-3">Aset 3D</th>
                                                <th className="px-4 py-3">Metode</th>
                                                <th className="px-4 py-3 text-right">Nominal</th>
                                                <th className="px-4 py-3">Status</th>
                                                <th className="px-5 py-3 text-right">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#EDF2F8] dark:divide-td-surface">
                                            {paginatedOrders.map((order) => {
                                                const isBusy = busyOrderId === order.id;
                                                const initials = (order.user?.name || 'G')
                                                    .slice(0, 2)
                                                    .toUpperCase();
                                                return (
                                                    <tr
                                                        key={order.id}
                                                        className="transition-colors hover:bg-[#F8FAFD] dark:hover:bg-td-canvas/30"
                                                    >
                                                        <td className="px-5 py-3.5">
                                                            <p className="font-mono text-xs font-bold text-td-canvas dark:text-td-ink">
                                                                {order.order_code}
                                                            </p>
                                                            <p className="mt-0.5 text-[11px] text-td-steel dark:text-td-text-soft">
                                                                {order.paid_at || order.created_at || '-'}
                                                            </p>
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            <div className="flex items-center gap-2.5">
                                                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DCE4F0] bg-[#F8FAFD] text-[11px] font-bold text-td-canvas dark:border-td-surface dark:bg-td-canvas dark:text-td-ink">
                                                                    {initials}
                                                                </span>
                                                                <div className="min-w-0">
                                                                    <p className="truncate font-semibold text-td-canvas dark:text-td-ink">
                                                                        {order.user?.name || 'Guest'}
                                                                    </p>
                                                                    <p className="truncate text-[11px] text-td-steel dark:text-td-text-soft">
                                                                        {order.user?.email || '-'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="max-w-[200px] px-4 py-3.5">
                                                            <p className="truncate font-semibold text-td-canvas dark:text-td-ink">
                                                                {order.model_title}
                                                            </p>
                                                            <p className="mt-0.5 truncate font-mono text-[10px] text-td-steel dark:text-td-text-soft">
                                                                {order.model_slug}
                                                            </p>
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            <span className="inline-flex items-center rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] px-2.5 py-1 font-mono text-[10px] font-bold text-td-canvas uppercase dark:border-td-surface dark:bg-td-canvas dark:text-td-ink">
                                                                {order.payment_method}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3.5 text-right font-display text-sm font-bold text-td-canvas tabular-nums dark:text-td-ink">
                                                            {formatIdr(order.amount)}
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            <StatusBadge status={order.status} />
                                                        </td>
                                                        <td className="px-5 py-3.5 text-right">
                                                            <div className="inline-flex items-center justify-end gap-1.5">
                                                                <button
                                                                    type="button"
                                                                    disabled={isBusy}
                                                                    onClick={() => handleSyncOrder(order)}
                                                                    className="cursor-pointer rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-td-canvas transition-colors hover:border-td-canvas/40 hover:bg-[#F8FAFD] disabled:opacity-50 dark:border-td-surface dark:bg-td-canvas dark:text-td-ink dark:hover:border-td-steel"
                                                                >
                                                                    {isBusy ? '...' : 'Sync'}
                                                                </button>
                                                                {order.status === 'pending' && (
                                                                    <>
                                                                        <button
                                                                            type="button"
                                                                            disabled={isBusy}
                                                                            onClick={() => handleMarkPaid(order)}
                                                                            className="cursor-pointer rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-td-canvas transition-colors hover:border-td-canvas/40 hover:bg-[#F8FAFD] dark:border-td-surface dark:bg-td-canvas dark:text-td-ink dark:hover:border-td-steel"
                                                                        >
                                                                            Lunas
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            disabled={isBusy}
                                                                            onClick={() => handleCancelOrder(order)}
                                                                            className="cursor-pointer rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-td-steel transition-colors hover:border-td-canvas/40 hover:text-td-canvas dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft dark:hover:text-td-ink"
                                                                        >
                                                                            Batal
                                                                        </button>
                                                                    </>
                                                                )}
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setDeletingOrder(order)}
                                                                    className="cursor-pointer rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-td-steel transition-colors hover:border-rose-300 hover:text-rose-600 dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft dark:hover:border-rose-500/40 dark:hover:text-rose-400"
                                                                >
                                                                    Hapus
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile Clean Card List */}
                                <div className="divide-y divide-[#EDF2F8] md:hidden dark:divide-td-surface">
                                    {paginatedOrders.map((order) => {
                                        const isBusy = busyOrderId === order.id;
                                        return (
                                            <div key={order.id} className="space-y-3 p-4">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <p className="font-mono text-xs font-bold text-td-canvas dark:text-td-ink">
                                                            {order.order_code}
                                                        </p>
                                                        <p className="text-[11px] text-td-steel dark:text-td-text-soft">
                                                            {order.paid_at || order.created_at || '-'}
                                                        </p>
                                                    </div>
                                                    <StatusBadge status={order.status} />
                                                </div>

                                                <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F8FAFD] p-3 dark:bg-td-canvas/50">
                                                    <div className="min-w-0">
                                                        <p className="truncate text-xs font-bold">
                                                            {order.model_title}
                                                        </p>
                                                        <p className="truncate text-[11px] text-td-steel dark:text-td-text-soft">
                                                            {order.user?.name || 'Guest'} · {order.payment_method.toUpperCase()}
                                                        </p>
                                                    </div>
                                                    <p className="shrink-0 font-display text-sm font-bold text-td-blue tabular-nums dark:text-td-blue-bright">
                                                        {formatIdr(order.amount)}
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleSyncOrder(order)}
                                                        className="cursor-pointer rounded-lg border border-[#DCE4F0] bg-white px-3 py-1.5 text-[11px] font-semibold text-td-canvas dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                                                    >
                                                        {isBusy ? '...' : 'Sync'}
                                                    </button>
                                                    {order.status === 'pending' && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                disabled={isBusy}
                                                                onClick={() => handleMarkPaid(order)}
                                                                className="cursor-pointer rounded-lg border border-[#DCE4F0] bg-white px-3 py-1.5 text-[11px] font-semibold text-td-canvas dark:border-td-surface dark:bg-td-canvas dark:text-td-ink"
                                                            >
                                                                Lunas
                                                            </button>
                                                            <button
                                                                type="button"
                                                                disabled={isBusy}
                                                                onClick={() => handleCancelOrder(order)}
                                                                className="cursor-pointer rounded-lg border border-[#DCE4F0] bg-white px-3 py-1.5 text-[11px] font-semibold text-td-steel dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft"
                                                            >
                                                                Batal
                                                            </button>
                                                        </>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeletingOrder(order)}
                                                        className="cursor-pointer rounded-lg border border-[#DCE4F0] bg-white px-3 py-1.5 text-[11px] font-semibold text-td-steel hover:border-rose-300 hover:text-rose-600 dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft"
                                                    >
                                                        Hapus
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <Pagination
                                    currentPage={safePage}
                                    totalPages={totalPages}
                                    totalItems={filteredOrders.length}
                                    perPage={ORDERS_PER_PAGE}
                                    onPageChange={setPage}
                                    itemLabel={lang === 'id' ? 'transaksi' : 'transactions'}
                                    className="border-t border-[#DCE4F0] px-5 py-4 dark:border-td-surface"
                                />
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5FC] text-td-blue dark:bg-td-blue/15 dark:text-td-blue-bright">
                                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M6 3.5h12a1.5 1.5 0 0 1 1.5 1.5v15.5l-2.5-1.5-2.5 1.5-2.5-1.5-2.5 1.5-2.5-1.5L4.5 20.5V5A1.5 1.5 0 0 1 6 3.5Z" />
                                        <path d="M8.5 8.5h7M8.5 12.5h5" />
                                    </svg>
                                </span>
                                <p className="mt-3 text-sm font-bold text-td-canvas dark:text-td-ink">
                                    Belum ada transaksi yang cocok
                                </p>
                                <p className="mt-1 text-xs text-td-steel dark:text-td-text-soft">
                                    Transaksi dari halaman checkout maupun API ZannPay akan tampil di sini.
                                </p>
                            </div>
                        )}
                    </section>
                </div>
            )}

            <ConfirmDeleteModal
                isOpen={Boolean(deletingOrder)}
                title="Hapus Riwayat Transaksi?"
                itemName={deletingOrder?.order_code || ''}
                itemMeta={
                    deletingOrder
                        ? `${deletingOrder.model_title} · ${formatIdr(deletingOrder.amount)}`
                        : ''
                }
                description="Data transaksi ini akan dihapus permanen dari database MySQL."
                confirmLabel="Ya, Hapus"
                cancelLabel="Batal"
                onConfirm={handleConfirmDelete}
                onClose={() => setDeletingOrder(null)}
            />
        </div>
    );
}
