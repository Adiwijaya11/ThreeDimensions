<?php

namespace App\Support;

use App\Models\ThreeDModel;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class SeoHelper
{
    /**
     * @param  array<string, mixed>  $siteSettings
     * @return array<string, mixed>
     */
    public static function home(array $siteSettings, int $assetsCount = 0): array
    {
        $siteName = (string) ($siteSettings['site_name'] ?? 'ThreeDimensions');
        $tagline = (string) ($siteSettings['site_tagline'] ?? 'Marketplace & Studio Aset 3D Multi-Format');
        $countLabel = $assetsCount > 0 ? "{$assetsCount}+ " : '';
        $description = "Unduh {$countLabel}aset model 3D berkualitas siap pakai (.blend, .glb, .gltf, .fbx, .obj, .stl) dengan tekstur PBR di {$siteName}. {$tagline}.";

        $jsonLd = [
            '@context' => 'https://schema.org',
            '@type' => 'WebSite',
            'name' => $siteName,
            'url' => url('/'),
            'description' => $description,
            'potentialAction' => [
                '@type' => 'SearchAction',
                'target' => url('/').'?q={search_term_string}',
                'query-input' => 'required name=search_term_string',
            ],
        ];

        return [
            'title' => "{$siteName} - {$tagline}",
            'description' => $description,
            'canonical' => url('/'),
            'ogType' => 'website',
            'ogImage' => url('/favicon.svg'),
            'siteName' => $siteName,
            'robots' => 'index, follow, max-image-preview:large',
            'jsonLd' => [$jsonLd],
        ];
    }

    /**
     * @param  array<string, mixed>  $siteSettings
     * @param  array{average?: float, count?: int}|null  $ratingSummary
     * @return array<string, mixed>
     */
    public static function modelDetail(ThreeDModel $model, array $siteSettings, ?array $ratingSummary = null): array
    {
        $siteName = (string) ($siteSettings['site_name'] ?? 'ThreeDimensions');
        $canonical = url('/models/'.$model->slug);
        $categoryName = $model->category?->name ?? '3D Asset';
        $isFree = $model->tier === 'free' || (float) $model->price <= 0;
        $priceText = $isFree ? 'Gratis' : ThreeDModel::formatRupiah((float) $model->price);
        $formatText = strtoupper((string) ($model->source_format ?: 'GLB/BLEND'));

        $rawDesc = trim(strip_tags((string) ($model->description ?? '')));
        $description = $rawDesc !== ''
            ? Str::limit(preg_replace('/\s+/', ' ', $rawDesc) ?: $rawDesc, 155)
            : "Unduh model 3D {$model->title} ({$categoryName}, format {$formatText}, {$priceText}) lengkap dengan tekstur PBR di {$siteName}.";

        $ogImage = $model->thumbnail_path
            ? url('/storage/'.ltrim($model->thumbnail_path, '/'))
            : url('/favicon.svg');

        $productSchema = [
            '@context' => 'https://schema.org',
            '@type' => 'Product',
            'name' => $model->title,
            'description' => $description,
            'image' => $ogImage,
            'category' => $categoryName,
            'url' => $canonical,
            'brand' => [
                '@type' => 'Brand',
                'name' => $siteName,
            ],
            'offers' => [
                '@type' => 'Offer',
                'url' => $canonical,
                'priceCurrency' => 'IDR',
                'price' => $isFree ? '0' : (string) round((float) $model->price),
                'availability' => 'https://schema.org/InStock',
            ],
        ];

        if ($ratingSummary && ($ratingSummary['count'] ?? 0) > 0) {
            $productSchema['aggregateRating'] = [
                '@type' => 'AggregateRating',
                'ratingValue' => (string) $ratingSummary['average'],
                'reviewCount' => (string) $ratingSummary['count'],
            ];
        }

        return [
            'title' => "{$model->title} - Model 3D | {$siteName}",
            'description' => $description,
            'canonical' => $canonical,
            'ogType' => 'product',
            'ogImage' => $ogImage,
            'siteName' => $siteName,
            'robots' => 'index, follow, max-image-preview:large',
            'jsonLd' => [$productSchema],
        ];
    }

    /**
     * @param  array<string, mixed>  $siteSettings
     * @return array<string, mixed>
     */
    public static function help(array $siteSettings): array
    {
        $siteName = (string) ($siteSettings['site_name'] ?? 'ThreeDimensions');
        $description = "Pusat Bantuan & FAQ {$siteName}: panduan format file 3D (.blend, .glb, .fbx, .obj, .stl), tekstur PBR, pembayaran ZannPay, dan lisensi komersial.";

        $faqSchema = [
            '@context' => 'https://schema.org',
            '@type' => 'FAQPage',
            'mainEntity' => [
                [
                    '@type' => 'Question',
                    'name' => 'Format file 3D apa saja yang tersedia saat mengunduh aset?',
                    'acceptedAnswer' => [
                        '@type' => 'Answer',
                        'text' => 'Setiap aset disiapkan dalam format standar industri seperti .blend, .glb, .gltf, .fbx, .obj, dan .stl beserta folder tekstur PBR dan dokumen lisensi.',
                    ],
                ],
                [
                    '@type' => 'Question',
                    'name' => 'Metode pembayaran apa saja yang didukung?',
                    'acceptedAnswer' => [
                        '@type' => 'Answer',
                        'text' => 'Mendukung pembayaran otomatis melalui ZannPay mencakup QRIS, E-Wallet, Virtual Account Bank, dan Gerai Retail.',
                    ],
                ],
                [
                    '@type' => 'Question',
                    'name' => 'Apakah aset boleh dipakai untuk proyek komersial, game, atau klien?',
                    'acceptedAnswer' => [
                        '@type' => 'Answer',
                        'text' => 'Ya, aset menggunakan lisensi Royalty-Free Commercial untuk proyek personal, game, arsitektur, maupun klien, tanpa menjual ulang file mentahnya.',
                    ],
                ],
            ],
        ];

        return [
            'title' => "Bantuan & FAQ | {$siteName}",
            'description' => $description,
            'canonical' => url('/bantuan'),
            'ogType' => 'website',
            'ogImage' => url('/favicon.svg'),
            'siteName' => $siteName,
            'robots' => 'index, follow, max-image-preview:large',
            'jsonLd' => [$faqSchema],
        ];
    }

    /**
     * @param  array<string, mixed>  $siteSettings
     * @return array<string, mixed>
     */
    public static function about(array $siteSettings): array
    {
        $siteName = (string) ($siteSettings['site_name'] ?? 'ThreeDimensions');
        $supportEmail = (string) ($siteSettings['support_email'] ?? 'vizziocraft@gmail.com');
        $supportWhatsapp = (string) ($siteSettings['support_whatsapp'] ?? '083114592416');
        $description = "Tentang {$siteName}: studio dan marketplace aset 3D multi-format dengan tekstur PBR terkurasi untuk game developer, arsitek, dan kreator.";

        $orgSchema = [
            '@context' => 'https://schema.org',
            '@type' => 'Organization',
            'name' => $siteName,
            'url' => url('/'),
            'email' => $supportEmail,
            'telephone' => $supportWhatsapp,
        ];

        return [
            'title' => "Tentang Kami | {$siteName}",
            'description' => $description,
            'canonical' => url('/tentang'),
            'ogType' => 'website',
            'ogImage' => url('/favicon.svg'),
            'siteName' => $siteName,
            'robots' => 'index, follow, max-image-preview:large',
            'jsonLd' => [$orgSchema],
        ];
    }

    /**
     * @param  array<string, mixed>  $siteSettings
     * @return array<string, mixed>
     */
    public static function legal(string $pageTitle, string $description, string $canonical, array $siteSettings): array
    {
        $siteName = (string) ($siteSettings['site_name'] ?? 'ThreeDimensions');

        return [
            'title' => "{$pageTitle} | {$siteName}",
            'description' => $description,
            'canonical' => $canonical,
            'ogType' => 'website',
            'ogImage' => url('/favicon.svg'),
            'siteName' => $siteName,
            'robots' => 'index, follow, max-image-preview:large',
            'jsonLd' => [],
        ];
    }

    public static function sitemapXml(): string
    {
        $staticUrls = [
            [
                'loc' => url('/'),
                'lastmod' => now()->toAtomString(),
                'changefreq' => 'daily',
                'priority' => '1.0',
            ],
            [
                'loc' => url('/bantuan'),
                'lastmod' => now()->toAtomString(),
                'changefreq' => 'monthly',
                'priority' => '0.7',
            ],
            [
                'loc' => url('/tentang'),
                'lastmod' => now()->toAtomString(),
                'changefreq' => 'monthly',
                'priority' => '0.7',
            ],
            [
                'loc' => url('/privasi'),
                'lastmod' => now()->toAtomString(),
                'changefreq' => 'yearly',
                'priority' => '0.5',
            ],
            [
                'loc' => url('/syarat-ketentuan'),
                'lastmod' => now()->toAtomString(),
                'changefreq' => 'yearly',
                'priority' => '0.5',
            ],
        ];

        $models = Schema::hasTable('three_d_models')
            ? ThreeDModel::query()
                ->where('is_published', true)
                ->orderByDesc('updated_at')
                ->get(['slug', 'title', 'thumbnail_path', 'updated_at'])
            : collect();

        $xml = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
        ];

        foreach ($staticUrls as $item) {
            $xml[] = '  <url>';
            $xml[] = '    <loc>'.e($item['loc']).'</loc>';
            $xml[] = '    <lastmod>'.e($item['lastmod']).'</lastmod>';
            $xml[] = '    <changefreq>'.e($item['changefreq']).'</changefreq>';
            $xml[] = '    <priority>'.e($item['priority']).'</priority>';
            $xml[] = '  </url>';
        }

        foreach ($models as $model) {
            $loc = url('/models/'.$model->slug);
            $lastmod = ($model->updated_at ?? now())->toAtomString();
            $xml[] = '  <url>';
            $xml[] = '    <loc>'.e($loc).'</loc>';
            $xml[] = '    <lastmod>'.e($lastmod).'</lastmod>';
            $xml[] = '    <changefreq>weekly</changefreq>';
            $xml[] = '    <priority>0.8</priority>';
            if ($model->thumbnail_path) {
                $imageUrl = url('/storage/'.ltrim($model->thumbnail_path, '/'));
                $xml[] = '    <image:image>';
                $xml[] = '      <image:loc>'.e($imageUrl).'</image:loc>';
                $xml[] = '      <image:title>'.e($model->title).'</image:title>';
                $xml[] = '    </image:image>';
            }
            $xml[] = '  </url>';
        }

        $xml[] = '</urlset>';

        return implode("\n", $xml);
    }

    public static function robotsTxt(): string
    {
        return implode("\n", [
            'User-agent: *',
            'Allow: /',
            'Disallow: /superadmin',
            'Disallow: /superadmin/',
            'Disallow: /login',
            'Disallow: /register',
            'Disallow: /forgot-password',
            'Disallow: /reset-password',
            'Disallow: /lengkapi-profil',
            'Disallow: /profil',
            'Disallow: /pesanan',
            'Disallow: /cart',
            'Disallow: /api/',
            '',
            'Sitemap: '.url('/sitemap.xml'),
        ]);
    }
}
