<?php

namespace Tests\Feature;

use App\Mail\PaymentReceiptMail;
use App\Models\ModelOrder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class PaymentReceiptEmailTest extends TestCase
{
    use RefreshDatabase;

    public function test_paid_webhook_sends_colorful_receipt_email_once_to_buyers_gmail(): void
    {
        Mail::fake();

        config([
            'services.zannpay.merchant' => 'MERCHANT_MAIL',
            'services.zannpay.secret_key' => 'SECRET_MAIL_KEY',
        ]);

        $buyer = User::factory()->create([
            'name' => 'Made Buyer',
            'email' => 'made.buyer@gmail.com',
        ]);

        $order = ModelOrder::create([
            'user_id' => $buyer->id,
            'model_slug' => 'modern-tropical-house',
            'model_title' => 'Modern Tropical House',
            'order_code' => 'INV-20261231-MAIL0001',
            'payment_method' => 'qris',
            'amount' => 150000,
            'status' => 'pending',
        ]);

        $sig = hash('sha256', 'MERCHANT_MAILSECRET_MAIL_KEY'.$order->order_code);

        // 1st webhook marks order paid and sends receipt email once
        $this->postJson(route('webhooks.zannpay'), [
            'trx_id' => $order->order_code,
            'status' => 'Success',
            'amount' => 150000,
            'signature' => $sig,
        ])->assertOk();

        // 2nd duplicate webhook must NOT send a duplicate email
        $this->postJson(route('webhooks.zannpay'), [
            'trx_id' => $order->order_code,
            'status' => 'Success',
            'amount' => 150000,
            'signature' => $sig,
        ])->assertOk();

        Mail::assertSent(PaymentReceiptMail::class, 1);
        Mail::assertSent(PaymentReceiptMail::class, function (PaymentReceiptMail $mail) use ($buyer, $order): bool {
            $html = $mail->render();

            return $mail->hasTo($buyer->email)
                && str_contains($html, $order->order_code)
                && str_contains($html, 'Modern Tropical House')
                && str_contains($html, 'Rp 150.000')
                && str_contains($html, 'Pembayaran Berhasil')
                && str_contains($html, '/models/modern-tropical-house/checkout');
        });
    }
}
