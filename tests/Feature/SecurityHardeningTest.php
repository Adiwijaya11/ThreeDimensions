<?php

namespace Tests\Feature;

use App\Models\ModelOrder;
use App\Models\PaymentSetting;
use App\Models\ThreeDModel;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Password;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    public function test_security_headers_are_applied_to_web_responses(): void
    {
        $response = $this->get(route('home'));

        $response->assertOk();
        $response->assertHeader('X-Content-Type-Options', 'nosniff');
        $response->assertHeader('X-Frame-Options', 'SAMEORIGIN');
        $response->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        $response->assertHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
        $response->assertHeader('X-XSS-Protection', '1; mode=block');
    }

    public function test_login_rate_limiter_blocks_after_five_failed_attempts(): void
    {
        $user = User::factory()->create([
            'email' => 'bruteforce@threedimensions.test',
            'password' => 'correct-password',
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->from(route('login'))
                ->post(route('login.store'), [
                    'email' => $user->email,
                    'password' => 'wrong-password',
                ])
                ->assertRedirect(route('login'))
                ->assertSessionHasErrors('email');
        }

        // 6th attempt even with correct password must be rate-limited
        $this->from(route('login'))
            ->post(route('login.store'), [
                'email' => $user->email,
                'password' => 'correct-password',
            ])
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('email');

        $this->assertGuest();
    }

    public function test_superadmin_login_disables_remember_token_and_enforces_two_hour_session_expiry(): void
    {
        $admin = User::factory()->create([
            'role' => 'superadmin',
            'email' => 'admin-sec@threedimensions.test',
            'password' => 'supersecret123',
        ]);

        $this->post(route('login.store'), [
            'email' => $admin->email,
            'password' => 'supersecret123',
            'remember' => true,
        ])
            ->assertRedirect(route('superadmin.dashboard'))
            ->assertSessionHas('admin_login_at');

        // Remember token must remain null for superadmin
        $this->assertNull($admin->fresh()->remember_token);

        // Fresh session can access superadmin dashboard
        $this->get(route('superadmin.dashboard'))->assertOk();

        // Simulate session older than 2 hours (7200s) -> forced logout & redirect to login
        $this->withSession(['admin_login_at' => time() - 7300])
            ->get(route('superadmin.dashboard'))
            ->assertRedirect(route('login'));

        $this->assertGuest();
    }

    public function test_payment_bypass_and_fake_slug_orders_are_blocked_when_zannpay_is_configured(): void
    {
        config([
            'services.zannpay.merchant' => 'MERCHANT_LIVE',
            'services.zannpay.secret_key' => 'SECRET_LIVE_KEY',
            'services.zannpay.base_url' => 'https://zannpay.test/v1',
        ]);

        Http::fake([
            'https://zannpay.test/*' => Http::response([
                'status' => true,
                'data' => [
                    'qr_url' => 'https://zannpay.test/qr/tx.png',
                    'va_number' => '880012345678',
                ],
            ], 200),
        ]);

        $buyer = User::factory()->create(['role' => 'user']);
        $paidModel = ThreeDModel::factory()->published()->create([
            'title' => 'Premium Armor',
            'slug' => 'premium-armor',
            'tier' => 'premium',
            'price' => 150000,
            'glb_path' => 'models/glb/premium-armor.glb',
        ]);

        // 1. Fake slug must return 404 and never pollute model_orders / finance
        $this->actingAs($buyer)
            ->postJson(route('models.pay', ['id' => 'fake-slug-injection']), [
                'payment_method' => 'va',
                'model_title' => 'Fake Rp 99M',
                'amount' => 99999999,
            ])
            ->assertNotFound();
        $this->assertDatabaseCount('model_orders', 0);

        // 2. Trying to bypass payment via confirm_qris=true must remain pending, NOT paid
        $this->actingAs($buyer)
            ->postJson(route('models.pay', ['id' => $paidModel->slug]), [
                'payment_method' => 'qris',
                'model_title' => 'Premium Armor',
                'amount' => 150000,
                'confirm_qris' => true,
                'await_qris' => false,
            ])
            ->assertCreated()
            ->assertJsonPath('order.status', 'pending');

        // 3. Trying to bypass payment via VA must also remain pending, NOT paid
        $this->actingAs($buyer)
            ->postJson(route('models.pay', ['id' => $paidModel->slug]), [
                'payment_method' => 'va',
                'payment_channel' => '014',
                'model_title' => 'Premium Armor',
                'amount' => 150000,
            ])
            ->assertCreated()
            ->assertJsonPath('order.status', 'pending');

        $this->assertSame(0, ModelOrder::query()->where('status', 'paid')->count());

        // 4. Paid model allows 3D preview stream, while raw file download stays locked
        $this->getJson('/api/models/'.$paidModel->slug)
            ->assertOk()
            ->assertJsonPath('data.glb_url', '/models/'.$paidModel->slug.'/preview-glb')
            ->assertJsonPath('data.previewGlbUrl', '/models/'.$paidModel->slug.'/preview-glb');

        $this->actingAs($buyer)
            ->get('/models/'.$paidModel->slug.'/download')
            ->assertStatus(403);
    }

    public function test_webhook_rejects_underpayment_and_cancelled_order_replay_and_ratings_reject_unknown_slug(): void
    {
        config([
            'services.zannpay.merchant' => 'MERCHANT_LIVE',
            'services.zannpay.secret_key' => 'SECRET_LIVE_KEY',
        ]);

        $buyer = User::factory()->create(['role' => 'user']);
        $pendingOrder = ModelOrder::create([
            'user_id' => $buyer->id,
            'model_slug' => 'premium-armor',
            'model_title' => 'Premium Armor',
            'order_code' => 'INV-20261231-UNDERPAY',
            'payment_method' => 'qris',
            'amount' => 150000,
            'status' => 'pending',
        ]);
        $cancelledOrder = ModelOrder::create([
            'user_id' => $buyer->id,
            'model_slug' => 'premium-armor',
            'model_title' => 'Premium Armor',
            'order_code' => 'INV-20261231-CANCELED',
            'payment_method' => 'qris',
            'amount' => 150000,
            'status' => 'cancelled',
        ]);

        $sigUnderpay = hash('sha256', 'MERCHANT_LIVESECRET_LIVE_KEY'.$pendingOrder->order_code);
        $this->postJson(route('webhooks.zannpay'), [
            'trx_id' => $pendingOrder->order_code,
            'status' => 'Success',
            'amount' => 1000,
            'signature' => $sigUnderpay,
        ])->assertStatus(422);
        $this->assertSame('pending', $pendingOrder->fresh()->status);

        $sigCancelled = hash('sha256', 'MERCHANT_LIVESECRET_LIVE_KEY'.$cancelledOrder->order_code);
        $this->postJson(route('webhooks.zannpay'), [
            'trx_id' => $cancelledOrder->order_code,
            'status' => 'Success',
            'amount' => 150000,
            'signature' => $sigCancelled,
        ])->assertStatus(409);
        $this->assertSame('cancelled', $cancelledOrder->fresh()->status);

        // Rating unknown slug returns 404 and does not pollute model_ratings
        $this->actingAs($buyer)
            ->postJson(route('models.ratings.store', ['slug' => 'does-not-exist']), [
                'rating' => 5,
                'comment' => 'Spam',
            ])
            ->assertNotFound();
        $this->assertDatabaseCount('model_ratings', 0);
    }

    public function test_forgot_password_prevents_enumeration_and_reset_password_works_and_revokes_sessions(): void
    {
        $user = User::factory()->create([
            'email' => 'resetme@threedimensions.test',
            'password' => 'oldsecret123',
            'remember_token' => 'old-remember-token',
        ]);

        // Unknown email gets neutral status (no enumeration)
        $this->from(route('password.request'))
            ->post(route('password.email'), ['email' => 'nobody@threedimensions.test'])
            ->assertRedirect(route('password.request'))
            ->assertSessionHas('status')
            ->assertSessionHasNoErrors();

        // Real email also succeeds without crashing on password.reset route
        $this->from(route('password.request'))
            ->post(route('password.email'), ['email' => $user->email])
            ->assertRedirect(route('password.request'))
            ->assertSessionHas('status');

        // Seed an active session row for the user
        DB::table('sessions')->insert([
            'id' => 'old-session-id-123',
            'user_id' => $user->id,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'TestBrowser',
            'payload' => 'a:0:{}',
            'last_activity' => time(),
        ]);

        $token = Password::createToken($user);
        $this->get(route('password.reset', ['token' => $token, 'email' => $user->email]))
            ->assertOk();

        $this->post(route('password.update'), [
            'token' => $token,
            'email' => $user->email,
            'password' => 'newsecret456',
            'password_confirmation' => 'newsecret456',
        ])->assertRedirect(route('login'));

        $fresh = $user->fresh();
        $this->assertTrue(Hash::check('newsecret456', (string) $fresh->password));
        $this->assertNull($fresh->remember_token);
        $this->assertDatabaseMissing('sessions', ['id' => 'old-session-id-123']);
    }

    public function test_withdraw_guards_finance_sync_and_admin_password_change_session_revocation(): void
    {
        $admin = User::factory()->create(['role' => 'superadmin']);
        $member = User::factory()->create([
            'role' => 'user',
            'remember_token' => 'member-token-1',
        ]);

        // 1. Unconfigured ZannPay withdraw returns 422 immediately
        $this->actingAs($admin)
            ->postJson(route('superadmin.payments.zannpay.withdraw'), [
                'pin' => '123456',
                'amount' => 50000,
                'type_bank' => 'bank',
                'bank_code' => 'BCA',
                'tujuan' => '1234567890',
            ])
            ->assertStatus(422);

        // 2. saveZannpayAccount rejects invalid non-numeric tujuan
        $this->actingAs($admin)
            ->postJson(route('superadmin.payments.zannpay.accounts.store'), [
                'type_bank' => 'bank',
                'bank_code' => 'BCA',
                'bank_name' => 'Bank BCA',
                'tujuan' => 'abc-invalid',
                'account_name' => 'Admin',
            ])
            ->assertStatus(422);

        // 3. Withdrawal saved with created_at_epoch, tujuan, ref_id syncs accurately to Finance ledger
        $epoch = strtotime('2026-11-15 10:00:00');
        PaymentSetting::query()->updateOrCreate(
            ['content_key' => 'zannpay_withdrawals'],
            ['value_json' => json_encode([[
                'id' => 1,
                'amount' => 75000,
                'type_bank' => 'bank',
                'bank_code' => 'BCA',
                'bank_name' => 'Bank BCA',
                'tujuan' => '9876543210',
                'account_name' => 'Budi Admin',
                'status' => 'success',
                'ref_id' => 'WD-ZANN-999',
                'created_at_epoch' => $epoch,
            ]])],
        );

        $this->actingAs($admin)
            ->get(route('superadmin.dashboard'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('financeData.ledger.0.reference_code', 'WD-ZANN-999')
                ->where('financeData.ledger.0.entry_date', '2026-11-15')
                ->where('financeData.ledger.0.notes', 'Budi Admin (9876543210)')
            );

        // 4. Updating user's password via Superadmin revokes remember_token and active sessions
        DB::table('sessions')->insert([
            'id' => 'member-session-xyz',
            'user_id' => $member->id,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'TestBrowser',
            'payload' => 'a:0:{}',
            'last_activity' => time(),
        ]);

        $this->actingAs($admin)
            ->patch(route('superadmin.users.update', $member), [
                'name' => $member->name,
                'email' => $member->email,
                'role' => 'user',
                'password' => 'resetbyadmin123',
            ])
            ->assertRedirect('/superadmin#users');

        $this->assertNull($member->fresh()->remember_token);
        $this->assertDatabaseMissing('sessions', ['id' => 'member-session-xyz']);
    }
}
