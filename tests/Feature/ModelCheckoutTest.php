<?php

namespace Tests\Feature;

use App\Models\ModelOrder;
use App\Models\ThreeDModel;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ModelCheckoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login_for_checkout_and_download(): void
    {
        $this->get(route('cart.index'))
            ->assertRedirect(route('login'));

        $this->get(route('models.checkout', ['id' => 'card-1']))
            ->assertRedirect(route('login'));

        $this->get(route('models.checkout', ['id' => 'card-2']))
            ->assertRedirect(route('login'));

        $this->get(route('models.download', ['id' => 'card-1']))
            ->assertRedirect(route('login'));
    }

    public function test_authenticated_user_can_download_free_model_and_pay_for_premium_model(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('models/glb/paid-mech.glb', 'glTF-binary-content');

        $user = User::factory()->create(['role' => 'user']);
        $paidModel = ThreeDModel::factory()->published()->create([
            'title' => 'Paid Mech',
            'slug' => 'paid-mech',
            'tier' => 'premium',
            'price' => 18,
            'source_file_path' => 'models/glb/paid-mech.glb',
            'glb_path' => 'models/glb/paid-mech.glb',
        ]);

        // Free sample model can be downloaded immediately when logged in
        $this->actingAs($user)
            ->get(route('models.checkout', ['id' => 'card-1']))
            ->assertOk();

        // Paid model cannot be downloaded before payment
        $this->actingAs($user)
            ->getJson(route('models.download', ['id' => $paidModel->slug]))
            ->assertForbidden();

        // Complete payment -> creates paid order in MySQL
        $this->actingAs($user)
            ->postJson(route('models.pay', ['id' => $paidModel->slug]), [
                'payment_method' => 'qris',
                'model_title' => 'Paid Mech',
                'amount' => 18,
            ])
            ->assertCreated()
            ->assertJsonPath('order.amount', 119)
            ->assertJsonPath('order.payment_method', 'qris');

        $this->assertDatabaseHas('model_orders', [
            'user_id' => $user->id,
            'three_d_model_id' => $paidModel->id,
            'model_slug' => 'paid-mech',
            'status' => 'paid',
        ]);

        // Now download succeeds and increments downloads_count
        $this->actingAs($user)
            ->get(route('models.download', ['id' => $paidModel->slug]))
            ->assertOk();

        $this->assertSame(1, $paidModel->fresh()->downloads_count);
    }

    public function test_on_demand_streaming_download_preserves_original_names_hides_storage_paths_and_supports_all_five_formats(): void
    {
        Storage::fake('local');
        Storage::fake('public');

        $buyer = User::factory()->create(['role' => 'user']);
        $otherUser = User::factory()->create(['role' => 'user']);

        $formats = [
            ['id' => 'file-1', 'name' => 'Tactical_Hoodie_Master.blend', 'ext' => 'blend', 'content' => 'BLENDER-DATA-PAYLOAD', 'size' => 15000000],
            ['id' => 'file-2', 'name' => 'Tactical_Hoodie_Web.glb', 'ext' => 'glb', 'content' => 'GLB-BINARY-PAYLOAD', 'size' => 8200000],
            ['id' => 'file-3', 'name' => 'Tactical_Hoodie_Scene.gltf', 'ext' => 'gltf', 'content' => '{"asset":{"version":"2.0"}}', 'size' => 4500000],
            ['id' => 'file-4', 'name' => 'Tactical_Hoodie_Print.stl', 'ext' => 'stl', 'content' => 'solid hoodie\nendsolid hoodie', 'size' => 7000000],
            ['id' => 'file-5', 'name' => 'Tactical_Hoodie_Mesh.obj', 'ext' => 'obj', 'content' => 'v 0 0 0\nv 1 0 0', 'size' => 5500000],
        ];

        $fileEntries = [];
        foreach ($formats as $idx => $fmt) {
            $relativePath = "models/sources/tactical-hoodie-{$fmt['id']}.{$fmt['ext']}";
            Storage::disk('local')->put($relativePath, $fmt['content']);
            $fileEntries[] = [
                'id' => $fmt['id'],
                'name' => $fmt['name'],
                'ext' => $fmt['ext'],
                'path' => $relativePath,
                'disk' => 'local',
                'size_bytes' => $fmt['size'],
                'price' => 50000,
                'is_primary' => $idx === 0,
            ];
        }

        $model = ThreeDModel::create([
            'title' => 'Tactical Hoodie',
            'slug' => 'tactical-hoodie',
            'tier' => 'premium',
            'price' => 250000,
            'source_format' => 'blend',
            'source_file_path' => $fileEntries[0]['path'],
            'glb_path' => 'models/glb/tactical-hoodie.glb',
            'thumbnail_path' => 'models/thumbnails/tactical-hoodie.webp',
            'file_size_bytes' => array_sum(array_column($fileEntries, 'size_bytes')),
            'is_published' => true,
            'metadata' => [
                'files' => $fileEntries,
            ],
        ]);

        // 1. Catalog API returns metadata only without direct storage paths
        $catalogResponse = $this->getJson('/api/models')->assertOk();
        $catalogItem = collect($catalogResponse->json('data'))->firstWhere('slug', 'tactical-hoodie');
        $this->assertNotNull($catalogItem);
        $this->assertSame(5, $catalogItem['files_count']);
        $this->assertArrayNotHasKey('downloadUrl', $catalogItem);
        $this->assertArrayNotHasKey('glb_url', $catalogItem);
        $this->assertArrayNotHasKey('url', $catalogItem['files'][0]);

        // 2. Detail API returns all 5 formats metadata without leaking storage paths
        $detailResponse = $this->getJson('/api/models/tactical-hoodie')->assertOk();
        $detailData = $detailResponse->json('data');
        $this->assertCount(5, $detailData['files']);
        $this->assertArrayNotHasKey('downloadUrl', $detailData);
        $this->assertArrayNotHasKey('url', $detailData['files'][0]);
        $this->assertArrayNotHasKey('files', $detailData['metadata']);

        // 3. Unauthorized user is blocked from downloading any paid format
        $this->actingAs($otherUser)
            ->get(route('models.download', ['id' => $model->slug, 'file' => 'file-1']))
            ->assertForbidden();

        // 4. Buyer pays for full bundle
        $this->actingAs($buyer)
            ->postJson(route('models.pay', ['id' => $model->slug]), [
                'payment_method' => 'qris',
                'model_title' => 'Tactical Hoodie',
                'amount' => 250000,
            ])
            ->assertCreated();

        // 5. Buyer can stream-download each of the 5 formats individually with original filename & exact content
        foreach ($formats as $fmt) {
            $res = $this->actingAs($buyer)
                ->get(route('models.download', ['id' => $model->slug, 'file' => $fmt['id']]));

            $res->assertOk();
            $this->assertStringContainsString($fmt['name'], (string) $res->headers->get('Content-Disposition'));
            $this->assertSame($fmt['content'], $res->streamedContent());
        }

        // 6. Requesting a non-existent format returns clean 404 JSON error
        $this->actingAs($buyer)
            ->getJson(route('models.download', ['id' => $model->slug, 'file' => 'file-999']))
            ->assertNotFound();
    }

    public function test_zannpay_webhook_verifies_sha256_signature_and_marks_order_paid(): void
    {
        config([
            'services.zannpay.merchant' => 'MERCHANT_DEMO',
            'services.zannpay.secret_key' => 'SECRET_DEMO_KEY',
        ]);

        $buyer = User::factory()->create(['role' => 'user']);
        $order = ModelOrder::create([
            'user_id' => $buyer->id,
            'model_slug' => 'tactical-hoodie',
            'model_title' => 'Tactical Hoodie',
            'order_code' => 'INV-20261230-ZANN1',
            'payment_method' => 'qris',
            'amount' => 150000,
            'status' => 'pending',
        ]);

        // Invalid signature must be rejected
        $this->postJson(route('webhooks.zannpay'), [
            'trx_id' => $order->order_code,
            'status' => 'Success',
            'signature' => 'invalid-signature',
        ])->assertForbidden();

        $this->assertSame('pending', $order->fresh()->status);

        // Valid SHA-256 signature: sha256(merchant + secret_key + trx_id)
        $validSignature = hash('sha256', 'MERCHANT_DEMOSECRET_DEMO_KEYINV-20261230-ZANN1');

        $this->postJson(route('webhooks.zannpay'), [
            'trx_id' => $order->order_code,
            'status' => 'Success',
            'amount' => 150000,
            'signature' => $validSignature,
        ])
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('status', 'paid');

        $this->assertSame('paid', $order->fresh()->status);
        $this->assertNotNull($order->fresh()->paid_at);
    }

    public function test_one_transaction_has_one_unique_id_reuses_active_pending_without_duplicate_zannpay_calls_and_rotates_when_expired(): void
    {
        config([
            'services.zannpay.merchant' => 'MERCHANT_DEMO',
            'services.zannpay.secret_key' => 'SECRET_DEMO_KEY',
            'services.zannpay.base_url' => 'https://zannpay.test/api',
        ]);

        Http::fake([
            'https://zannpay.test/*' => Http::response([
                'status' => true,
                'data' => [
                    'qr_url' => 'https://zannpay.test/qr/sample.png',
                    'checkout_url' => 'https://zannpay.test/pay/sample',
                ],
            ], 200),
        ]);

        $buyer = User::factory()->create(['role' => 'user']);
        $model = ThreeDModel::factory()->published()->create([
            'title' => 'Cyber Helmet',
            'slug' => 'cyber-helmet',
            'tier' => 'premium',
            'price' => 50000,
        ]);

        // First click creates 1 pending order and calls ZannPay once
        $first = $this->actingAs($buyer)
            ->postJson(route('models.pay', ['id' => $model->slug]), [
                'payment_method' => 'qris',
                'payment_channel' => 'qris',
                'model_title' => 'Cyber Helmet',
                'amount' => 50000,
                'await_qris' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('order.qr_url', 'https://zannpay.test/qr/sample.png');

        $firstCode = (string) $first->json('order.order_code');
        $this->assertMatchesRegularExpression('/^INV-\d{8}-[A-Z0-9]{8}$/', $firstCode);

        // Second click within 15 minutes reuses the exact same ID & cached QR without calling ZannPay again
        $second = $this->actingAs($buyer)
            ->postJson(route('models.pay', ['id' => $model->slug]), [
                'payment_method' => 'qris',
                'payment_channel' => 'qris',
                'model_title' => 'Cyber Helmet',
                'amount' => 50000,
                'await_qris' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('order.order_code', $firstCode)
            ->assertJsonPath('order.qr_url', 'https://zannpay.test/qr/sample.png');

        Http::assertSentCount(1);
        $this->assertSame(1, ModelOrder::query()->where('user_id', $buyer->id)->count());

        // Expire the first order (>15 min old) -> next request must mark old one expired and mint a NEW unique ID
        ModelOrder::query()->where('order_code', $firstCode)->update([
            'created_at' => now()->subMinutes(20),
        ]);

        $third = $this->actingAs($buyer)
            ->postJson(route('models.pay', ['id' => $model->slug]), [
                'payment_method' => 'qris',
                'payment_channel' => 'qris',
                'model_title' => 'Cyber Helmet',
                'amount' => 50000,
                'await_qris' => true,
            ])
            ->assertCreated();

        $newCode = (string) $third->json('order.order_code');
        $this->assertNotSame($firstCode, $newCode);
        $this->assertSame('expired', ModelOrder::query()->where('order_code', $firstCode)->value('status'));
        Http::assertSentCount(2);
    }

    public function test_pay_endpoint_is_rate_limited_to_prevent_request_flooding(): void
    {
        $buyer = User::factory()->create(['role' => 'user']);
        $model = ThreeDModel::factory()->published()->create([
            'title' => 'Flood Guard Model',
            'slug' => 'flood-guard-model',
            'tier' => 'premium',
            'price' => 25000,
        ]);

        for ($i = 0; $i < 10; $i++) {
            $this->actingAs($buyer)
                ->postJson(route('models.pay', ['id' => $model->slug]), [
                    'payment_method' => 'qris',
                    'model_title' => 'Flood Guard Model',
                    'amount' => 25000,
                    'await_qris' => true,
                ])
                ->assertCreated();
        }

        $this->actingAs($buyer)
            ->postJson(route('models.pay', ['id' => $model->slug]), [
                'payment_method' => 'qris',
                'model_title' => 'Flood Guard Model',
                'amount' => 25000,
                'await_qris' => true,
            ])
            ->assertStatus(429);
    }

    public function test_texture_folder_and_license_downloads_are_hidden_on_cards_and_protected_until_paid(): void
    {
        Storage::fake('local');
        Storage::fake('public');

        Storage::disk('local')->put('models/sources/house.glb', 'GLB-DATA');
        Storage::disk('local')->put('models/textures/basecolor.png', 'PNG-TEXTURE-DATA');
        Storage::disk('local')->put('models/licenses/commercial.pdf', '%PDF-1.4-LICENSE');

        $buyer = User::factory()->create(['role' => 'user']);
        $model = ThreeDModel::create([
            'title' => 'Tropical Villa',
            'slug' => 'tropical-villa',
            'tier' => 'premium',
            'price' => 100000,
            'source_format' => 'glb',
            'source_file_path' => 'models/sources/house.glb',
            'glb_path' => 'models/sources/house.glb',
            'is_published' => true,
            'metadata' => [
                'files' => [
                    [
                        'id' => 'file-1',
                        'name' => 'Tropical_Villa.glb',
                        'ext' => 'glb',
                        'path' => 'models/sources/house.glb',
                        'disk' => 'local',
                        'size_bytes' => 8,
                        'price' => 100000,
                        'is_primary' => true,
                    ],
                ],
                'texture_files' => [
                    [
                        'name' => 'basecolor.png',
                        'relative_path' => 'Textures/BaseColor/basecolor.png',
                        'path' => 'models/textures/basecolor.png',
                        'disk' => 'local',
                        'ext' => 'png',
                        'size_bytes' => 16,
                    ],
                ],
                'license_files' => [
                    [
                        'name' => 'commercial.pdf',
                        'path' => 'models/licenses/commercial.pdf',
                        'disk' => 'local',
                        'ext' => 'pdf',
                        'size_bytes' => 16,
                    ],
                ],
            ],
        ]);

        // Catalog card hides texture & license files completely
        $catalogItem = collect($this->getJson('/api/models')->assertOk()->json('data'))
            ->firstWhere('slug', 'tropical-villa');
        $this->assertNotNull($catalogItem);
        $this->assertSame(1, $catalogItem['files_count']);
        $this->assertArrayNotHasKey('texture_files', $catalogItem);
        $this->assertArrayNotHasKey('license_files', $catalogItem);

        // Unpaid buyer cannot download textures, licenses, or full package
        foreach (['textures', 'licenses', 'all'] as $group) {
            $this->actingAs($buyer)
                ->getJson(route('models.download', ['id' => $model->slug, 'download_group' => $group]))
                ->assertForbidden();
        }

        // Complete payment
        $this->actingAs($buyer)
            ->postJson(route('models.pay', ['id' => $model->slug]), [
                'payment_method' => 'qris',
                'model_title' => 'Tropical Villa',
                'amount' => 100000,
            ])
            ->assertCreated();

        // Paid buyer can download textures ZIP, license file, and full bundle ZIP
        foreach (['textures', 'licenses', 'all'] as $group) {
            $this->actingAs($buyer)
                ->get(route('models.download', ['id' => $model->slug, 'download_group' => $group]))
                ->assertOk();
        }
    }
}
