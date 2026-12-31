<?php

namespace App\Models;

use App\Mail\PaymentReceiptMail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class ModelOrder extends Model
{
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'three_d_model_id',
        'model_slug',
        'model_title',
        'order_code',
        'payment_method',
        'amount',
        'status',
        'paid_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'amount' => 'float',
            'paid_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function threeDModel(): BelongsTo
    {
        return $this->belongsTo(ThreeDModel::class);
    }

    /**
     * Send payment receipt email to buyer once per order_code without blocking checkout/webhook.
     */
    public function sendReceiptEmailOnce(): void
    {
        if ($this->status !== 'paid' || empty($this->order_code)) {
            return;
        }

        $this->loadMissing('user:id,name,email');
        $email = trim((string) ($this->user?->email ?? ''));
        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return;
        }

        $cacheKey = 'order_receipt_sent:'.$this->order_code;
        if (! Cache::add($cacheKey, true, now()->addDays(30))) {
            return;
        }

        try {
            Mail::to($email)->send(new PaymentReceiptMail($this));
        } catch (\Throwable $e) {
            Cache::forget($cacheKey);
            Log::warning('Gagal mengirim email bukti pembayaran', [
                'order_code' => $this->order_code,
                'email' => $email,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
