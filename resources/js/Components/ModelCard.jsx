import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '../hooks/useCart';
import { flyToCart } from '../utils/flyToCart';

function MarqueeTitle({ text }) {
    const containerRef = useRef(null);
    const textRef = useRef(null);
    const [overflowPx, setOverflowPx] = useState(0);

    useEffect(() => {
        const container = containerRef.current;
        const textEl = textRef.current;
        if (!container || !textEl) {
            return;
        }

        const measure = () => {
            const diff = Math.ceil(textEl.scrollWidth - container.clientWidth);
            setOverflowPx(diff > 3 ? diff + 6 : 0);
        };

        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(container);
        return () => ro.disconnect();
    }, [text]);

    const durationSec = Math.max(7, Math.min(18, 5 + overflowPx / 18));

    return (
        <h3
            ref={containerRef}
            title={text}
            className="mt-1 overflow-hidden whitespace-nowrap text-[13px] leading-snug font-bold text-td-canvas transition-colors duration-200 group-hover:text-td-blue sm:text-base dark:text-td-ink dark:group-hover:text-td-blue-bright"
            style={
                overflowPx > 0
                    ? {
                          maskImage:
                              'linear-gradient(to right, black 0%, black 90%, transparent 100%)',
                          WebkitMaskImage:
                              'linear-gradient(to right, black 0%, black 90%, transparent 100%)',
                      }
                    : undefined
            }
        >
            <span
                ref={textRef}
                className={overflowPx > 0 ? 'td-title-marquee' : 'inline-block'}
                style={
                    overflowPx > 0
                        ? {
                              '--td-marquee-dist': `-${overflowPx}px`,
                              '--td-marquee-duration': `${durationSec.toFixed(1)}s`,
                          }
                        : undefined
                }
            >
                {text}
            </span>
        </h3>
    );
}

function StarIcon({ filled = true, size = 12 }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={filled ? 'currentColor' : 'none'}
            aria-hidden="true"
        >
            <path
                d="M12 2.75l2.83 5.74 6.34.92-4.58 4.47 1.08 6.31L12 17.2l-5.67 2.99 1.08-6.31L2.83 9.41l6.34-.92L12 2.75Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function CartIcon({ filled = false }) {
    return (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill={filled ? 'currentColor' : 'none'}
            aria-hidden="true"
        >
            <path
                d="M3.5 4.5h2.2l2.1 9.8a1.5 1.5 0 0 0 1.47 1.18h8.18a1.5 1.5 0 0 0 1.46-1.15l1.39-5.83H6.8"
                stroke="currentColor"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="10" cy="19.5" r="1.4" fill="currentColor" />
            <circle cx="17.5" cy="19.5" r="1.4" fill="currentColor" />
        </svg>
    );
}

function CartCheckBadge() {
    return (
        <span
            aria-hidden="true"
            className="animate-td-check-pop absolute -top-1 -right-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs ring-2 ring-white dark:ring-td-recessed"
        >
            <svg width="9" height="9" viewBox="0 0 16 16" fill="none">
                <path
                    d="M3.5 8.5L6.5 11.5L12.5 4.5"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-td-check-draw"
                />
            </svg>
        </span>
    );
}

function DownloadIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M12 4v11m0 0-4-4m4 4 4-4M5 19.5h14"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function ModelCard({
    model,
    lang = 'id',
    isLoggedIn = false,
    onRequireAuth,
}) {
    const { auth } = usePage().props;
    const loggedIn = Boolean(isLoggedIn || auth?.user);
    const { addToCart, removeFromCart, isInCart } = useCart();
    const inCart = loggedIn && isInCart(model.id);

    const isFree = model.tier === 'free';
    const modelFiles = Array.isArray(model.files) ? model.files : [];
    const filesCount = Number(model.files_count ?? modelFiles.length) || 1;
    const hasMultipleFiles = filesCount > 1;
    const packageLabel = hasMultipleFiles
        ? `${filesCount} ${lang === 'id' ? 'File' : 'Files'}`
        : '3D';
    const rawFormats =
        Array.isArray(model.formats_list) && model.formats_list.length > 0
            ? model.formats_list
            : modelFiles.length > 0
              ? modelFiles.map((f) => f.formatExt || f.ext)
              : [model.formatExt].filter(Boolean);
    const availableFormats = Array.from(
        new Set(
            rawFormats
                .map((fmt) =>
                    String(fmt || '')
                        .replace(/^\./, '')
                        .trim()
                        .toUpperCase(),
                )
                .filter(Boolean),
        ),
    );
    const visibleFormats = availableFormats.slice(0, 5);
    const extraFormatsCount = Math.max(0, availableFormats.length - 5);

    const handleCartClick = (event) => {
        if (!loggedIn) {
            if (onRequireAuth) {
                onRequireAuth(model, 'cart');
            } else {
                router.visit('/login');
            }
            return;
        }
        if (inCart) {
            removeFromCart(model.id);
            return;
        }
        flyToCart(event.currentTarget);
        addToCart(model);
    };

    const cartTitle = !loggedIn
        ? lang === 'id'
            ? 'Masuk untuk menambah ke keranjang'
            : 'Sign in to add to cart'
        : inCart
          ? lang === 'id'
              ? 'Hapus dari keranjang'
              : 'Remove from cart'
          : lang === 'id'
            ? 'Tambah ke keranjang'
            : 'Add to cart';

    return (
        <article className="group relative flex flex-col overflow-hidden rounded-none border border-[#DCE4F0] bg-white transition-all duration-200 ease-out hover:-translate-y-1 hover:border-td-blue/60 hover:shadow-[0_12px_28px_-10px_rgba(24,28,36,0.14)] active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-td-surface dark:bg-td-recessed dark:hover:border-td-blue-bright/60 dark:hover:shadow-[0_14px_32px_-10px_rgba(0,0,0,0.45)]">
            {/* 3D Preview Frame */}
            <div className="relative aspect-square w-full overflow-hidden border-b border-[#DCE4F0] bg-[#EDF2F8] transition-colors duration-200 group-hover:bg-[#E7EEF7] dark:border-td-surface dark:bg-td-canvas dark:group-hover:bg-[#151920]">
                {model.previewImage ? (
                    <img
                        src={model.previewImage}
                        alt={model.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center px-3 pt-6 pb-3 text-center sm:p-4 sm:pt-7">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-dashed border-[#B7C6DA] text-td-steel/70 transition-all duration-200 group-hover:scale-105 group-hover:border-td-blue/50 group-hover:text-td-blue sm:h-12 sm:w-12 dark:border-td-steel dark:text-td-text-soft dark:group-hover:border-td-blue-bright/60 dark:group-hover:text-td-blue-bright">
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                                className="sm:h-5 sm:w-5"
                            >
                                <polygon
                                    points="12,3 20.5,7.8 20.5,16.2 12,21 3.5,16.2 3.5,7.8"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M3.5 7.8L12 12.5L20.5 7.8M12 12.5V21"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </div>
                        <span className="mt-1.5 text-[10px] font-medium tracking-wide text-td-steel/80 sm:mt-2 sm:text-[11px] dark:text-td-text-soft">
                            [3D Preview]
                        </span>
                    </div>
                )}

                {/* Top badges row: asset package/3D badge on left, tier/price on right */}
                <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex items-center justify-between gap-1.5 sm:inset-x-3 sm:top-3">
                    <span className="inline-flex items-center gap-1 truncate rounded-none border border-[#DCE4F0] bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-td-canvas backdrop-blur-xs sm:px-2.5 sm:py-1 sm:text-[11px] dark:border-td-steel/60 dark:bg-td-surface/90 dark:text-td-ink">
                        <svg
                            width="11"
                            height="11"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                            className="shrink-0 text-td-blue dark:text-td-blue-bright"
                        >
                            {hasMultipleFiles ? (
                                <>
                                    <path
                                        d="M12 3L3 7.5L12 12L21 7.5L12 3Z"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M3 12L12 16.5L21 12"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M3 16.5L12 21L21 16.5"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </>
                            ) : (
                                <>
                                    <polygon
                                        points="12,3 20.5,7.8 20.5,16.2 12,21 3.5,16.2 3.5,7.8"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M3.5 7.8L12 12.5L20.5 7.8M12 12.5V21"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinejoin="round"
                                    />
                                </>
                            )}
                        </svg>
                        <span>{packageLabel}</span>
                    </span>

                    <span
                        className={`shrink-0 rounded-none px-1.5 py-0.5 text-[10px] font-bold sm:px-2.5 sm:py-1 sm:text-[11px] ${
                            isFree
                                ? 'border border-[#DCE4F0] bg-white/90 text-td-canvas dark:border-td-steel/60 dark:bg-td-surface/90 dark:text-td-ink'
                                : 'bg-td-blue-bright text-td-canvas'
                        }`}
                    >
                        {isFree
                            ? lang === 'id'
                                ? 'Gratis'
                                : 'Free'
                            : model.price}
                    </span>
                </div>

                {/* Clean Quick View pill on desktop hover */}
                <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-10 hidden justify-center sm:flex">
                    <Link
                        href={`/models/${model.id}`}
                        className="pointer-events-auto inline-flex translate-y-2 cursor-pointer items-center gap-1.5 rounded-none border border-[#C5D3E6] bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold text-td-canvas opacity-0 shadow-sm backdrop-blur-xs transition-all duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 hover:border-td-blue hover:text-td-blue dark:border-td-steel dark:bg-td-surface/95 dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                    >
                        <span>
                            {lang === 'id' ? 'Lihat Cepat' : 'Quick View'}
                        </span>
                    </Link>
                </div>
            </div>

            {/* Card Body */}
            <div className="relative z-20 flex flex-1 flex-col justify-between p-2.5 sm:p-3">
                <div>
                    <div className="flex items-center justify-between gap-1.5">
                        <p className="truncate text-[10px] font-semibold tracking-wide text-td-blue uppercase sm:text-[11px] dark:text-td-blue-bright">
                            {model.category}
                        </p>
                        <div className="flex shrink-0 items-center gap-2">
                            {(() => {
                                const ratingCount = Number(model.ratingCount ?? 0);
                                const ratingValue =
                                    ratingCount > 0
                                        ? Number(model.ratingAvg ?? 0).toFixed(1)
                                        : '0.0';
                                return (
                                    <span
                                        className={`inline-flex items-center gap-0.5 text-[10px] font-semibold sm:text-xs ${
                                            ratingCount > 0
                                                ? 'text-amber-500 dark:text-amber-400'
                                                : 'text-td-steel dark:text-td-text-soft'
                                        }`}
                                        title={
                                            ratingCount > 0
                                                ? lang === 'id'
                                                    ? `Rating ${ratingValue} (${ratingCount} ulasan)`
                                                    : `Rating ${ratingValue} (${ratingCount} reviews)`
                                                : lang === 'id'
                                                  ? 'Belum ada ulasan'
                                                  : 'No reviews yet'
                                        }
                                    >
                                        <StarIcon
                                            filled={ratingCount > 0}
                                            size={11}
                                        />
                                        <span
                                            className={
                                                ratingCount > 0
                                                    ? 'text-td-canvas dark:text-td-ink'
                                                    : 'text-td-steel dark:text-td-text-soft'
                                            }
                                        >
                                            {ratingValue}
                                        </span>
                                    </span>
                                );
                            })()}
                            <span
                                className="inline-flex items-center gap-1 text-[10px] font-medium text-td-steel sm:text-xs dark:text-td-text-soft"
                                title={
                                    lang === 'id'
                                        ? `${model.downloads} kali diunduh`
                                        : `${model.downloads} downloads`
                                }
                            >
                                <DownloadIcon />
                                <span>{model.downloads}</span>
                            </span>
                        </div>
                    </div>

                    <Link href={`/models/${model.id}`} className="block">
                        <MarqueeTitle text={model.title} />
                    </Link>
                    {model.fileSize && (
                        <p className="mt-0.5 text-[10px] font-medium text-td-steel sm:text-xs dark:text-td-text-soft">
                            {filesCount}{' '}
                            {lang === 'id'
                                ? 'File'
                                : filesCount === 1
                                  ? 'File'
                                  : 'Files'}{' '}
                            &middot; {model.fileSize}
                        </p>
                    )}
                    {visibleFormats.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1">
                            {visibleFormats.map((fmt) => (
                                <span
                                    key={fmt}
                                    className="rounded-none border border-[#E2E8F0] bg-[#F4F7FB] px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-td-steel uppercase sm:text-[10px] dark:border-td-surface dark:bg-td-canvas/70 dark:text-td-text-soft"
                                >
                                    {fmt}
                                </span>
                            ))}
                            {extraFormatsCount > 0 && (
                                <span className="rounded-none border border-[#E2E8F0] bg-[#F4F7FB] px-1.5 py-0.5 text-[9px] font-bold text-td-blue sm:text-[10px] dark:border-td-surface dark:bg-td-canvas/70 dark:text-td-blue-bright">
                                    +{extraFormatsCount}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-[#EDF2F8] pt-2 sm:mt-2.5 sm:gap-2 sm:pt-2.5 dark:border-td-surface">
                    <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
                        <span
                            aria-hidden="true"
                            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6EEF8] text-[9px] font-bold text-td-canvas transition-colors duration-200 group-hover:bg-td-blue-bright/20 group-hover:text-td-blue sm:h-7 sm:w-7 sm:text-[11px] dark:bg-td-surface dark:text-td-ink dark:group-hover:bg-td-blue/25 dark:group-hover:text-td-blue-bright"
                        >
                            {model.authorInitial}
                        </span>
                        <span className="truncate text-[11px] font-medium text-td-steel sm:text-xs dark:text-td-text">
                            {model.author}
                        </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                        <button
                            type="button"
                            onClick={handleCartClick}
                            title={cartTitle}
                            aria-label={cartTitle}
                            aria-pressed={loggedIn ? inCart : undefined}
                            className={`relative inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-none border transition-all duration-200 active:scale-95 sm:h-9 sm:w-9 ${
                                inCart
                                    ? 'border-emerald-500/70 bg-emerald-50 text-emerald-600 dark:border-emerald-400/60 dark:bg-emerald-500/15 dark:text-emerald-400'
                                    : 'border-[#C5D3E6] bg-[#F4F7FB] text-td-steel hover:border-td-blue hover:text-td-blue dark:border-td-steel dark:bg-td-surface dark:text-td-text dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright'
                            }`}
                        >
                            <CartIcon filled={inCart} />
                            {inCart && <CartCheckBadge />}
                        </button>

                        <Link
                            href={`/models/${model.id}`}
                            className="inline-flex h-7 cursor-pointer items-center rounded-none border border-[#C5D3E6] bg-[#F4F7FB] px-2 text-[11px] font-semibold text-td-canvas transition-all duration-200 group-hover:border-td-blue/50 hover:border-td-blue-bright hover:bg-td-blue-bright hover:text-td-canvas active:scale-95 sm:h-9 sm:px-3 sm:text-xs dark:border-td-steel dark:bg-td-surface dark:text-td-ink dark:group-hover:border-td-blue-bright/50 dark:hover:border-td-blue-bright dark:hover:bg-td-blue-bright dark:hover:text-td-canvas"
                        >
                            {lang === 'id' ? 'Detail' : 'Details'}
                        </Link>
                    </div>
                </div>
            </div>
        </article>
    );
}
