<?php

namespace Tests\Feature;

use App\Models\ModelOrder;
use App\Models\ThreeDModel;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class BuyerFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_from_my_orders_page(): void
    {
        $this->get('/pesanan')->assertRedirect('/login');
    }

    public function test_buyer_paid_purchase_sticks_to_account_history_and_model_ownership(): void
    {
        $buyer = User::factory()->create(['role' => 'user']);
        $otherUser = User::factory()->create(['role' => 'user']);

        $model = ThreeDModel::factory()->create([
            'slug' => 'mecha-helmet-pro',
            'title' => 'Mecha Helmet Pro',
            'tier' => 'premium',
            'price' => 75000,
            'is_published' => true,
        ]);

        // Pay via checkout endpoint (test env has no live ZannPay keys so completes immediately)
        $payResponse = $this->actingAs($buyer)->postJson("/models/{$model->slug}/pay", [
            'payment_method' => 'va',
            'model_title' => $model->title,
            'amount' => 75000,
        ]);

        $payResponse->assertStatus(201)->assertJsonPath('order.status', 'paid');

        // 1. Model API reports ownership for the buyer
        $this->actingAs($buyer)
            ->getJson("/api/models/{$model->slug}")
            ->assertOk()
            ->assertJsonPath('data.owns_full_bundle', true);

        // 2. Other user does NOT own the model
        $this->actingAs($otherUser)
            ->getJson("/api/models/{$model->slug}")
            ->assertOk()
            ->assertJsonPath('data.owns_full_bundle', false);

        // 3. Buyer sees the purchased model in /pesanan history
        $this->actingAs($buyer)
            ->get('/pesanan')
            ->assertOk()
            ->assertSee('Mecha Helmet Pro')
            ->assertSee('noindex, nofollow', false);

        // 4. Other user does NOT see buyer's order in /pesanan
        $this->actingAs($otherUser)
            ->get('/pesanan')
            ->assertOk()
            ->assertDontSee('Mecha Helmet Pro');
    }

    public function test_pending_non_qris_order_is_restored_on_checkout_and_visible_in_history(): void
    {
        $buyer = User::factory()->create(['role' => 'user']);
        $model = ThreeDModel::factory()->create([
            'slug' => 'cyber-drone-v2',
            'title' => 'Cyber Drone V2',
            'tier' => 'premium',
            'price' => 120000,
            'is_published' => true,
        ]);

        $order = ModelOrder::create([
            'user_id' => $buyer->id,
            'three_d_model_id' => $model->id,
            'model_slug' => $model->slug,
            'model_title' => $model->title,
            'order_code' => 'INV-TEST-VA-001',
            'payment_method' => 'va',
            'amount' => 122500,
            'status' => 'pending',
            'paid_at' => null,
        ]);

        // Re-visiting checkout page restores the pending VA order (not just QRIS)
        $this->actingAs($buyer)
            ->get("/models/{$model->slug}/checkout")
            ->assertOk()
            ->assertSee($order->order_code);

        // Pending order also shows up in /pesanan
        $this->actingAs($buyer)
            ->get('/pesanan')
            ->assertOk()
            ->assertSee($order->order_code);
    }

    public function test_free_model_download_records_single_ownership_entry_in_buyer_history(): void
    {
        Storage::fake('local');
        Storage::disk('local')->put('models/free-chair.glb', 'fake-glb-binary');

        $buyer = User::factory()->create(['role' => 'user']);
        $model = ThreeDModel::factory()->create([
            'slug' => 'free-chair-asset',
            'title' => 'Free Chair Asset',
            'tier' => 'free',
            'price' => 0,
            'source_format' => 'glb',
            'source_file_path' => 'models/free-chair.glb',
            'glb_path' => 'models/free-chair.glb',
            'is_published' => true,
            'metadata' => [
                'files' => [
                    [
                        'id' => 'file-1',
                        'name' => 'free-chair.glb',
                        'ext' => 'glb',
                        'path' => 'models/free-chair.glb',
                        'disk' => 'local',
                        'price' => 0,
                        'is_primary' => true,
                    ],
                ],
            ],
        ]);

        // Download twice — should only record ONE ownership row in model_orders
        $this->actingAs($buyer)->get("/models/{$model->slug}/download")->assertOk();
        $this->actingAs($buyer)->get("/models/{$model->slug}/download")->assertOk();

        $this->assertSame(
            1,
            ModelOrder::query()
                ->where('user_id', $buyer->id)
                ->where('model_slug', $model->slug)
                ->where('status', 'paid')
                ->where('payment_method', 'free')
                ->count(),
        );

        $this->actingAs($buyer)
            ->get('/pesanan')
            ->assertOk()
            ->assertSee('Free Chair Asset');
    }

    public function test_legal_pages_and_custom_404_work(): void
    {
        $this->get('/privasi')->assertOk()->assertSee('Kebijakan Privasi');
        $this->get('/syarat-ketentuan')->assertOk()->assertSee('Syarat');
        $this->get('/halaman-tidak-ada-xyz')->assertStatus(404)->assertSee('Halaman Tidak Ditemukan');
    }

    public function test_authenticated_user_can_update_profile_and_password(): void
    {
        $user = User::factory()->create([
            'name' => 'Old Name',
            'phone' => '08111111111',
            'password' => 'OldPassword123!',
            'role' => 'user',
        ]);

        $this->get('/profil')->assertRedirect('/login');

        $this->actingAs($user)
            ->get('/profil')
            ->assertOk()
            ->assertSee('noindex, nofollow', false);

        $this->actingAs($user)
            ->patch('/profil', [
                'name' => 'New Buyer Name',
                'phone' => '083114592416',
                'birth_date' => '2000-05-15',
                'address' => 'Denpasar, Bali',
            ])
            ->assertRedirect('/profil');

        $user->refresh();
        $this->assertSame('New Buyer Name', $user->name);
        $this->assertSame('083114592416', $user->phone);

        $this->actingAs($user)
            ->put('/profil/password', [
                'current_password' => 'OldPassword123!',
                'password' => 'NewSecurePass99!',
                'password_confirmation' => 'NewSecurePass99!',
            ])
            ->assertRedirect('/profil');

        $user->refresh();
        $this->assertTrue(Hash::check('NewSecurePass99!', $user->password));
    }

    public function test_superadmin_can_manage_public_page_contents(): void
    {
        $regularUser = User::factory()->create(['role' => 'user']);
        $admin = User::factory()->create(['role' => 'superadmin']);

        $this->actingAs($regularUser)
            ->post('/superadmin/pages', [
                'page' => 'about',
                'title_id' => 'Unauthorized',
            ])
            ->assertStatus(403);

        $this->actingAs($admin)
            ->withSession(['admin_login_at' => time()])
            ->post('/superadmin/pages', [
                'page' => 'about',
                'badge_id' => 'Studio Custom',
                'title_id' => 'Studio 3D Custom Terpercaya',
                'subtitle_id' => 'Deskripsi baru dari Superadmin.',
                'pillars' => [
                    [
                        'title_id' => 'Pilar Uji 1',
                        'body_id' => 'Penjelasan pilar uji.',
                    ],
                ],
            ])
            ->assertRedirect('/superadmin#pages');

        $this->get('/tentang')
            ->assertOk()
            ->assertSee('Studio 3D Custom Terpercaya')
            ->assertSee('Pilar Uji 1');
    }
}
