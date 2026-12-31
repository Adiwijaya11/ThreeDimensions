<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

class PaymentSetting extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'content_key',
        'value_json',
    ];

    /**
     * @return list<array<string, mixed>>
     */
    public static function defaultPaymentChannels(): array
    {
        return [
            ['id' => 'qris_realtime', 'code' => 'QRIS', 'name' => 'QRIS Realtime Dynamic', 'group' => 'ewallet', 'logo' => '/images/payments/qris.webp', 'fee_percent' => 0.006, 'fee_flat' => 0, 'fee_min' => 100, 'fee_max' => 7500, 'eta' => 'Instan · 0.6%', 'enabled' => true],
            ['id' => 'qris_danamon', 'code' => 'QRIS_DANAMON', 'name' => 'QRIS by Danamon', 'group' => 'ewallet', 'logo' => '/images/payments/danamon.webp', 'fee_percent' => 0.009, 'fee_flat' => 0, 'fee_min' => 100, 'fee_max' => 7500, 'eta' => 'Instan · 0.9%', 'enabled' => true],
            ['id' => 'qris_nobu', 'code' => 'QRIS_NOBU', 'name' => 'QRIS by National Nobu', 'group' => 'ewallet', 'logo' => '/images/payments/qris.webp', 'fee_percent' => 0.003, 'fee_flat' => 0, 'fee_min' => 100, 'fee_max' => 7500, 'eta' => 'Instan · 0.3%', 'enabled' => true],
            ['id' => 'qris_custom', 'code' => 'QRIS_CUSTOM', 'name' => 'QRIS Custom Name', 'group' => 'ewallet', 'logo' => '/images/payments/qris.webp', 'fee_percent' => 0.007, 'fee_flat' => 100, 'fee_min' => 100, 'fee_max' => 7500, 'eta' => 'Instan · 0.7% + Rp100', 'enabled' => true],
            ['id' => 'qris_shopeepay', 'code' => 'QRIS_SHOPEEPAY', 'name' => 'QRIS ShopeePay', 'group' => 'ewallet', 'logo' => '/images/payments/shopeepay.webp', 'fee_percent' => 0.004, 'fee_flat' => 0, 'fee_min' => 100, 'fee_max' => 7500, 'eta' => 'Instan · 0.4%', 'enabled' => true],
            ['id' => 'gopay', 'code' => 'GOPAY', 'name' => 'GoPay', 'group' => 'ewallet', 'logo' => '/images/payments/gopay.webp', 'fee_percent' => 0.02, 'fee_flat' => 0, 'fee_min' => 100, 'fee_max' => 10000, 'eta' => 'Instan · 2%', 'enabled' => true],
            ['id' => 'ovo', 'code' => 'OVO', 'name' => 'OVO', 'group' => 'ewallet', 'logo' => '/images/payments/ovo.webp', 'fee_percent' => 0.02, 'fee_flat' => 0, 'fee_min' => 100, 'fee_max' => 10000, 'eta' => 'Instan · 2%', 'enabled' => true],
            ['id' => 'dana', 'code' => 'DANA', 'name' => 'DANA', 'group' => 'ewallet', 'logo' => '/images/payments/dana.webp', 'fee_percent' => 0.02, 'fee_flat' => 0, 'fee_min' => 100, 'fee_max' => 10000, 'eta' => 'Instan · 2%', 'enabled' => true],
            ['id' => 'shopeepay', 'code' => 'SHOPEEPAY', 'name' => 'ShopeePay', 'group' => 'ewallet', 'logo' => '/images/payments/shopeepay.webp', 'fee_percent' => 0.02, 'fee_flat' => 0, 'fee_min' => 100, 'fee_max' => 10000, 'eta' => 'Instan · 2%', 'enabled' => true],
            ['id' => 'linkaja', 'code' => 'LINKAJA', 'name' => 'LinkAja', 'group' => 'ewallet', 'logo' => '/images/payments/linkaja.webp', 'fee_percent' => 0.02, 'fee_flat' => 0, 'fee_min' => 100, 'fee_max' => 10000, 'eta' => 'Instan · 2%', 'enabled' => true],
            ['id' => 'kaspro', 'code' => 'KASPRO', 'name' => 'KasPro', 'group' => 'ewallet', 'logo' => '/images/payments/kaspro.webp', 'fee_percent' => 0.02, 'fee_flat' => 0, 'fee_min' => 100, 'fee_max' => 10000, 'eta' => 'Instan · 2%', 'enabled' => true],
            ['id' => 'bca', 'code' => '014', 'name' => 'BCA Virtual Account', 'group' => 'va', 'logo' => '/images/payments/bca.webp', 'fee_percent' => 0, 'fee_flat' => 4500, 'fee_min' => 4500, 'fee_max' => 4500, 'eta' => '1–2 mnt · Rp4.500', 'enabled' => true],
            ['id' => 'bri', 'code' => '002', 'name' => 'BRI Virtual Account', 'group' => 'va', 'logo' => '/images/payments/bri.webp', 'fee_percent' => 0, 'fee_flat' => 3500, 'fee_min' => 3500, 'fee_max' => 3500, 'eta' => '1–2 mnt · Rp3.500', 'enabled' => true],
            ['id' => 'bni', 'code' => '009', 'name' => 'BNI Virtual Account', 'group' => 'va', 'logo' => '/images/payments/bni.webp', 'fee_percent' => 0, 'fee_flat' => 3500, 'fee_min' => 3500, 'fee_max' => 3500, 'eta' => '1–2 mnt · Rp3.500', 'enabled' => true],
            ['id' => 'mandiri', 'code' => '008', 'name' => 'Mandiri Virtual Account', 'group' => 'va', 'logo' => '/images/payments/mandiri.webp', 'fee_percent' => 0, 'fee_flat' => 3500, 'fee_min' => 3500, 'fee_max' => 3500, 'eta' => '1–2 mnt · Rp3.500', 'enabled' => true],
            ['id' => 'bsi', 'code' => '451', 'name' => 'BSI Virtual Account', 'group' => 'va', 'logo' => '/images/payments/bsi.webp', 'fee_percent' => 0, 'fee_flat' => 3500, 'fee_min' => 3500, 'fee_max' => 3500, 'eta' => '1–2 mnt · Rp3.500', 'enabled' => true],
            ['id' => 'permata', 'code' => '013', 'name' => 'Permata Virtual Account', 'group' => 'va', 'logo' => '/images/payments/permata.webp', 'fee_percent' => 0, 'fee_flat' => 3500, 'fee_min' => 3500, 'fee_max' => 3500, 'eta' => '1–2 mnt · Rp3.500', 'enabled' => true],
            ['id' => 'cimb', 'code' => '022', 'name' => 'CIMB Niaga Virtual Account', 'group' => 'va', 'logo' => '/images/payments/cimb.webp', 'fee_percent' => 0, 'fee_flat' => 3500, 'fee_min' => 3500, 'fee_max' => 3500, 'eta' => '1–2 mnt · Rp3.500', 'enabled' => true],
            ['id' => 'danamon', 'code' => '011', 'name' => 'Danamon Virtual Account', 'group' => 'va', 'logo' => '/images/payments/danamon.webp', 'fee_percent' => 0, 'fee_flat' => 3500, 'fee_min' => 3500, 'fee_max' => 3500, 'eta' => '1–2 mnt · Rp3.500', 'enabled' => true],
            ['id' => 'alfamart', 'code' => 'ALFAMART', 'name' => 'Alfamart', 'group' => 'va', 'logo' => '/images/payments/alfamart.webp', 'fee_percent' => 0, 'fee_flat' => 3000, 'fee_min' => 3000, 'fee_max' => 3000, 'eta' => 'Kasir · Rp3.000', 'enabled' => true],
            ['id' => 'indomaret', 'code' => 'INDOMARET', 'name' => 'Indomaret', 'group' => 'va', 'logo' => '/images/payments/indomaret.webp', 'fee_percent' => 0, 'fee_flat' => 3000, 'fee_min' => 3000, 'fee_max' => 3000, 'eta' => 'Kasir · Rp3.000', 'enabled' => true],
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function loadPaymentChannels(): array
    {
        $defaults = self::defaultPaymentChannels();
        if (! Schema::hasTable('payment_settings')) {
            return $defaults;
        }

        $row = self::query()->where('content_key', 'payment_channels')->first();
        if (! $row) {
            return $defaults;
        }

        $decoded = json_decode((string) $row->value_json, true);
        if (! is_array($decoded) || count($decoded) === 0) {
            return $defaults;
        }

        $byId = [];
        foreach ($decoded as $item) {
            if (is_array($item) && isset($item['id'])) {
                $byId[(string) $item['id']] = $item;
            }
        }

        return array_map(static function (array $def) use ($byId): array {
            $saved = $byId[$def['id']] ?? null;
            if (! is_array($saved)) {
                return $def;
            }

            return array_merge($def, [
                'fee_percent' => max(0.0, min(0.05, (float) ($saved['fee_percent'] ?? $def['fee_percent']))),
                'fee_flat' => max(0, min(25000, (int) round((float) ($saved['fee_flat'] ?? $def['fee_flat'])))),
                'fee_min' => max(0, min(10000, (int) round((float) ($saved['fee_min'] ?? $def['fee_min'])))),
                'fee_max' => max(0, min(50000, (int) round((float) ($saved['fee_max'] ?? $def['fee_max'])))),
                'eta' => trim((string) ($saved['eta'] ?? $def['eta'])),
                'enabled' => (bool) ($saved['enabled'] ?? $def['enabled']),
            ]);
        }, $defaults);
    }

    /**
     * @param  list<array<string, mixed>>  $channels
     */
    public static function savePaymentChannels(array $channels): void
    {
        self::query()->updateOrCreate(
            ['content_key' => 'payment_channels'],
            ['value_json' => json_encode(array_values($channels), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?: '[]'],
        );
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function loadZannpayAccounts(): array
    {
        if (! Schema::hasTable('payment_settings')) {
            return [];
        }

        $row = self::query()->where('content_key', 'zannpay_accounts')->first();
        if (! $row) {
            return [];
        }

        $decoded = json_decode((string) $row->value_json, true);

        return is_array($decoded) ? array_values($decoded) : [];
    }

    /**
     * @param  list<array<string, mixed>>  $accounts
     */
    public static function saveZannpayAccounts(array $accounts): void
    {
        self::query()->updateOrCreate(
            ['content_key' => 'zannpay_accounts'],
            ['value_json' => json_encode(array_values($accounts), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?: '[]'],
        );
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function loadZannpayWithdrawals(): array
    {
        if (! Schema::hasTable('payment_settings')) {
            return [];
        }

        $row = self::query()->where('content_key', 'zannpay_withdrawals')->first();
        if (! $row) {
            return [];
        }

        $decoded = json_decode((string) $row->value_json, true);

        return is_array($decoded) ? array_values($decoded) : [];
    }

    /**
     * @return array<string, mixed>
     */
    public static function defaultSiteSettings(): array
    {
        return [
            'site_name' => (string) config('app.name', 'ThreeDimensions'),
            'site_tagline' => 'Marketplace & Studio Aset 3D Multi-Format',
            'support_email' => 'vizziocraft@gmail.com',
            'support_whatsapp' => '083114592416',
            'default_license' => 'Royalty-Free Commercial',
            'allow_registration' => true,
            'auto_optimize_thumbnails' => true,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function loadSiteSettings(): array
    {
        $defaults = self::defaultSiteSettings();
        if (! Schema::hasTable('payment_settings')) {
            return $defaults;
        }

        $row = self::query()->where('content_key', 'site_settings')->first();
        if (! $row) {
            return $defaults;
        }

        $decoded = json_decode((string) $row->value_json, true);
        if (! is_array($decoded)) {
            return $defaults;
        }

        return array_merge($defaults, [
            'site_name' => trim((string) ($decoded['site_name'] ?? $defaults['site_name'])) ?: $defaults['site_name'],
            'site_tagline' => trim((string) ($decoded['site_tagline'] ?? $defaults['site_tagline'])),
            'support_email' => trim((string) ($decoded['support_email'] ?? $defaults['support_email'])) ?: $defaults['support_email'],
            'support_whatsapp' => trim((string) ($decoded['support_whatsapp'] ?? $defaults['support_whatsapp'])),
            'default_license' => trim((string) ($decoded['default_license'] ?? $defaults['default_license'])) ?: $defaults['default_license'],
            'allow_registration' => (bool) ($decoded['allow_registration'] ?? true),
            'auto_optimize_thumbnails' => (bool) ($decoded['auto_optimize_thumbnails'] ?? true),
        ]);
    }

    /**
     * @param  array<string, mixed>  $settings
     */
    public static function saveSiteSettings(array $settings): void
    {
        self::query()->updateOrCreate(
            ['content_key' => 'site_settings'],
            ['value_json' => json_encode($settings, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?: '{}'],
        );
    }
}
