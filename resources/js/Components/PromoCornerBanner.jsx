import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export function PromoRobotPet({ className = '' }) {
    return (
        <svg
            width="46"
            height="46"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className={`pointer-events-none drop-shadow-[0_6px_10px_rgba(24,28,36,0.28)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-3 ${className}`}
        >
            {/* Antenna */}
            <path
                d="M32 6V12"
                stroke="#458DCC"
                strokeWidth="2.4"
                strokeLinecap="round"
            />
            <circle cx="32" cy="5.5" r="2.8" fill="#7CC0FF" />

            {/* 3D Isometric Cube Body */}
            <polygon
                points="32,12 52,22 32,32 12,22"
                fill="#458DCC"
                stroke="#7CC0FF"
                strokeWidth="1.2"
                strokeLinejoin="round"
            />
            <polygon
                points="12,22 32,32 32,50 12,40"
                fill="#272D39"
                stroke="#485365"
                strokeWidth="1.2"
                strokeLinejoin="round"
            />
            <polygon
                points="52,22 32,32 32,50 52,40"
                fill="#3680C1"
                stroke="#5BA3E0"
                strokeWidth="1.2"
                strokeLinejoin="round"
            />

            {/* Visor Screen & Cute Glowing Eyes */}
            <polygon
                points="15.5,26.5 29,33.5 29,43 15.5,36"
                fill="#181C24"
                stroke="#458DCC"
                strokeWidth="1"
            />
            <circle cx="19.5" cy="33" r="1.6" fill="#7CC0FF" />
            <circle cx="24.8" cy="35.7" r="1.6" fill="#7CC0FF" />

            {/* Little Robotic Paws Gripping the Card Corner */}
            <rect
                x="15"
                y="45.5"
                width="9"
                height="6.5"
                rx="3"
                fill="#458DCC"
                stroke="#181C24"
                strokeWidth="1.3"
            />
            <rect
                x="39"
                y="45.5"
                width="9"
                height="6.5"
                rx="3"
                fill="#458DCC"
                stroke="#181C24"
                strokeWidth="1.3"
            />
        </svg>
    );
}

