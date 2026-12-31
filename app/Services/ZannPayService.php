<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class ZannPayService
{
    public const DEFAULT_BASE_URL = 'https://api.zannpay.com/v1';

    public function isConfigured(): bool
    {
        return filled($this->merchant()) && filled($this->secretKey());
    }

    public function baseUrl(): string
    {
        $raw = rtrim(trim((string) config('services.zannpay.base_url', self::DEFAULT_BASE_URL)), '/');
        if ($raw === '') {
            return self::DEFAULT_BASE_URL;
        }
        $parsedHost = strtolower((string) parse_url($raw, PHP_URL_HOST));
        $parsedPath = rtrim((string) parse_url($raw, PHP_URL_PATH), '/');
        if ($parsedHost === 'api.zannpay.com' || $parsedHost === 'zannpay.com') {
            $raw = preg_replace('#^http://#i', 'https://', $raw) ?? $raw;
            if ($parsedPath === '') {
                $raw .= '/v1';
            }
        }

        return $raw;
    }

    public function merchant(): string
    {
        return trim((string) config('services.zannpay.merchant', ''));
    }

    public function secretKey(): string
    {
        return trim((string) config('services.zannpay.secret_key', ''));
    }

    public function mode(): string
    {
        return strtolower(trim((string) config('services.zannpay.mode', 'production')));
    }

    public function generateSignature(string $trxId): string
    {
        return strtolower(hash('sha256', $this->merchant().$this->secretKey().$trxId));
    }

    public function signProfile(string $pin): string
    {
        return strtolower(hash('sha256', $this->merchant().$this->secretKey().trim($pin)));
    }

    public function signWithdraw(string $pin, int $amount, string $bankCode, string $tujuan): string
    {
        return strtolower(hash('sha256', $this->merchant().$this->secretKey().trim($pin).$amount.trim($bankCode).trim($tujuan)));
    }

    public function verifySignature(string $trxId, string $signature): bool
    {
        if ($trxId === '' || $signature === '' || ! $this->isConfigured()) {
            return false;
        }

        return hash_equals($this->generateSignature($trxId), strtolower(trim($signature)));
    }

    /**
     * @return array<string, mixed>
     */
    public function createTransaction(string $trxId, string $paymentCode, int $amount, string $note = ''): array
    {
        $payload = [
            'request' => 'new',
            'merchant' => $this->merchant(),
            'trx_id' => $trxId,
            'payment' => $paymentCode,
            'amount' => max(0, $amount),
            'note' => $note !== '' ? $note : "Pembayaran {$trxId}",
            'signature' => $this->generateSignature($trxId),
        ];

        $callbackUrl = trim((string) config('services.zannpay.callback_url', ''));
        if ($callbackUrl !== '') {
            $payload['callback_url'] = $callbackUrl;
        }

        $response = Http::timeout(15)
            ->acceptJson()
            ->post($this->baseUrl(), $payload);

        $json = $response->json();

        return is_array($json)
            ? ['ok' => $response->successful(), 'status_code' => $response->status(), 'data' => $json]
            : ['ok' => false, 'status_code' => $response->status(), 'data' => []];
    }

    /**
     * @return array<string, mixed>
     */
    public function checkStatus(string $trxId): array
    {
        $response = Http::timeout(15)
            ->acceptJson()
            ->post($this->baseUrl(), [
                'request' => 'status',
                'merchant' => $this->merchant(),
                'trx_id' => $trxId,
                'signature' => $this->generateSignature($trxId),
            ]);

        $json = $response->json();

        return is_array($json)
            ? ['ok' => $response->successful(), 'status_code' => $response->status(), 'data' => $json]
            : ['ok' => false, 'status_code' => $response->status(), 'data' => []];
    }

    /**
     * @return array<string, mixed>
     */
    public function cancelTransaction(string $trxId): array
    {
        $response = Http::timeout(15)
            ->acceptJson()
            ->post($this->baseUrl(), [
                'request' => 'cancel',
                'merchant' => $this->merchant(),
                'trx_id' => $trxId,
                'signature' => $this->generateSignature($trxId),
            ]);

        $json = $response->json();

        return is_array($json)
            ? ['ok' => $response->successful(), 'status_code' => $response->status(), 'data' => $json]
            : ['ok' => false, 'status_code' => $response->status(), 'data' => []];
    }

    /**
     * Fetch live bank and e-wallet codes for withdrawal from ZannPay.
     *
     * @return array{0: list<array<string, string>>, 1: list<array<string, string>>}
     */
    public function fetchWithdrawChannels(): array
    {
        $baseRoot = preg_replace('#/v1$#', '', rtrim($this->baseUrl(), '/'));

        $parse = static function (array $body, string $typeBank): array {
            $arr = $body['data'] ?? $body;
            if (! is_array($arr)) {
                return [];
            }
            $out = [];
            foreach ($arr as $item) {
                if (! is_array($item)) {
                    continue;
                }
                $code = trim((string) ($item['code'] ?? $item['bank_code'] ?? $item['kode'] ?? ''));
                if ($code === '') {
                    continue;
                }
                $name = trim((string) ($item['name'] ?? $item['bank_name'] ?? $item['nama'] ?? $code));
                $out[] = ['code' => $code, 'name' => $name, 'type_bank' => $typeBank];
            }

            return $out;
        };

        $banks = [];
        $ewallets = [];
        try {
            $bResp = Http::timeout(8)->get($baseRoot.'/api/kode-bank');
            if ($bResp->successful()) {
                $banks = $parse($bResp->json() ?? [], 'bank');
            }
        } catch (\Throwable) {
        }

        try {
            $eResp = Http::timeout(8)->get($baseRoot.'/api/kode-ewallet');
            if ($eResp->successful()) {
                $ewallets = $parse($eResp->json() ?? [], 'emoney');
            }
        } catch (\Throwable) {
        }

        if (count($banks) === 0 && count($ewallets) === 0) {
            throw new \RuntimeException('Gagal mengambil daftar kode bank & e-wallet dari ZannPay.');
        }

        return [$banks, $ewallets];
    }

    /**
     * Check merchant profile and live balance using ZannPay PIN.
     *
     * @return array{balance: ?int, name: ?string, message: string, raw: array<string, mixed>}
     */
    public function checkProfile(string $pin): array
    {
        if (! $this->isConfigured()) {
            throw new \RuntimeException('ZANNPAY_MERCHANT atau ZANNPAY_SECRET_KEY belum diisi di .env.');
        }
        $cleanPin = trim($pin);
        if ($cleanPin === '') {
            throw new \RuntimeException('PIN ZannPay wajib diisi untuk mengecek saldo.');
        }

        $resp = Http::connectTimeout(10)
            ->timeout(20)
            ->post($this->baseUrl(), [
                'request' => 'profile',
                'merchant' => $this->merchant(),
                'pin' => $cleanPin,
                'secret_key' => $this->secretKey(),
                'signature' => $this->signProfile($cleanPin),
            ]);

        $body = $resp->json() ?? [];
        $statusVal = $body['status'] ?? null;
        $statusOk = is_bool($statusVal)
            ? $statusVal
            : (is_string($statusVal)
                ? in_array(strtolower($statusVal), ['ok', 'success', '1'], true)
                : $resp->successful());

        $message = (string) ($body['message'] ?? $body['msg'] ?? data_get($body, 'data.message') ?? data_get($body, 'data.msg') ?? 'Profil ZannPay dimuat.');
        if (! $statusOk) {
            throw new \RuntimeException($message);
        }

        $data = is_array($body['data'] ?? null) ? $body['data'] : $body;
        $balance = self::extractProfileBalance($body);

        if ($balance === null) {
            $keys = implode(', ', array_keys(is_array($data) ? $data : []));
            $message = 'Profil terhubung, tetapi field saldo tidak ditemukan (keys: '.($keys !== '' ? $keys : 'kosong').').';
        }

        return [
            'balance' => $balance,
            'name' => $data['name'] ?? $data['nama'] ?? $data['merchant'] ?? null,
            'message' => $message,
            'raw' => is_array($body) ? $body : [],
        ];
    }

    /**
     * Trigger automatic withdrawal to bank or e-wallet via ZannPay API.
     *
     * @return array{status: string, ref_id: ?string, message: string, raw: array<string, mixed>}
     */
    public function withdrawAuto(string $pin, int $amount, string $typeBank, string $bankCode, string $tujuan): array
    {
        if (! $this->isConfigured()) {
            throw new \RuntimeException('ZANNPAY_MERCHANT atau ZANNPAY_SECRET_KEY belum diisi di .env.');
        }

        $cleanPin = trim($pin);
        $cleanCode = trim($bankCode);
        $cleanTujuan = trim($tujuan);
        $cleanType = strtolower(trim($typeBank)) === 'emoney' ? 'emoney' : 'bank';

        if ($cleanPin === '' || $cleanCode === '' || $cleanTujuan === '') {
            throw new \RuntimeException('PIN, kode bank/e-wallet, dan nomor tujuan wajib diisi.');
        }
        if ($amount < 10000) {
            throw new \RuntimeException('Minimal penarikan ZannPay adalah Rp10.000.');
        }

        $resp = Http::connectTimeout(10)
            ->timeout(20)
            ->post($this->baseUrl(), [
                'request' => 'withdraw_auto',
                'merchant' => $this->merchant(),
                'pin' => $cleanPin,
                'amount' => $amount,
                'type_bank' => $cleanType,
                'tujuan' => $cleanTujuan,
                'bank_code' => $cleanCode,
                'signature' => $this->signWithdraw($cleanPin, $amount, $cleanCode, $cleanTujuan),
            ]);

        $body = $resp->json() ?? [];
        $statusVal = $body['status'] ?? null;
        $statusOk = is_bool($statusVal)
            ? $statusVal
            : (is_string($statusVal)
                ? in_array(strtolower($statusVal), ['ok', 'success', '1'], true)
                : $resp->successful());

        $message = (string) ($body['message'] ?? $body['msg'] ?? data_get($body, 'data.message') ?? data_get($body, 'data.msg') ?? 'Permintaan penarikan diproses.');
        if (! $statusOk) {
            throw new \RuntimeException($message);
        }

        $data = is_array($body['data'] ?? null) ? $body['data'] : $body;

        return [
            'status' => strtoupper((string) ($data['status'] ?? 'PROCESSING')),
            'ref_id' => $data['ref_id'] ?? $data['trx_id'] ?? $data['id'] ?? null,
            'message' => $message,
            'raw' => is_array($body) ? $body : [],
        ];
    }

    private static function parseBalanceNumber(mixed $raw): ?int
    {
        if (is_int($raw) || is_float($raw)) {
            return (int) round($raw);
        }
        if (! is_string($raw)) {
            return null;
        }
        $clean = trim(preg_replace('/[^0-9.,-]/', '', $raw) ?? '');
        if ($clean === '') {
            return null;
        }
        if (is_numeric($clean)) {
            return (int) round((float) $clean);
        }
        if (preg_match('/^\d{1,3}([.,]\d{3})+$/', $clean)) {
            return (int) str_replace(['.', ','], '', $clean);
        }
        if (preg_match('/^\d+([.,]\d{1,2})$/', $clean)) {
            return (int) round((float) str_replace(',', '.', $clean));
        }
        $digitsOnly = preg_replace('/\D/', '', $clean) ?? '';

        return $digitsOnly !== '' ? (int) $digitsOnly : null;
    }

    /**
     * @param  array<string, mixed>  $body
     */
    private static function extractProfileBalance(array $body): ?int
    {
        $candidates = [
            data_get($body, 'data.balance'),
            data_get($body, 'data.saldo'),
            data_get($body, 'data.amount'),
            data_get($body, 'data.total_saldo'),
            data_get($body, 'data.total_balance'),
            data_get($body, 'data.saldo_merchant'),
            data_get($body, 'data.balance_merchant'),
            data_get($body, 'data.available_balance'),
            data_get($body, 'data.saldo_tersedia'),
            data_get($body, 'data.wallet'),
            data_get($body, 'data.profile.balance'),
            data_get($body, 'data.profile.saldo'),
            data_get($body, 'data.merchant.balance'),
            data_get($body, 'data.merchant.saldo'),
            $body['balance'] ?? null,
            $body['saldo'] ?? null,
            $body['amount'] ?? null,
            $body['total_saldo'] ?? null,
            $body['available_balance'] ?? null,
        ];

        foreach ($candidates as $val) {
            $parsed = self::parseBalanceNumber($val);
            if ($parsed !== null) {
                return $parsed;
            }
        }

        $found = null;
        $scan = static function (mixed $node, int $depth = 0) use (&$scan, &$found): void {
            if ($found !== null || $depth > 3 || ! is_array($node)) {
                return;
            }
            foreach ($node as $k => $v) {
                if (is_string($k) && (str_contains(strtolower($k), 'saldo') || str_contains(strtolower($k), 'balance'))) {
                    $p = self::parseBalanceNumber($v);
                    if ($p !== null) {
                        $found = $p;

                        return;
                    }
                }
                if (is_array($v)) {
                    $scan($v, $depth + 1);
                }
            }
        };
        $scan($body);

        return $found;
    }
}
