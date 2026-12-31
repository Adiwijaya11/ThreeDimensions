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
    </head>
    <body class="bg-white text-td-canvas antialiased selection:bg-td-blue-bright selection:text-td-canvas dark:bg-td-canvas dark:text-td-ink">
        @inertia
    </body>
</html>
