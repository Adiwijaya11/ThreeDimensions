<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="scroll-smooth dark">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        @php
            $seoData = $seo ?? [];
            $isPrivateRoute = request()->is('superadmin*', 'login', 'register', 'forgot-password', 'reset-password*', 'lengkapi-profil', 'profil', 'cart', 'pesanan', 'models/*/checkout');
            $seoTitle = $seoData['title'] ?? config('app.name', 'ThreeDimensions');
            $seoDescription = $seoData['description'] ?? 'Marketplace & Studio Aset 3D Multi-Format (.blend, .glb, .gltf, .fbx, .obj, .stl) dengan tekstur PBR.';
            $seoCanonical = $seoData['canonical'] ?? url()->current();
            $seoOgType = $seoData['ogType'] ?? 'website';
            $seoOgImage = $seoData['ogImage'] ?? url('/favicon.svg');
            $seoSiteName = $seoData['siteName'] ?? config('app.name', 'ThreeDimensions');
            $seoRobots = $isPrivateRoute ? 'noindex, nofollow' : ($seoData['robots'] ?? 'index, follow, max-image-preview:large');
            $seoJsonLd = $seoData['jsonLd'] ?? [];
        @endphp
        <title inertia>{{ $seoTitle }}</title>
        <meta name="description" content="{{ $seoDescription }}" />
        <meta name="robots" content="{{ $seoRobots }}" />
        <link rel="canonical" href="{{ $seoCanonical }}" />
        <meta property="og:type" content="{{ $seoOgType }}" />
        <meta property="og:site_name" content="{{ $seoSiteName }}" />
        <meta property="og:title" content="{{ $seoTitle }}" />
        <meta property="og:description" content="{{ $seoDescription }}" />
        <meta property="og:url" content="{{ $seoCanonical }}" />
        <meta property="og:image" content="{{ $seoOgImage }}" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="{{ $seoTitle }}" />
        <meta name="twitter:description" content="{{ $seoDescription }}" />
        <meta name="twitter:image" content="{{ $seoOgImage }}" />
        @foreach ($seoJsonLd as $schema)
            <script type="application/ld+json">{!! json_encode($schema, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) !!}</script>
        @endforeach
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="preconnect" href="https://fonts.bunny.net" crossorigin />
        <link
            href="https://fonts.bunny.net/css?family=plus-jakarta-sans:400,500,600,700|poppins:400,500,600,700|sora:600,700&display=swap"
            rel="stylesheet"
        />
        <script>
            if (localStorage.getItem('theme') === 'light') {
                document.documentElement.classList.remove('dark');
                document.documentElement.style.colorScheme = 'light';
            } else {
                document.documentElement.classList.add('dark');
                document.documentElement.style.colorScheme = 'dark';
            }
        </script>
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
        @inertiaHead
        @unless (request()->is('superadmin*'))
            <style>
                #td-preloader {
                    position: fixed;
                    inset: 0;
                    z-index: 9999;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    background: #f8fafd;
                    color: #181c24;
                    transition: opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.38s ease;
                }
                html.dark #td-preloader {
                    background: #0b0f17;
                    color: #f1f5f9;
                }
                #td-preloader.is-done {
                    opacity: 0;
                    visibility: hidden;
                    pointer-events: none;
                }
                .td-pre-grid {
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                    background-image:
                        linear-gradient(to right, rgba(108, 180, 238, 0.08) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(108, 180, 238, 0.08) 1px, transparent 1px);
                    background-size: 44px 44px;
                    mask-image: radial-gradient(circle at 50% 48%, #000 10%, transparent 65%);
                    -webkit-mask-image: radial-gradient(circle at 50% 48%, #000 10%, transparent 65%);
                }
                .td-pre-stage {
                    position: relative;
                    width: 84px;
                    height: 84px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    perspective: 600px;
                }
                .td-pre-cube {
                    position: relative;
                    width: 44px;
                    height: 44px;
                    transform-style: preserve-3d;
                    animation: tdPreSpin 2.6s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
                }
                .td-pre-face {
                    position: absolute;
                    inset: 0;
                    border: 1.5px solid rgba(69, 141, 204, 0.72);
                    background: rgba(108, 180, 238, 0.08);
                    backface-visibility: visible;
                }
                html.dark .td-pre-face {
                    border-color: rgba(108, 180, 238, 0.72);
                    background: rgba(108, 180, 238, 0.06);
                }
                .td-pre-f1 { transform: translateZ(22px); }
                .td-pre-f2 { transform: rotateY(180deg) translateZ(22px); }
                .td-pre-f3 { transform: rotateY(90deg) translateZ(22px); }
                .td-pre-f4 { transform: rotateY(-90deg) translateZ(22px); }
                .td-pre-f5 { transform: rotateX(90deg) translateZ(22px); }
                .td-pre-f6 { transform: rotateX(-90deg) translateZ(22px); }
                .td-pre-brand {
                    position: relative;
                    margin-top: 20px;
                    font-family: 'Sora', 'Plus Jakarta Sans', system-ui, sans-serif;
                    font-size: 16px;
                    font-weight: 700;
                    letter-spacing: -0.02em;
                }
                .td-pre-bar {
                    position: relative;
                    margin-top: 12px;
                    width: 112px;
                    height: 2px;
                    overflow: hidden;
                    background: rgba(148, 163, 184, 0.2);
                }
                .td-pre-bar::after {
                    content: '';
                    position: absolute;
                    inset: 0 auto 0 0;
                    width: 45%;
                    background: #6cb4ee;
                    animation: tdPreSlide 1.05s cubic-bezier(0.4, 0, 0.2, 1) infinite;
                }
                @keyframes tdPreSpin {
                    0% { transform: rotateX(-24deg) rotateY(0deg); }
                    50% { transform: rotateX(20deg) rotateY(180deg); }
                    100% { transform: rotateX(-24deg) rotateY(360deg); }
                }
                @keyframes tdPreSlide {
                    0% { transform: translateX(-110%); }
                    100% { transform: translateX(250%); }
                }
                @media (prefers-reduced-motion: reduce) {
                    .td-pre-cube,
                    .td-pre-bar::after {
                        animation: none;
                    }
                    .td-pre-cube {
                        transform: rotateX(-24deg) rotateY(36deg);
                    }
                }
            </style>
        @endunless
    </head>
    <body class="bg-white text-td-canvas antialiased selection:bg-td-blue-bright selection:text-td-canvas dark:bg-td-canvas dark:text-td-ink">
        @unless (request()->is('superadmin*'))
            <div id="td-preloader" role="status" aria-label="Memuat ThreeDimensions">
                <div class="td-pre-grid" aria-hidden="true"></div>
                <div class="td-pre-stage" aria-hidden="true">
                    <div class="td-pre-cube">
                        <span class="td-pre-face td-pre-f1"></span>
                        <span class="td-pre-face td-pre-f2"></span>
                        <span class="td-pre-face td-pre-f3"></span>
                        <span class="td-pre-face td-pre-f4"></span>
                        <span class="td-pre-face td-pre-f5"></span>
                        <span class="td-pre-face td-pre-f6"></span>
                    </div>
                </div>
                <span class="td-pre-brand">{{ config('app.name', 'ThreeDimensions') }}</span>
                <div class="td-pre-bar" aria-hidden="true"></div>
            </div>
            <script>
                window.__tdStart = Date.now();
                window.__tdDismissPreloader = function () {
                    var el = document.getElementById('td-preloader');
                    if (!el || el.dataset.closing) return;
                    el.dataset.closing = '1';
                    var elapsed = Date.now() - (window.__tdStart || Date.now());
                    var wait = Math.max(0, 520 - elapsed);
                    setTimeout(function () {
                        el.classList.add('is-done');
                        setTimeout(function () {
                            if (el.parentNode) el.parentNode.removeChild(el);
                        }, 420);
                    }, wait);
                };
                setTimeout(window.__tdDismissPreloader, 1800);
            </script>
        @endunless
        @inertia
    </body>
</html>
