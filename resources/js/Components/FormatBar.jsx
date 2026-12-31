const FORMAT_ITEMS = [
    { id: 'blend', label: '.blend' },
    { id: 'glb', label: '.glb' },
    { id: 'gltf', label: '.gltf' },
    { id: 'fbx', label: '.fbx' },
    { id: 'obj', label: '.obj' },
    { id: 'stl', label: '.stl' },
    { id: 'png', label: '.png' },
];

function FormatIcon({ id }) {
    switch (id) {
        case 'blend':
            return (
                <svg
                    width="32"
                    height="32"
                    viewBox="0 0 32 32"
                    fill="none"
                    aria-hidden="true"
                >
                    <circle
                        cx="17.5"
                        cy="18"
                        r="7.5"
                        stroke="currentColor"
                        strokeWidth="2.2"
                    />
                    <circle cx="17.5" cy="18" r="2.8" fill="currentColor" />
                    <path
                        d="M9.5 11.5L17.5 10.5M6 18H10.5M11.5 23L7.5 26.5"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                    />
                </svg>
            );
        case 'glb':
            return (
                <svg
                    width="32"
                    height="32"
                    viewBox="0 0 32 32"
                    fill="none"
                    aria-hidden="true"
                >
                    <polygon
                        points="16,4.5 26,10.2 26,21.8 16,27.5 6,21.8 6,10.2"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M6 10.2L16 16L26 10.2M16 16V27.5"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                    <circle cx="16" cy="16" r="2.2" fill="currentColor" />
                </svg>
            );
        case 'gltf':
            return (
                <svg
                    width="32"
                    height="32"
                    viewBox="0 0 32 32"
                    fill="none"
                    aria-hidden="true"
                >
                    <circle
                        cx="16"
                        cy="8"
                        r="3"
                        stroke="currentColor"
                        strokeWidth="2.1"
                    />
                    <circle
                        cx="8"
                        cy="22"
                        r="3"
                        stroke="currentColor"
                        strokeWidth="2.1"
                    />
                    <circle
                        cx="24"
                        cy="22"
                        r="3"
                        stroke="currentColor"
                        strokeWidth="2.1"
                    />
                    <path
                        d="M14.2 10.5L9.8 19.3M17.8 10.5L22.2 19.3M11 22H21"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                    />
                </svg>
            );
        case 'fbx':
            return (
                <svg
                    width="32"
                    height="32"
                    viewBox="0 0 32 32"
                    fill="none"
                    aria-hidden="true"
                >
                    <circle cx="16" cy="7.5" r="2.5" fill="currentColor" />
                    <path
                        d="M16 10V18.5M10 13.5H22M16 18.5L10.5 26M16 18.5L21.5 26"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            );
        case 'obj':
            return (
                <svg
                    width="32"
                    height="32"
                    viewBox="0 0 32 32"
                    fill="none"
                    aria-hidden="true"
                >
                    <polygon
                        points="16,5 26,23 6,23"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M16 5L16 23M11 14H21"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                    />
                </svg>
            );
        case 'stl':
            return (
                <svg
                    width="32"
                    height="32"
                    viewBox="0 0 32 32"
                    fill="none"
                    aria-hidden="true"
                >
                    <path
                        d="M7 24.5H25M9.5 20.5L16 7L22.5 20.5H9.5Z"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M12.5 16H19.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                </svg>
            );
        case 'png':
        default:
            return (
                <svg
                    width="32"
                    height="32"
                    viewBox="0 0 32 32"
                    fill="none"
                    aria-hidden="true"
                >
                    <rect
                        x="5.5"
                        y="6.5"
                        width="21"
                        height="19"
                        rx="3.5"
                        stroke="currentColor"
                        strokeWidth="2.1"
                    />
                    <circle cx="11.5" cy="12.5" r="2" fill="currentColor" />
                    <path
                        d="M7.5 22L13.5 16.5L17.5 20L21 16L24.5 22"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            );
    }
}

export default function FormatBar({
    activeFormat,
    onSelectFormat,
    formatCounts = {},
}) {
    return (
        <section
            id="format-katalog"
            aria-label="Filter format model 3D"
            className="border-b border-[#DCE4F0] bg-white transition-colors duration-300 dark:border-td-surface dark:bg-td-recessed"
        >
            <div className="mx-auto max-w-[1480px] px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
                <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:gap-2.5 sm:overflow-visible sm:px-0 sm:pb-0">
                    {FORMAT_ITEMS.map((item) => {
                        const isActive = activeFormat === item.label;
                        const count = Number(formatCounts?.[item.id] ?? 0);
                        return (
                            <li
                                key={item.id}
                                className="shrink-0 snap-start sm:shrink"
                            >
                                <button
                                    type="button"
                                    onClick={() =>
                                        onSelectFormat(
                                            isActive ? '' : item.label,
                                        )
                                    }
                                    aria-pressed={isActive}
                                    className={`relative flex min-h-[82px] min-w-[92px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-3.5 py-3 text-center transition-all duration-200 active:scale-95 sm:min-h-[88px] sm:min-w-[108px] ${
                                        isActive
                                            ? 'border-td-blue bg-[#EEF5FC] text-td-blue shadow-xs dark:border-td-blue-bright dark:bg-td-surface dark:text-td-blue-bright'
                                            : 'border-transparent text-td-surface hover:-translate-y-0.5 hover:border-[#C5D3E6] hover:bg-[#F4F7FB] hover:text-td-blue dark:text-td-text dark:hover:border-td-steel dark:hover:bg-td-surface/70 dark:hover:text-td-ink'
                                    }`}
                                >
                                    {count > 0 && (
                                        <span
                                            className={`absolute top-1.5 right-1.5 rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold ${
                                                isActive
                                                    ? 'bg-td-blue text-white dark:bg-td-blue-bright dark:text-td-canvas'
                                                    : 'bg-[#EEF4FB] text-td-steel dark:bg-td-canvas dark:text-td-text-soft'
                                            }`}
                                        >
                                            {count}
                                        </span>
                                    )}
                                    <FormatIcon id={item.id} />
                                    <span className="text-xs leading-tight font-semibold tracking-wide text-td-canvas dark:text-td-ink">
                                        {item.label}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
