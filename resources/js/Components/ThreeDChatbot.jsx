import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { scoreFuzzyMatch } from '../utils/fuzzySearch';

const QUICK_PROMPTS_ID = [
    'Cari aset gratis',
    'Bedanya .blend & .glb?',
    'Cara bayar QRIS',
    'Rekomendasi populer',
];

const QUICK_PROMPTS_EN = [
    'Find free assets',
    '.blend vs .glb?',
    'How to pay?',
    'Popular models',
];

function SpinningCube3D() {
    const faceBase =
        'absolute inset-0 rounded-[7px] border border-[#7CC0FF]/55 backface-visible flex items-center justify-center shadow-inner';
    return (
        <div
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center"
            style={{ perspective: '260px' }}
        >
            <div className="animate-td-cube-spin relative h-7 w-7 group-hover:[animation-duration:4s]">
                {/* Front (Visor Eyes) */}
                <div
                    className={`${faceBase} bg-[#272D39]/95`}
                    style={{ transform: 'translateZ(14px)' }}
                >
                    <span className="flex items-center gap-1.5 rounded bg-[#181C24] px-1.5 py-1 ring-1 ring-[#458DCC]/60">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#7CC0FF] shadow-[0_0_6px_#7CC0FF]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#7CC0FF] shadow-[0_0_6px_#7CC0FF]" />
                    </span>
                </div>
                {/* Back */}
                <div
                    className={`${faceBase} bg-[#1E242E]/95`}
                    style={{ transform: 'rotateY(180deg) translateZ(14px)' }}
                >
                    <span className="h-2 w-2 rounded-full bg-[#458DCC]/70" />
                </div>
                {/* Right */}
                <div
                    className={`${faceBase} bg-[#3680C1]/90`}
                    style={{ transform: 'rotateY(90deg) translateZ(14px)' }}
                />
                {/* Left */}
                <div
                    className={`${faceBase} bg-[#272D39]/90`}
                    style={{ transform: 'rotateY(-90deg) translateZ(14px)' }}
                />
                {/* Top */}
                <div
                    className={`${faceBase} bg-[#458DCC]/95`}
                    style={{ transform: 'rotateX(90deg) translateZ(14px)' }}
                />
                {/* Bottom */}
                <div
                    className={`${faceBase} bg-[#181C24]/95`}
                    style={{ transform: 'rotateX(-90deg) translateZ(14px)' }}
                />
            </div>
        </div>
    );
}

function CubeBotAvatar({ size = 40, animated = false }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className={
                animated
                    ? 'transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3'
                    : ''
            }
        >
            {/* Subtle base shadow */}
            <ellipse
                cx="32"
                cy="58"
                rx="16"
                ry="3.5"
                fill="#181C24"
                fillOpacity="0.28"
            />
            {/* Top Face */}
            <polygon
                points="32,7 55,19.5 32,32 9,19.5"
                fill="#458DCC"
                stroke="#7CC0FF"
                strokeWidth="1.2"
                strokeLinejoin="round"
            />
            {/* Left Face (Visor Face) */}
            <polygon
                points="9,19.5 32,32 32,54 9,41.5"
                fill="#272D39"
                stroke="#485365"
                strokeWidth="1.2"
                strokeLinejoin="round"
            />
            {/* Right Face */}
            <polygon
                points="55,19.5 32,32 32,54 55,41.5"
                fill="#3680C1"
                stroke="#5BA3E0"
                strokeWidth="1.2"
                strokeLinejoin="round"
            />
            {/* Cute Glowing Visor Screen on Left Face */}
            <polygon
                points="13,25.5 28,33.5 28,44.5 13,36.5"
                fill="#181C24"
                stroke="#458DCC"
                strokeWidth="1"
            />
            {/* Glowing Eyes */}
            <circle cx="17.5" cy="32.5" r="1.7" fill="#7CC0FF" />
            <circle cx="23.5" cy="35.7" r="1.7" fill="#7CC0FF" />
            {/* Tiny antenna node on top */}
            <circle cx="32" cy="18.5" r="2.2" fill="#FFFFFF" fillOpacity="0.9" />
            {/* Side accent vents on right face */}
            <path
                d="M38 35.5L49 29.5M38 40L49 34"
                stroke="#9AA6BC"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeOpacity="0.7"
            />
        </svg>
    );
}

