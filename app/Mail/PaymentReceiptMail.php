<?php

namespace App\Mail;

use App\Models\ModelOrder;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PaymentReceiptMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public ModelOrder $order) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Pembayaran Berhasil · {$this->order->order_code} — ThreeDimensions",
        );
    }

    public function content(): Content
    {
        $order = $this->order->loadMissing(['user:id,name,email', 'threeDModel:id,title,slug,file_size_bytes']);
        $baseSlug = str_contains((string) $order->model_slug, '::file:')
            ? explode('::file:', (string) $order->model_slug, 2)[0]
            : (string) $order->model_slug;

        $downloadPageUrl = url('/models/'.urlencode($baseSlug).'/checkout');
        $formattedAmount = (float) $order->amount > 0
            ? 'Rp '.number_format((int) round((float) $order->amount), 0, ',', '.')
            : 'Gratis';

        return new Content(
            view: 'emails.payment-receipt',
            with: [
                'order' => $order,
                'buyerName' => $order->user?->name ?? 'Pelanggan',
                'buyerEmail' => $order->user?->email ?? '',
                'formattedAmount' => $formattedAmount,
                'paymentMethodLabel' => strtoupper((string) ($order->payment_method ?: 'QRIS')),
                'paidAtLabel' => ($order->paid_at ?? now())->format('d M Y, H:i').' WIB',
                'downloadPageUrl' => $downloadPageUrl,
                'homeUrl' => url('/'),
            ],
        );
    }
}
