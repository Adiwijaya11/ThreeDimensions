<?php

namespace App\Http\Controllers;

use App\Models\ModelOrder;
use App\Services\ZannPayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ZannPayWebhookController extends Controller
{
    public function handle(Request $request, ZannPayService $zannPay): JsonResponse
    {
        $trxId = trim((string) ($request->input('trx_id') ?? ''));
        $status = strtolower(trim((string) ($request->input('status') ?? '')));
        $signature = trim((string) ($request->input('signature') ?? ''));

        if ($trxId === '' || $status === '' || $signature === '') {
            return response()->json(['message' => 'Payload webhook tidak lengkap.'], 422);
        }

        if (! $zannPay->verifySignature($trxId, $signature)) {
            return response()->json(['message' => 'Signature tidak valid.'], 403);
        }

        $paidOrder = null;

        $result = DB::transaction(function () use ($trxId, $status, $request, &$paidOrder): array {
            $order = ModelOrder::query()
                ->where('order_code', $trxId)
                ->lockForUpdate()
                ->first();

            if (! $order) {
                return ['code' => 404, 'body' => ['message' => 'Transaksi tidak ditemukan.']];
            }

            if (in_array($status, ['success', 'paid', 'settlement', 'berhasil'], true)) {
                if ($order->status === 'paid') {
                    return ['code' => 200, 'body' => ['ok' => true, 'trx_id' => $trxId, 'status' => 'paid']];
                }

                if ($order->status !== 'pending') {
                    return [
                        'code' => 409,
                        'body' => ['message' => "Transaksi {$trxId} berstatus {$order->status} dan tidak dapat diubah menjadi lunas."],
                    ];
                }

                $rawAmount = $request->input('amount');
                if ($rawAmount !== null && is_numeric($rawAmount)) {
                    $paidAmount = (int) round((float) $rawAmount);
                    $expectedAmount = (int) round((float) $order->amount);
                    if ($paidAmount < $expectedAmount) {
                        return [
                            'code' => 422,
                            'body' => ['message' => 'Nominal pembayaran webhook tidak sesuai dengan tagihan.'],
                        ];
                    }
                }

                $order->update([
                    'status' => 'paid',
                    'paid_at' => now(),
                ]);
                $paidOrder = $order->fresh();
            } elseif (in_array($status, ['expired', 'canceled', 'cancelled', 'failed'], true)) {
                if ($order->status === 'pending') {
                    $order->update([
                        'status' => $status === 'canceled' ? 'cancelled' : $status,
                    ]);
                }
            }

            return [
                'code' => 200,
                'body' => [
                    'ok' => true,
                    'trx_id' => $trxId,
                    'status' => $order->fresh()->status,
                ],
            ];
        });

        if ($paidOrder instanceof ModelOrder) {
            $paidOrder->sendReceiptEmailOnce();
        }

        return response()->json($result['body'], $result['code']);
    }
}