function buildBotReply(rawText, catalogModels, lang) {
    const q = rawText.trim().toLowerCase();
    const isId = lang !== 'en';

    if (
        /gratis|free/i.test(q) &&
        !/bayar|harga|mahal/i.test(q)
    ) {
        const freeItems = catalogModels
            .filter((m) => m.tier === 'free')
            .slice(0, 3);
        return {
            text: isId
                ? 'Ini beberapa aset 3D gratis yang siap langsung diunduh setelah login:'
                : 'Here are free 3D assets ready to download once signed in:',
            models: freeItems,
        };
    }

    if (/populer|trending|terbaik|best|bagus/i.test(q)) {
        const popular = [...catalogModels]
            .sort((a, b) => {
                const aDl =
                    Number(a.downloads_count) ||
                    Number.parseFloat(String(a.downloads || '0')) ||
                    0;
                const bDl =
                    Number(b.downloads_count) ||
                    Number.parseFloat(String(b.downloads || '0')) ||
                    0;
                return bDl - aDl;
            })
            .slice(0, 3);
        return {
            text: isId
                ? 'Berikut aset 3D yang paling banyak diunduh saat ini:'
                : 'Here are our most popular 3D assets right now:',
            models: popular,
        };
    }

    if (/format|blend|glb|gltf|fbx|obj|stl|png/i.test(q)) {
        return {
            text: isId
                ? 'Ringkasan format di ThreeDimensions:\n• .blend — File sumber asli Blender (editable penuh)\n• .glb / .gltf — Siap web, Three.js, & AR\n• .fbx / .obj — Cocok untuk Unity, Unreal Engine, & software 3D\n• .stl — Siap cetak 3D printing\n• .png — Tekstur PBR & preview material'
                : 'Supported formats on ThreeDimensions:\n• .blend — Native editable Blender source\n• .glb / .gltf — Web & Three.js ready\n• .fbx / .obj — Unity & Unreal Engine ready\n• .stl — 3D printing ready\n• .png — PBR textures & previews',
            models: [],
        };
    }

    if (/bayar|qris|gopay|ovo|dana|kartu|checkout|beli|unduh|download/i.test(q)) {
        return {
            text: isId
                ? 'Pembayaran mendukung QRIS, Kartu Kredit/Debit (Visa/Mastercard/JCB), dan E-Wallet (GoPay, OVO, DANA, ShopeePay). Untuk aset multi-file, Anda bisa beli satuan per file atau paket lengkap (.zip).'
                : 'We support QRIS, Credit/Debit Cards, and E-Wallets. For multi-file assets, you can purchase individual formats or the full .zip bundle.',
            models: [],
        };
    }

    if (/lisensi|license|komersial|commercial/i.test(q)) {
        return {
            text: isId
                ? 'Sebagian besar aset menggunakan lisensi Royalty-Free Commercial (bisa dipakai untuk game, iklan, maupun proyek klien). Cek tab "Paket & Lisensi" di halaman detail aset.'
                : 'Most assets include a Royalty-Free Commercial license for games, renders, and client work.',
            models: [],
        };
    }

    // Fuzzy search against actual catalog models
    const matches = catalogModels
        .map((item) => ({
            item,
            score: scoreFuzzyMatch(q, item.title, item.category, item.formatExt),
        }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((entry) => entry.item);

    if (matches.length > 0) {
        return {
            text: isId
                ? `Saya menemukan ${matches.length} aset 3D yang cocok dengan "${rawText.trim()}":`
                : `I found ${matches.length} 3D asset(s) matching "${rawText.trim()}":`,
            models: matches,
        };
    }

    return {
        text: isId
            ? 'Coba ketik nama aset (mis. "laptop", "karakter", "pedang"), tanya tentang format (.blend, .glb, .fbx), atau cara pembayaran QRIS.'
            : 'Try searching an asset name (e.g. "laptop", "character"), ask about formats (.blend, .glb), or payment methods.',
        models: [],
    };
}

const CHAT_MESSAGES_KEY = 'td_chatbot_messages';
const CHAT_OPEN_KEY = 'td_chatbot_open';

function buildWelcomeMessage(lang) {
    return {
        id: 'welcome',
        sender: 'bot',
        text:
            lang === 'id'
                ? 'Halo! Saya Vexy, asisten 3D ThreeDimensions. Mau cari model, cek format file, atau tanya soal pembayaran?'
                : 'Hi! I am Vexy, your ThreeDimensions 3D assistant. Looking for a model, format info, or payment help?',
        models: [],
    };
}

export default function ThreeDChatbot({
    models = [],
    lang = 'id',
    liftOnMobile = false,
}) {
    const [isOpen, setIsOpen] = useState(() => {
        if (typeof window === 'undefined') {
            return false;
        }
        try {
            return window.sessionStorage.getItem(CHAT_OPEN_KEY) === '1';
        } catch {
            return false;
        }
    });
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [messages, setMessages] = useState(() => {
        if (typeof window === 'undefined') {
            return [buildWelcomeMessage(lang)];
        }
        try {
            const raw = window.localStorage.getItem(CHAT_MESSAGES_KEY);
            const parsed = raw ? JSON.parse(raw) : null;
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed.slice(-40);
            }
        } catch {
            // Fallback to welcome message
        }
        return [buildWelcomeMessage(lang)];
    });
    const listRef = useRef(null);
    const inputRef = useRef(null);
    const typingTimerRef = useRef(null);

    const closeChat = () => {
        inputRef.current?.blur();
        setIsOpen(false);
    };

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        try {
            window.localStorage.setItem(
                CHAT_MESSAGES_KEY,
                JSON.stringify(messages.slice(-40)),
            );
        } catch {
            // Storage unavailable
        }
    }, [messages]);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        try {
            window.sessionStorage.setItem(CHAT_OPEN_KEY, isOpen ? '1' : '0');
        } catch {
            // Storage unavailable
        }
        window.dispatchEvent(
            new CustomEvent('td-chatbot-toggle', { detail: { open: isOpen } }),
        );
    }, [isOpen]);

    useEffect(() => {
        return () => {
            if (typingTimerRef.current) {
                clearTimeout(typingTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (!isOpen || !listRef.current) {
            return;
        }
        listRef.current.scrollTop = listRef.current.scrollHeight;
    }, [messages, isTyping, isOpen]);

    useEffect(() => {
        if (!isOpen) {
            return;
        }
        const onKey = (e) => {
            if (e.key === 'Escape') {
                closeChat();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen]);

    const sendMessage = (text) => {
        const clean = String(text || '').trim();
        if (!clean || isTyping) {
            return;
        }
        const userMsg = {
            id: `u-${Date.now()}`,
            sender: 'user',
            text: clean,
            models: [],
        };
        setMessages((prev) => [...prev, userMsg]);
        setInputValue('');
        setIsTyping(true);

        if (typingTimerRef.current) {
            clearTimeout(typingTimerRef.current);
        }

        typingTimerRef.current = setTimeout(() => {
            const reply = buildBotReply(clean, models, lang);
            const botMsg = {
                id: `b-${Date.now() + 1}`,
                sender: 'bot',
                text: reply.text,
                models: reply.models,
            };
            setIsTyping(false);
            setMessages((prev) => [...prev, botMsg]);
            typingTimerRef.current = null;
        }, 650);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        sendMessage(inputValue);
    };

    const quickPrompts = lang === 'id' ? QUICK_PROMPTS_ID : QUICK_PROMPTS_EN;
    const launcherPosClass = liftOnMobile
        ? 'bottom-[138px] right-3.5 sm:bottom-6 sm:right-6'
        : 'bottom-5 right-4 sm:bottom-6 sm:right-6';
    const panelPosClass =
        'inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:right-6 sm:bottom-24';

    return (
        <>
            {/* Mobile Backdrop for easy tap-outside close */}
            <div
                aria-hidden="true"
                onClick={closeChat}
                className={`fixed inset-0 z-40 bg-td-canvas/45 transition-opacity duration-300 sm:hidden ${
                    isOpen
                        ? 'pointer-events-auto opacity-100'
                        : 'pointer-events-none opacity-0'
                }`}
            />

            {/* Compact Rotating 3D CubeBot Launcher (does not widen horizontally) */}
            <div
                className={`fixed z-40 transition-all duration-300 ${launcherPosClass} ${
                    isOpen
                        ? 'pointer-events-none scale-90 opacity-0 sm:pointer-events-auto sm:scale-100 sm:opacity-100'
                        : 'scale-100 opacity-100'
                }`}
            >
                <button
                    type="button"
                    onClick={() => (isOpen ? closeChat() : setIsOpen(true))}
                    aria-expanded={isOpen}
                    aria-label={
                        isOpen
                            ? lang === 'id'
                                ? 'Tutup asisten 3D'
                                : 'Close 3D assistant'
                            : lang === 'id'
                              ? 'Buka asisten 3D'
                              : 'Open 3D assistant'
                    }
                    className="group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl border border-[#458DCC]/45 bg-[#181C24]/95 text-white shadow-[0_16px_38px_-10px_rgba(24,28,36,0.58)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-td-blue-bright hover:shadow-[0_20px_44px_-10px_rgba(69,141,204,0.5)] active:scale-95"
                >
                    <SpinningCube3D />
                </button>
            </div>

            {/* 3D Studio HUD Chat Panel */}
            <div
                role="dialog"
                aria-label="Vexy 3D Assistant"
                aria-hidden={!isOpen}
                className={`fixed z-50 flex max-h-[calc(100dvh-5.5rem)] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white text-td-canvas shadow-[0_24px_64px_-14px_rgba(24,28,36,0.38)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:max-h-[540px] sm:w-[372px] dark:border-td-steel/70 dark:bg-td-recessed dark:text-td-ink ${panelPosClass} ${
                    isOpen
                        ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                        : 'pointer-events-none translate-y-5 scale-95 opacity-0'
                }`}
            >
                {/* Isometric Faceted Studio Header */}
                <div className="relative flex items-center justify-between gap-3 overflow-hidden bg-[#181C24] px-4 py-3 text-white">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-8 -right-6 h-24 w-24 rotate-12 rounded-2xl bg-td-blue-bright/20"
                    />
                    <div className="relative flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#272D39] ring-1 ring-white/10">
                            <CubeBotAvatar size={32} />
                        </div>
                        <div>
                            <h3 className="font-display text-sm font-bold">
                                Vexy 3D
                            </h3>
                            <p className="text-[11px] text-[#9AA6BC]">
                                {lang === 'id'
                                    ? 'Asisten aset & format 3D'
                                    : '3D asset & format assistant'}
                            </p>
                        </div>
                    </div>

                    <div className="relative flex items-center gap-1.5">
                        {messages.length > 1 && (
                            <button
                                type="button"
                                onClick={() => {
                                    if (typingTimerRef.current) {
                                        clearTimeout(typingTimerRef.current);
                                        typingTimerRef.current = null;
                                    }
                                    setIsTyping(false);
                                    setMessages([buildWelcomeMessage(lang)]);
                                }}
                                title={
                                    lang === 'id'
                                        ? 'Mulai ulang chat'
                                        : 'Reset chat'
                                }
                                aria-label={
                                    lang === 'id'
                                        ? 'Mulai ulang chat'
                                        : 'Reset chat'
                                }
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                            >
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5"
                                        stroke="currentColor"
                                        strokeWidth="1.9"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"
                                        stroke="currentColor"
                                        strokeWidth="1.9"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={closeChat}
                            aria-label={
                                lang === 'id' ? 'Tutup chat' : 'Close chat'
                            }
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white/85 transition-colors hover:bg-white/20 hover:text-white"
                        >
                            <svg
                                width="15"
                                height="15"
                                viewBox="0 0 18 18"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"
                                    stroke="currentColor"
                                    strokeWidth="1.9"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Messages Stream (hidden scrollbar UI) */}
                <div
                    ref={listRef}
                    className="td-form-scroll min-h-[180px] flex-1 space-y-3 overflow-x-hidden overflow-y-auto overscroll-contain bg-[#F8FAFD] p-3.5 sm:max-h-[320px] dark:bg-td-canvas/70"
                >
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex flex-col ${
                                msg.sender === 'user'
                                    ? 'items-end'
                                    : 'items-start'
                            }`}
                        >
                            {msg.sender === 'bot' ? (
                                <div className="flex max-w-[92%] items-start gap-2">
                                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#181C24] ring-1 ring-[#DCE4F0] dark:bg-[#272D39] dark:ring-td-steel/50">
                                        <CubeBotAvatar size={22} />
                                    </span>
                                    <div className="rounded-2xl rounded-tl-sm border border-[#DCE4F0] bg-white px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-ink">
                                        {msg.text}
                                    </div>
                                </div>
                            ) : (
                                <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-td-blue-bright px-3.5 py-2.5 text-xs leading-relaxed font-medium whitespace-pre-line text-td-canvas">
                                    {msg.text}
                                </div>
                            )}

                            {msg.models?.length > 0 && (
                                <div
                                    className={`mt-2 w-full max-w-[92%] space-y-1.5 ${
                                        msg.sender === 'bot' ? 'pl-9' : ''
                                    }`}
                                >
                                    {msg.models.map((item) => (
                                        <Link
                                            key={item.id}
                                            href={`/models/${encodeURIComponent(item.id)}`}
                                            className="flex items-center justify-between gap-2.5 rounded-xl border border-[#DCE4F0] bg-white p-2 text-left transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:hover:border-td-blue-bright"
                                        >
                                            <div className="flex min-w-0 items-center gap-2">
                                                <div className="h-9 w-11 shrink-0 overflow-hidden rounded-lg bg-[#EDF2F8] dark:bg-td-canvas">
                                                    {item.previewImage ? (
                                                        <img
                                                            src={
                                                                item.previewImage
                                                            }
                                                            alt=""
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-td-blue dark:text-td-blue-bright">
                                                            {item.formatExt}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-semibold">
                                                        {item.title}
                                                    </p>
                                                    <p className="truncate text-[10px] text-td-steel dark:text-td-text-soft">
                                                        {item.category} &middot;{' '}
                                                        {item.formatExt}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="shrink-0 rounded-md bg-[#EEF5FC] px-2 py-0.5 text-[10px] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                                {item.tier === 'free'
                                                    ? 'Gratis'
                                                    : item.price}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}

                    {isTyping && (
                        <div className="flex items-start gap-2">
                            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#181C24] ring-1 ring-[#DCE4F0] dark:bg-[#272D39] dark:ring-td-steel/50">
                                <CubeBotAvatar size={22} />
                            </span>
                            <div
                                role="status"
                                aria-label={
                                    lang === 'id'
                                        ? 'Vexy sedang mengetik'
                                        : 'Vexy is typing'
                                }
                                className="inline-flex h-9 items-center gap-1.5 rounded-2xl rounded-tl-sm border border-[#DCE4F0] bg-white px-3.5 dark:border-td-surface dark:bg-td-recessed"
                            >
                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-td-blue [animation-delay:0ms] dark:bg-td-blue-bright" />
                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-td-blue [animation-delay:150ms] dark:bg-td-blue-bright" />
                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-td-blue [animation-delay:300ms] dark:bg-td-blue-bright" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Quick Prompt Chips (wrapped cleanly, no scrollbar) */}
                <div className="flex flex-wrap gap-1.5 border-t border-[#EDF2F8] bg-white px-3 py-2 dark:border-td-surface dark:bg-td-recessed">
                    {quickPrompts.map((prompt) => (
                        <button
                            key={prompt}
                            type="button"
                            onClick={() => sendMessage(prompt)}
                            className="cursor-pointer rounded-full border border-[#DCE4F0] bg-[#F7FAFE] px-2.5 py-1 text-[11px] font-medium text-td-steel transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                        >
                            {prompt}
                        </button>
                    ))}
                </div>

                {/* Input Bar */}
                <form
                    onSubmit={handleSubmit}
                    className="flex items-center gap-2 border-t border-[#EDF2F8] bg-white p-2.5 dark:border-td-surface dark:bg-td-recessed"
                >
                    <input
                        ref={inputRef}
                        type="text"
                        enterKeyHint="send"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={
                            lang === 'id'
                                ? 'Tanya model atau format 3D...'
                                : 'Ask about models or formats...'
                        }
                        className="h-10 min-w-0 flex-1 appearance-none rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-3 text-[16px] leading-normal text-td-canvas placeholder:text-[15px] placeholder:text-td-steel focus:border-td-blue focus:outline-none sm:text-sm sm:placeholder:text-sm dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink dark:placeholder:text-td-text-soft"
                    />
                    <button
                        type="submit"
                        aria-label={lang === 'id' ? 'Kirim' : 'Send'}
                        className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright text-td-canvas transition-colors hover:bg-[#5BA3E0] active:scale-95"
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                        >
                            <path
                                d="M4 12L20 4L13 20L11 13L4 12Z"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>
                </form>
            </div>
        </>
    );
}
