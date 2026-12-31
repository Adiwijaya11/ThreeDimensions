<!DOCTYPE html>
<html lang="id" class="dark">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex, nofollow" />
        <title>404 - Halaman Tidak Ditemukan | {{ config('app.name', 'ThreeDimensions') }}</title>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="preconnect" href="https://fonts.bunny.net" crossorigin />
        <link
            href="https://fonts.bunny.net/css?family=plus-jakarta-sans:400,500,600,700|sora:600,700,800&display=swap"
            rel="stylesheet"
        />
        <style>
            :root {
                --bg-deep: #070b14;
                --bg-surface: #0d1526;
                --bg-panel: rgba(15, 23, 42, 0.72);
                --border-subtle: rgba(148, 163, 184, 0.16);
                --border-accent: rgba(108, 180, 238, 0.35);
                --ink: #f8fafc;
                --ink-muted: #94a3b8;
                --accent: #6cb4ee;
                --accent-hover: #53a2e4;
            }

            * {
                box-sizing: border-box;
                margin: 0;
                padding: 0;
            }

            html,
            body {
                min-height: 100dvh;
                background: var(--bg-deep);
                color: var(--ink);
                font-family: 'Plus Jakarta Sans', 'Segoe UI', system-ui, -apple-system, sans-serif;
                -webkit-font-smoothing: antialiased;
                overflow-x: hidden;
            }

            /* Studio Atmospheric Background */
            .scene-bg {
                position: fixed;
                inset: 0;
                z-index: 0;
                overflow: hidden;
                pointer-events: none;
                background:
                    radial-gradient(60% 48% at 18% 12%, rgba(56, 189, 248, 0.16) 0%, rgba(56, 189, 248, 0) 70%),
                    radial-gradient(52% 45% at 84% 78%, rgba(37, 99, 235, 0.18) 0%, rgba(37, 99, 235, 0) 72%),
                    radial-gradient(40% 35% at 52% 48%, rgba(15, 23, 42, 0.65) 0%, rgba(7, 11, 20, 0.96) 100%),
                    var(--bg-deep);
            }

            /* Subtle Dot Matrix */
            .scene-dots {
                position: absolute;
                inset: 0;
                background-image: radial-gradient(rgba(148, 163, 184, 0.14) 1px, transparent 1px);
                background-size: 28px 28px;
                mask-image: radial-gradient(ellipse 80% 65% at 50% 45%, #000 35%, transparent 100%);
                -webkit-mask-image: radial-gradient(ellipse 80% 65% at 50% 45%, #000 35%, transparent 100%);
            }

            /* 3D Perspective Studio Floor Grid */
            .scene-grid {
                position: absolute;
                left: -25%;
                right: -25%;
                bottom: -18%;
                height: 58vh;
                background-image:
                    linear-gradient(to right, rgba(108, 180, 238, 0.12) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(108, 180, 238, 0.12) 1px, transparent 1px);
                background-size: 56px 56px;
                transform: perspective(680px) rotateX(68deg);
                transform-origin: center bottom;
                mask-image: linear-gradient(to top, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.28) 55%, transparent 95%);
                -webkit-mask-image: linear-gradient(to top, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.28) 55%, transparent 95%);
            }

            .shell {
                position: relative;
                z-index: 1;
                min-height: 100dvh;
                display: flex;
                flex-direction: column;
                max-width: 1240px;
                margin: 0 auto;
                padding: 24px 20px 36px;
            }

            /* Minimal Top Header */
            .topbar {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 16px;
                padding-bottom: 16px;
            }

            .brand {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                color: var(--ink);
                text-decoration: none;
                font-family: 'Sora', sans-serif;
                font-weight: 700;
                font-size: 15px;
                letter-spacing: -0.02em;
            }

            .brand-mark {
                width: 34px;
                height: 34px;
                border-radius: 10px;
                border: 1px solid var(--border-accent);
                background: linear-gradient(145deg, rgba(108, 180, 238, 0.2), rgba(37, 99, 235, 0.12));
                display: inline-flex;
                align-items: center;
                justify-content: center;
            }

            .top-links {
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .top-link {
                color: var(--ink-muted);
                text-decoration: none;
                font-size: 13px;
                font-weight: 600;
                padding: 8px 12px;
                border-radius: 10px;
                transition: color 0.18s ease, background 0.18s ease;
            }

            .top-link:hover {
                color: var(--ink);
                background: rgba(148, 163, 184, 0.1);
            }

            /* Main 2-Column Stage */
            .stage {
                flex: 1;
                display: grid;
                grid-template-columns: 1fr;
                gap: 32px;
                align-items: center;
                padding: 20px 0 12px;
            }

            @media (min-width: 960px) {
                .shell {
                    padding: 28px 36px 40px;
                }
                .stage {
                    grid-template-columns: 1.1fr 0.9fr;
                    gap: 48px;
                }
            }

            .eyebrow {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                border-radius: 999px;
                border: 1px solid var(--border-accent);
                background: rgba(108, 180, 238, 0.08);
                padding: 6px 14px;
                font-size: 11px;
                font-weight: 700;
                letter-spacing: 0.12em;
                text-transform: uppercase;
                color: #93c5fd;
            }

            .eyebrow-dot {
                width: 7px;
                height: 7px;
                border-radius: 50%;
                background: #6cb4ee;
                box-shadow: 0 0 10px #6cb4ee;
            }

            .numeral {
                margin-top: 18px;
                font-family: 'Sora', sans-serif;
                font-size: clamp(68px, 11vw, 120px);
                font-weight: 800;
                line-height: 0.92;
                letter-spacing: -0.05em;
                background: linear-gradient(180deg, #ffffff 15%, #93c5fd 68%, rgba(56, 189, 248, 0.25) 100%);
                -webkit-background-clip: text;
                background-clip: text;
                color: transparent;
            }

            h1 {
                margin-top: 16px;
                font-family: 'Sora', sans-serif;
                font-size: clamp(22px, 3vw, 32px);
                font-weight: 700;
                letter-spacing: -0.02em;
                line-height: 1.2;
                color: var(--ink);
            }

            .lead {
                margin-top: 12px;
                max-width: 520px;
                font-size: 14px;
                line-height: 1.7;
                color: var(--ink-muted);
            }

            /* Action Buttons */
            .actions {
                margin-top: 26px;
                display: flex;
                flex-wrap: wrap;
                gap: 12px;
            }

            .btn {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
                height: 46px;
                padding: 0 22px;
                border-radius: 13px;
                font-size: 13px;
                font-weight: 700;
                text-decoration: none;
                cursor: pointer;
                transition: transform 0.16s ease, background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
            }

            .btn:active {
                transform: scale(0.98);
            }

            .btn-primary {
                border: none;
                background: var(--accent);
                color: #070b14;
                box-shadow: 0 12px 28px -10px rgba(108, 180, 238, 0.65);
            }

            .btn-primary:hover {
                background: var(--accent-hover);
                transform: translateY(-1px);
            }

            .btn-secondary {
                border: 1px solid var(--border-subtle);
                background: rgba(15, 23, 42, 0.7);
                color: var(--ink);
                backdrop-filter: blur(8px);
            }

            .btn-secondary:hover {
                border-color: var(--border-accent);
                background: rgba(30, 41, 59, 0.75);
            }

            /* Quick Navigation Pills */
            .quick-row {
                margin-top: 28px;
                padding-top: 20px;
                border-top: 1px solid var(--border-subtle);
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 10px 18px;
                font-size: 12px;
                color: var(--ink-muted);
            }

            .quick-row a {
                color: #cbd5e1;
                text-decoration: none;
                font-weight: 600;
                transition: color 0.15s ease;
            }

            .quick-row a:hover {
                color: var(--accent);
            }

            /* Right Side: 3D Studio Viewport Card */
            .viewport-card {
                position: relative;
                border-radius: 26px;
                border: 1px solid var(--border-subtle);
                background: linear-gradient(160deg, rgba(17, 26, 46, 0.85), rgba(9, 14, 26, 0.92));
                backdrop-filter: blur(14px);
                padding: 20px;
                box-shadow:
                    0 32px 70px -24px rgba(0, 0, 0, 0.85),
                    inset 0 1px 0 rgba(255, 255, 255, 0.06);
                overflow: hidden;
            }

            .viewport-hud-top {
                display: flex;
                align-items: center;
                justify-content: space-between;
                font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
                font-size: 11px;
                color: var(--ink-muted);
                padding-bottom: 14px;
                border-bottom: 1px solid rgba(148, 163, 184, 0.12);
            }

            .hud-dots {
                display: flex;
                gap: 6px;
            }

            .hud-dots span {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: rgba(148, 163, 184, 0.28);
            }

            .hud-dots span:first-child {
                background: rgba(108, 180, 238, 0.85);
            }

            .cube-stage {
                position: relative;
                height: 280px;
                display: flex;
                align-items: center;
                justify-content: center;
                perspective: 900px;
            }

            @media (min-width: 960px) {
                .cube-stage {
                    height: 330px;
                }
            }

            .cube-glow {
                position: absolute;
                width: 190px;
                height: 190px;
                border-radius: 50%;
                background: radial-gradient(circle, rgba(108, 180, 238, 0.28) 0%, rgba(37, 99, 235, 0.08) 45%, transparent 72%);
                filter: blur(12px);
            }

            .cube-shadow {
                position: absolute;
                bottom: 34px;
                width: 150px;
                height: 22px;
                border-radius: 50%;
                background: radial-gradient(ellipse at center, rgba(2, 6, 23, 0.85) 0%, transparent 72%);
            }

            /* Pure CSS 3D Wireframe Glass Cube */
            .cube {
                position: relative;
                width: 126px;
                height: 126px;
                transform-style: preserve-3d;
                animation: spinCube 18s linear infinite;
            }

            .cube-face {
                position: absolute;
                inset: 0;
                border: 1.5px solid rgba(125, 211, 252, 0.58);
                background: linear-gradient(135deg, rgba(108, 180, 238, 0.14), rgba(37, 99, 235, 0.04));
                box-shadow: inset 0 0 24px rgba(108, 180, 238, 0.12);
                display: flex;
                align-items: center;
                justify-content: center;
                font-family: 'Sora', sans-serif;
                font-size: 20px;
                font-weight: 800;
                letter-spacing: 0.08em;
                color: rgba(224, 242, 254, 0.45);
                backface-visibility: visible;
            }

            .cube-face::after {
                content: '';
                position: absolute;
                inset: 14px;
                border: 1px dashed rgba(125, 211, 252, 0.25);
            }

            .face-front  { transform: translateZ(63px); }
            .face-back   { transform: rotateY(180deg) translateZ(63px); }
            .face-right  { transform: rotateY(90deg) translateZ(63px); }
            .face-left   { transform: rotateY(-90deg) translateZ(63px); }
            .face-top    { transform: rotateX(90deg) translateZ(63px); }
            .face-bottom { transform: rotateX(-90deg) translateZ(63px); }

            @keyframes spinCube {
                0%   { transform: rotateX(-22deg) rotateY(0deg); }
                50%  { transform: rotateX(18deg) rotateY(180deg); }
                100% { transform: rotateX(-22deg) rotateY(360deg); }
            }

            @media (prefers-reduced-motion: reduce) {
                .cube {
                    animation: none;
                    transform: rotateX(-22deg) rotateY(36deg);
                }
            }

            .viewport-hud-bottom {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding-top: 14px;
                border-top: 1px solid rgba(148, 163, 184, 0.12);
                font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
                font-size: 11px;
                color: var(--ink-muted);
            }

            .axis-pill {
                display: inline-flex;
                gap: 10px;
            }

            .axis-x { color: #f87171; }
            .axis-y { color: #4ade80; }
            .axis-z { color: #60a5fa; }

            .footer-note {
                padding-top: 20px;
                text-align: center;
                font-size: 12px;
                color: #64748b;
            }
        </style>
    </head>
    <body>
        <div class="scene-bg" aria-hidden="true">
            <div class="scene-dots"></div>
            <div class="scene-grid"></div>
        </div>

        <div class="shell">
            <header class="topbar">
                <a href="{{ url('/') }}" class="brand">
                    <span class="brand-mark" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                            <path
                                d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z"
                                stroke="#7DD3FC"
                                stroke-width="1.8"
                                stroke-linejoin="round"
                            />
                            <path
                                d="M12 12 20 7.5M12 12v9M12 12 4 7.5"
                                stroke="#7DD3FC"
                                stroke-width="1.6"
                                stroke-linejoin="round"
                            />
                        </svg>
                    </span>
                    <span>{{ config('app.name', 'ThreeDimensions') }}</span>
                </a>

                <nav class="top-links" aria-label="Navigasi cepat">
                    <a href="{{ url('/') }}" class="top-link">Katalog</a>
                    <a href="{{ url('/tentang') }}" class="top-link">Tentang</a>
                    <a href="{{ url('/bantuan') }}" class="top-link">Bantuan</a>
                </nav>
            </header>

            <main class="stage">
                <section>
                    <span class="eyebrow">
                        <span class="eyebrow-dot" aria-hidden="true"></span>
                        <span>Error 404 &middot; Mesh Not Found</span>
                    </span>

                    <div class="numeral" aria-hidden="true">404</div>

                    <h1>Halaman Tidak Ditemukan</h1>
                    <p class="lead">
                        Tautan atau aset 3D yang Anda cari tidak tersedia di koordinat ini.
                        Mungkin model telah dipindahkan, diganti namanya, atau alamat URL keliru.
                    </p>

                    <div class="actions">
                        <a href="{{ url('/') }}" class="btn btn-primary">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path
                                    d="M19 12H5m0 0 6 6m-6-6 6-6"
                                    stroke="currentColor"
                                    stroke-width="2.2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                />
                            </svg>
                            <span>Kembali ke Katalog 3D</span>
                        </a>

                        <button
                            type="button"
                            onclick="if (window.history.length > 1) { window.history.back(); } else { window.location.href = '{{ url('/') }}'; }"
                            class="btn btn-secondary"
                        >
                            Halaman Sebelumnya
                        </button>
                    </div>

                    <div class="quick-row">
                        <span>Tautan cepat:</span>
                        <a href="{{ url('/bantuan') }}">Bantuan &amp; FAQ</a>
                        <a href="{{ url('/tentang') }}">Tentang Kami</a>
                        <a href="{{ url('/pesanan') }}">Aset Saya</a>
                    </div>
                </section>

                <aside class="viewport-card" aria-label="Pratinjau 3D Viewport 404">
                    <div class="viewport-hud-top">
                        <div class="hud-dots" aria-hidden="true">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                        <span>VIEWPORT // MISSING_OBJECT</span>
                    </div>

                    <div class="cube-stage">
                        <div class="cube-glow" aria-hidden="true"></div>
                        <div class="cube-shadow" aria-hidden="true"></div>
                        <div class="cube" aria-hidden="true">
                            <div class="cube-face face-front">404</div>
                            <div class="cube-face face-back">3D</div>
                            <div class="cube-face face-right">NULL</div>
                            <div class="cube-face face-left">404</div>
                            <div class="cube-face face-top">MESH</div>
                            <div class="cube-face face-bottom">0,0,0</div>
                        </div>
                    </div>

                    <div class="viewport-hud-bottom">
                        <div class="axis-pill">
                            <span class="axis-x">X: 0.00</span>
                            <span class="axis-y">Y: 0.00</span>
                            <span class="axis-z">Z: 0.00</span>
                        </div>
                        <span>WIREFRAME &middot; 60 FPS</span>
                    </div>
                </aside>
            </main>

            <footer class="footer-note">
                &copy; {{ date('Y') }} {{ config('app.name', 'ThreeDimensions') }} &middot; Studio &amp; Marketplace Aset 3D Multi-Format
            </footer>
        </div>
    </body>
</html>