export default function PromoCornerBanner({ promo }) {
    const [revealed, setRevealed] = useState(false);
    const [dismissed, setDismissed] = useState(false);
    const [chatOpen, setChatOpen] = useState(() => {
        if (typeof window === 'undefined') {
            return false;
        }
        try {
            return window.sessionStorage.getItem('td_chatbot_open') === '1';
        } catch {
            return false;
        }
    });

    useEffect(() => {
        if (!promo || !promo.is_active) {
            return;
        }
        const timer = setTimeout(() => {
            setRevealed(true);
        }, 20000);
        return () => clearTimeout(timer);
    }, [promo]);

    useEffect(() => {
        const handleToggle = (event) => {
            setChatOpen(Boolean(event?.detail?.open));
        };
        window.addEventListener('td-chatbot-toggle', handleToggle);
        return () =>
            window.removeEventListener('td-chatbot-toggle', handleToggle);
    }, []);

    if (!promo || !promo.is_active || !revealed || dismissed) {
        return null;
    }

    const handleDismiss = () => {
        setDismissed(true);
    };

    const ctaHref = promo.cta_url || '/';
    const isExternal = /^https?:\/\//i.test(ctaHref);

    return (
        <aside
            aria-label="Promosi Website"
            className={`group animate-promo-wave fixed right-24 bottom-[max(1.1rem,env(safe-area-inset-bottom))] left-3 z-40 max-w-[236px] sm:right-auto sm:bottom-6 sm:left-6 sm:w-[228px] sm:max-w-none ${
                chatOpen
                    ? 'pointer-events-none invisible sm:pointer-events-auto sm:visible'
                    : 'visible'
            }`}
        >
            {/* 3D Robot Pet Gripping Top-Right Corner */}
            <div className="pointer-events-none absolute -top-6 right-0 z-30 sm:-top-8 sm:-right-2">
                <PromoRobotPet className="h-9 w-9 sm:h-[46px] sm:w-[46px]" />
            </div>

            {/* Mobile Compact Horizontal 3D Card (< sm) */}
            <div className="relative flex items-center gap-2.5 overflow-hidden rounded-tl-[18px] rounded-tr-md rounded-br-[18px] rounded-bl-md border border-[#DCE4F0] bg-white/95 p-2 pr-8 text-td-canvas shadow-[0_14px_34px_-10px_rgba(24,28,36,0.28)] backdrop-blur-md sm:hidden dark:border-td-steel/70 dark:bg-td-recessed/95 dark:text-td-ink">
                {promo.image_url && (
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#181C24]">
                        <img
                            src={promo.image_url}
                            alt={promo.title}
                            className="h-full w-full object-cover"
                        />
                    </div>
                )}

                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                        {promo.badge && (
                            <span className="shrink-0 rounded-full bg-td-blue-bright px-1.5 py-0.5 text-[8px] font-bold tracking-wide text-td-canvas">
                                {promo.badge}
                            </span>
                        )}
                        <h3 className="truncate font-display text-xs font-bold leading-tight">
                            {promo.title}
                        </h3>
                    </div>

                    {promo.cta_label &&
                        (isExternal ? (
                            <a
                                href={ctaHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-td-blue dark:text-td-blue-bright"
                            >
                                <span className="truncate">
                                    {promo.cta_label}
                                </span>
                                <span aria-hidden="true">&rarr;</span>
                            </a>
                        ) : (
                            <Link
                                href={ctaHref}
                                className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-td-blue dark:text-td-blue-bright"
                            >
                                <span className="truncate">
                                    {promo.cta_label}
                                </span>
                                <span aria-hidden="true">&rarr;</span>
                            </Link>
                        ))}
                </div>

                <button
                    type="button"
                    onClick={handleDismiss}
                    aria-label="Tutup promosi"
                    className="absolute top-1.5 right-1.5 z-20 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-[#181C24]/10 text-td-steel transition-colors hover:bg-[#181C24]/20 dark:bg-white/10 dark:text-td-text-soft"
                >
                    <svg
                        width="11"
                        height="11"
                        viewBox="0 0 18 18"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"
                            stroke="currentColor"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                        />
                    </svg>
                </button>
            </div>

            {/* Desktop Vertical Chamfered 3D Promo Card (>= sm) */}
            <div className="relative hidden overflow-hidden rounded-tl-[24px] rounded-tr-lg rounded-br-[24px] rounded-bl-lg border border-[#DCE4F0] bg-white/95 text-td-canvas shadow-[0_14px_34px_-10px_rgba(24,28,36,0.28)] backdrop-blur-md transition-transform duration-300 group-hover:-translate-y-0.5 sm:block dark:border-td-steel/70 dark:bg-td-recessed/95 dark:text-td-ink">
                <button
                    type="button"
                    onClick={handleDismiss}
                    aria-label="Tutup promosi"
                    className="absolute top-2 right-9 z-20 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-[#181C24]/70 text-white backdrop-blur-xs transition-colors hover:bg-[#181C24]"
                >
                    <svg
                        width="11"
                        height="11"
                        viewBox="0 0 18 18"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"
                            stroke="currentColor"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                        />
                    </svg>
                </button>

                {promo.image_url && (
                    <div
                        className="relative aspect-[16/10] w-full overflow-hidden bg-[#181C24]"
                        style={{
                            clipPath: 'polygon(0 0, 100% 0, 100% 84%, 0 100%)',
                        }}
                    >
                        <img
                            src={promo.image_url}
                            alt={promo.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {promo.badge && (
                            <span className="absolute top-2 left-2.5 rounded-full bg-td-blue-bright px-2 py-0.5 text-[9px] font-bold tracking-wide text-td-canvas shadow-xs">
                                {promo.badge}
                            </span>
                        )}
                    </div>
                )}

                <div className="px-3 pt-2 pb-3">
                    {!promo.image_url && promo.badge && (
                        <span className="mb-1 inline-block rounded-full bg-[#EEF5FC] px-2 py-0.5 text-[9px] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                            {promo.badge}
                        </span>
                    )}

                    <h3 className="line-clamp-1 pr-5 font-display text-xs font-bold leading-snug">
                        {promo.title}
                    </h3>

                    {promo.description && (
                        <p className="mt-0.5 line-clamp-2 text-[10px] leading-relaxed text-td-steel dark:text-td-text-soft">
                            {promo.description}
                        </p>
                    )}

                    {promo.cta_label &&
                        (isExternal ? (
                            <a
                                href={ctaHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2.5 inline-flex h-7 w-full items-center justify-center gap-1 rounded-full bg-td-blue-bright px-3 text-[11px] font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                            >
                                <span>{promo.cta_label}</span>
                                <span aria-hidden="true">&rarr;</span>
                            </a>
                        ) : (
                            <Link
                                href={ctaHref}
                                className="mt-2.5 inline-flex h-7 w-full items-center justify-center gap-1 rounded-full bg-td-blue-bright px-3 text-[11px] font-semibold text-td-canvas transition-colors hover:bg-[#5BA3E0]"
                            >
                                <span>{promo.cta_label}</span>
                                <span aria-hidden="true">&rarr;</span>
                            </Link>
                        ))}
                </div>
            </div>
        </aside>
    );
}
