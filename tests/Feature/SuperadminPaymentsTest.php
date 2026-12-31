<?php

namespace Tests\Feature;

use App\Models\ModelOrder;
use App\Models\PaymentSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SuperadminPaymentsTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_superadmin_cannot_access_payment_api_endpoints(): void
    {
        $user = User::factory()->create(['role' => 'user']);

        $this->actingAs($user)
            ->postJson(route('superadmin.payments.zannpay.profile'), ['pin' => '123456'])
            ->assertForbidden();
    }

    public function test_superadmin_can_manage_channels_withdraw_accounts_and_zannpay_api(): void
    {
        config([
            'services.zannpay.merchant' => 'ZNP_TEST',
            'services.zannpay.secret_key' => 'SECRET_TEST',
            'services.zannpay.base_url' => 'https://api.zannpay.com/v1',
        ]);

        Http::fake([
            'https://api.zannpay.com/api/kode-bank' => Http::response([
                'data' => [['code' => '014', 'name' => 'Bank BCA']],
            ], 200),
            'https://api.zannpay.com/api/kode-ewallet' => Http::response([
                'data' => [['code' => 'DANA', 'name' => 'DANA']],
            ], 200),
            'https://api.zannpay.com/v1' => Http::sequence()
                ->push(['status' => true, 'data' => ['name' => 'ThreeDimensions', 'balance' => 250000]], 200)
                ->push(['status' => true, 'data' => ['status' => 'PROCESSING', 'ref_id' => 'WD-001'], 'message' => 'Penarikan diproses'], 200)
                ->push(['status' => 'success', 'data' => ['trx_id' => 'INV-API-001', 'qr_url' => 'https://zannpay.com/qr/1']], 200)
                ->push(['status' => 'success', 'data' => ['trx_id' => 'INV-API-001', 'status' => 'paid']], 200)
                ->push(['status' => 'success', 'data' => ['trx_id' => 'INV-API-002', 'status' => 'cancelled']], 200),
        ]);

        $admin = User::factory()->create(['role' => 'superadmin']);

        // 1. Save channel & fee configuration
        $channels = PaymentSetting::defaultPaymentChannels();
        $channels[0]['fee_percent'] = 0.008;
        $this->actingAs($admin)
            ->postJson(route('superadmin.payments.channels.save'), ['channels' => $channels])
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('channels.0.fee_percent', 0.008);

        // 2. Fetch banks & e-wallets
        $this->actingAs($admin)
            ->getJson(route('superadmin.payments.zannpay.banks'))
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('banks.0.code', '014')
            ->assertJsonPath('ewallets.0.code', 'DANA');

        // 3. Check profile & balance with PIN
        $this->actingAs($admin)
            ->postJson(route('superadmin.payments.zannpay.profile'), ['pin' => '123456'])
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('balance', 250000);

        // 4. Save & delete favorite withdraw account
        $accRes = $this->actingAs($admin)
            ->postJson(route('superadmin.payments.zannpay.accounts.store'), [
                'type_bank' => 'bank',
                'bank_code' => '014',
                'bank_name' => 'Bank BCA',
                'tujuan' => '1234567890',
                'account_name' => 'Superadmin',
            ])
            ->assertOk()
            ->assertJsonPath('ok', true);

        $accId = $accRes->json('accounts.0.id');
        $this->actingAs($admin)
            ->deleteJson(route('superadmin.payments.zannpay.accounts.destroy', ['id' => $accId]))
            ->assertOk()
            ->assertJsonPath('accounts', []);

        // 5. Withdraw auto
        $this->actingAs($admin)
            ->postJson(route('superadmin.payments.zannpay.withdraw'), [
                'pin' => '123456',
                'amount' => 50000,
                'type_bank' => 'bank',
                'bank_code' => '014',
                'bank_name' => 'Bank BCA',
                'tujuan' => '1234567890',
                'account_name' => 'Superadmin',
            ])
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('ref_id', 'WD-001');

        // 6. Create transaction (request: new) & sync status
        $createRes = $this->actingAs($admin)
            ->postJson(route('superadmin.payments.zannpay.create'), [
                'payment_channel' => 'QRIS',
                'amount' => 15000,
                'note' => 'Invoice Test Admin',
                'trx_id' => 'INV-API-001',
                'save_order' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('ok', true);

        $orderId = $createRes->json('order_id');
        $this->actingAs($admin)
            ->postJson(route('superadmin.payments.sync', ['modelOrder' => $orderId]))
            ->assertOk()
            ->assertJsonPath('order.status', 'paid');

        // 7. Cancel pending order & delete
        $pendingOrder = ModelOrder::create([
            'user_id' => $admin->id,
            'model_slug' => 'test-asset',
            'model_title' => 'Test Asset',
            'order_code' => 'INV-API-002',
            'payment_method' => 'qris',
            'amount' => 12000,
            'status' => 'pending',
        ]);

        $this->actingAs($admin)
            ->postJson(route('superadmin.payments.cancel', ['modelOrder' => $pendingOrder->id]))
            ->assertOk()
            ->assertJsonPath('order.status', 'cancelled');

        $this->actingAs($admin)
            ->delete(route('superadmin.payments.destroy', ['modelOrder' => $pendingOrder->id]))
            ->assertRedirect('/superadmin#transactions');

        $this->assertDatabaseMissing('model_orders', ['id' => $pendingOrder->id]);
    }
}
