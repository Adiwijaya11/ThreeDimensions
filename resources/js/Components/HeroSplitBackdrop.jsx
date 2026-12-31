export default function HeroSplitBackdrop() {
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
            <svg
                viewBox="0 0 1440 560"
                preserveAspectRatio="xMidYMid slice"
                className="h-full w-full"
            >
                <defs>
                    <linearGradient id="lightWallGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#9BA7BD" />
                        <stop offset="100%" stopColor="#79808F" />
                    </linearGradient>
                    <linearGradient id="lightAwningBlue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#458DCC" />
                        <stop offset="100%" stopColor="#3680C1" />
                    </linearGradient>
                    <linearGradient id="lightFloorGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#9AA6BC" />
                        <stop offset="100%" stopColor="#79808F" />
                    </linearGradient>
                    <linearGradient id="clayRightGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#D7E0EC" />
                        <stop offset="100%" stopColor="#9BA7BD" />
                    </linearGradient>
                    <clipPath id="clipLeft">
                        <rect x="0" y="0" width="720" height="560" />
                    </clipPath>
                    <clipPath id="clipRight">
                        <rect x="720" y="0" width="720" height="560" />
                    </clipPath>
                </defs>

                {/* LEFT HALF: BRIGHT SHADED 3D ARCHITECTURAL SCENE (BLUE & SLATE) */}
                <g clipPath="url(#clipLeft)">
                    <rect x="0" y="0" width="720" height="470" fill="url(#lightWallGrad)" />
                    <rect x="0" y="470" width="720" height="90" fill="url(#lightFloorGrad)" />
                    <line x1="0" y1="470" x2="720" y2="470" stroke="#485365" strokeWidth="2" />

                    {[60, 210, 360, 510, 650].map((x) => (
                        <g key={`pilaster-l-${x}`}>
                            <rect x={x} y="0" width="24" height="220" fill="#B9C5D9" />
                            <rect x={x + 24} y="0" width="8" height="220" fill="#535B69" opacity="0.35" />
                        </g>
                    ))}

                    {[105, 255, 405, 555].map((x) => (
                        <g key={`win-l-${x}`}>
                            <rect x={x} y="28" width="82" height="122" rx="4" fill="#272D39" stroke="#F4F7FB" strokeWidth="3" />
                            <rect x={x + 8} y="36" width="66" height="106" fill="#458DCC" opacity="0.55" />
                            <line x1={x + 41} y1="36" x2={x + 41} y2="142" stroke="#F4F7FB" strokeWidth="3" />
                            <line x1={x + 8} y1="88" x2={x + 74} y2="88" stroke="#F4F7FB" strokeWidth="3" />
                            <rect x={x - 8} y="150" width="98" height="10" fill="#DCE4F0" />
                        </g>
                    ))}

                    <rect x="0" y="186" width="720" height="16" fill="#DCE4F0" />
                    <rect x="0" y="202" width="720" height="8" fill="#485365" opacity="0.4" />

                    {/* Striped blue & white studio awning */}
                    <g>
                        <polygon points="160,218 660,218 690,278 130,278" fill="url(#lightAwningBlue)" />
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                            <polygon
                                key={`stripe-${i}`}
                                points={`${160 + i * 50},218 ${185 + i * 50},218 ${158 + i * 56},278 ${130 + i * 56},278`}
                                fill={i % 2 === 0 ? '#FFFFFF' : '#3680C1'}
                                opacity={i % 2 === 0 ? '0.8' : '0.92'}
                            />
                        ))}
                        <rect x="130" y="278" width="560" height="12" fill="#272D39" opacity="0.35" />
                    </g>

                    {/* Lower storefront */}
                    <rect x="170" y="290" width="210" height="180" fill="#485365" stroke="#DCE4F0" strokeWidth="4" />
                    <rect x="186" y="306" width="178" height="114" fill="#9BA7BD" opacity="0.55" />
                    <rect x="194" y="366" width="52" height="44" fill="#458DCC" />
                    <rect x="256" y="354" width="46" height="56" fill="#3680C1" />
                    <rect x="310" y="374" width="44" height="36" fill="#F4F7FB" opacity="0.85" />

                    {/* Blue studio doorway */}
                    <rect x="420" y="290" width="116" height="180" fill="#3680C1" stroke="#F4F7FB" strokeWidth="3" />
                    <rect x="436" y="308" width="84" height="78" fill="#DCE4F0" opacity="0.65" />
                    <rect x="436" y="402" width="84" height="52" fill="#458DCC" />

                    <rect x="568" y="300" width="152" height="170" fill="#535B69" stroke="#DCE4F0" strokeWidth="3" />
                    <rect x="586" y="322" width="116" height="90" fill="#458DCC" opacity="0.35" />
                </g>

                {/* RIGHT HALF: LIGHT CLAY & CRISP WIREFRAME TOPOLOGY MESH */}
                <g clipPath="url(#clipRight)">
                    <rect x="720" y="0" width="720" height="470" fill="url(#clayRightGrad)" />
                    <rect x="720" y="470" width="720" height="90" fill="#9AA6BC" />

                    <g stroke="#485365" strokeWidth="1" fill="none" opacity="0.72">
                        {[766, 906, 1056, 1206, 1356].map((x) => (
                            <g key={`pilaster-r-${x}`}>
                                <rect x={x} y="0" width="24" height="220" />
                                <line x1={x} y1="0" x2={x + 24} y2="220" />
                                <line x1={x + 24} y1="0" x2={x} y2="220" />
                            </g>
                        ))}

                        {[803, 953, 1103, 1253].map((x) => (
                            <g key={`win-r-${x}`}>
                                <rect x={x} y="28" width="82" height="122" />
                                <rect x={x + 8} y="36" width="66" height="106" />
                                <line x1={x + 41} y1="36" x2={x + 41} y2="142" />
                                <line x1={x + 8} y1="88" x2={x + 74} y2="88" />
                                <line x1={x + 8} y1="36" x2={x + 74} y2="142" opacity="0.45" />
                                <rect x={x - 8} y="150" width="98" height="10" />
                            </g>
                        ))}

                        <rect x="720" y="186" width="720" height="16" />
                        <line x1="720" y1="194" x2="1440" y2="194" />

                        <polygon points="750,218 1280,218 1310,278 720,278" />
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                            <g key={`wire-aw-${i}`}>
                                <line x1={750 + i * 53} y1="218" x2={720 + i * 59} y2="278" />
                                <line x1={750 + i * 53} y1="218" x2={779 + i * 59} y2="278" opacity="0.4" />
                            </g>
                        ))}

                        <rect x="720" y="300" width="152" height="170" />
                        <line x1="720" y1="300" x2="872" y2="470" opacity="0.4" />

                        <rect x="904" y="290" width="116" height="180" />
                        <rect x="920" y="308" width="84" height="78" />
                        <rect x="920" y="402" width="84" height="52" />
                        <line x1="920" y1="308" x2="1004" y2="386" opacity="0.45" />

                        <rect x="1060" y="290" width="210" height="180" />
                        <rect x="1076" y="306" width="178" height="114" />
                        <rect x="1084" y="366" width="52" height="44" />
                        <rect x="1146" y="354" width="46" height="56" />
                        <rect x="1200" y="374" width="44" height="36" />
                        <line x1="1076" y1="306" x2="1254" y2="420" opacity="0.4" />

                        <line x1="720" y1="470" x2="1440" y2="470" />
                        <line x1="720" y1="505" x2="1440" y2="505" opacity="0.55" />
                        <line x1="720" y1="540" x2="1440" y2="540" opacity="0.4" />
                        {[760, 860, 960, 1060, 1160, 1260, 1360].map((x) => (
                            <line key={`floor-r-${x}`} x1={x} y1="470" x2={x + 40} y2="560" opacity="0.5" />
                        ))}
                    </g>
                </g>

                {/* Center split line */}
                <line x1="720" y1="0" x2="720" y2="560" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.65" />
            </svg>

            {/* Clean slate-blue readability veil in Light Mode, deeper slate veil in Dark Mode */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#272D39]/55 via-[#3680C1]/35 to-[#272D39]/55 transition-colors duration-300 dark:from-td-canvas/85 dark:via-td-canvas/65 dark:to-td-canvas/90" />
        </div>
    );
}
