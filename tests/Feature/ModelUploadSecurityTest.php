<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\SitePromotion;
use App\Models\ThreeDModel;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ModelUploadSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function makeValidGlb(string $filename = 'hero-mech.glb'): UploadedFile
    {
        $json = '{"asset":{"version":"2.0"}}';
        $pad = (4 - (strlen($json) % 4)) % 4;
        $json .= str_repeat(' ', $pad);
        $totalLength = 12 + 8 + strlen($json);
        $binary = 'glTF'
            .pack('VV', 2, $totalLength)
            .pack('VV', strlen($json), 0x4E4F534A)
            .$json;

        return UploadedFile::fake()->createWithContent($filename, $binary);
    }

    public function test_superadmin_can_upload_configure_publish_unpublish_and_delete_glb_model(): void
    {
        Storage::fake('public');

        $superadmin = User::factory()->create(['role' => 'superadmin']);
        $category = Category::create([
            'name' => 'Character',
            'slug' => 'character',
            'is_active' => true,
        ]);

        $glbFile = $this->makeValidGlb('hero-mech.glb');

        $uploadResponse = $this->actingAs($superadmin)
            ->postJson(route('superadmin.models.store'), [
                'title' => 'Hero Mech Unit',
                'category_id' => $category->id,
                'tier' => 'premium',
                'price' => 24,
                'description' => 'Animated sci-fi mech.',
                'model_file' => $glbFile,
            ]);

        $uploadResponse->assertCreated();
        $modelId = $uploadResponse->json('model.db_id');
        $slug = $uploadResponse->json('model.slug');

        $model = ThreeDModel::findOrFail($modelId);
        $this->assertFalse($model->is_published);
        Storage::disk('public')->assertExists($model->glb_path);

        $this->getJson(route('api.models.index'))
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->getJson(route('api.models.show', ['slug' => $slug]))
            ->assertNotFound();

        $updateResponse = $this->actingAs($superadmin)
            ->patchJson(route('superadmin.models.update', $model), [
                'title' => 'Hero Mech Unit v2',
                'metadata' => [
                    'meshCount' => 12,
                    'materialCount' => 4,
                    'textureCount' => 3,
                    'triangles' => 48200,
                    'boundingBox' => ['x' => 2.1, 'y' => 3.4, 'z' => 1.8],
                    'animations' => [
                        ['name' => 'Idle', 'duration' => 2.5],
                        ['name' => 'Walk', 'duration' => 1.2],
                    ],
                ],
                'viewer_config' => [
                    'position' => ['x' => 0, 'y' => -0.2, 'z' => 0],
                    'rotation' => ['x' => 0, 'y' => 45, 'z' => 0],
                    'scale' => 1.25,
                    'background' => '#181C24',
                    'ambientIntensity' => 1.4,
                    'directionalIntensity' => 2.6,
                    'animation' => [
                        'defaultClip' => 'Walk',
                        'autoplay' => true,
                        'loop' => true,
                        'speed' => 1.5,
                    ],
                ],
            ]);

        $updateResponse->assertOk()
            ->assertJsonPath('model.title', 'Hero Mech Unit v2')
            ->assertJsonPath('model.viewer_config.scale', 1.25)
            ->assertJsonPath('model.viewer_config.animation.defaultClip', 'Walk')
            ->assertJsonPath('model.metadata.meshCount', 12);

        $this->actingAs($superadmin)
            ->postJson(route('superadmin.models.toggle-publish', $model))
            ->assertOk()
            ->assertJsonPath('model.is_published', true);

        $this->getJson(route('api.models.index'))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', $slug)
            ->assertJsonPath('data.0.viewer_config.animation.speed', 1.5);

        $this->getJson(route('api.models.show', ['slug' => $slug]))
            ->assertOk()
            ->assertJsonPath('data.title', 'Hero Mech Unit v2')
            ->assertJsonPath('data.viewer_config.background', '#181C24');

        $this->actingAs($superadmin)
            ->postJson(route('superadmin.models.toggle-publish', $model))
            ->assertOk()
            ->assertJsonPath('model.is_published', false);

        $this->getJson(route('api.models.index'))
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->getJson(route('api.models.show', ['slug' => $slug]))
            ->assertNotFound();

        $glbPath = $model->glb_path;
        $this->actingAs($superadmin)
            ->deleteJson(route('superadmin.models.destroy', $model))
            ->assertOk();

        $this->assertDatabaseMissing('three_d_models', ['id' => $modelId]);
        Storage::disk('public')->assertMissing($glbPath);
    }

    public function test_disguised_files_are_rejected_even_with_allowed_extensions(): void
    {
        Storage::fake('public');
        $superadmin = User::factory()->create(['role' => 'superadmin']);

        $disguisedGlb = UploadedFile::fake()->createWithContent(
            'fake.glb',
            'NOT-A-VALID-GLB-BINARY-HEADER-PAYLOAD',
        );
        $this->actingAs($superadmin)
            ->postJson(route('superadmin.models.store'), [
                'title' => 'Disguised GLB',
                'tier' => 'free',
                'model_file' => $disguisedGlb,
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('model_file');

        $disguisedGltf = UploadedFile::fake()->createWithContent(
            'fake.gltf',
            '{"not_gltf":true,"invalid":123}',
        );
        $this->actingAs($superadmin)
            ->postJson(route('superadmin.models.store'), [
                'title' => 'Disguised GLTF',
                'tier' => 'free',
                'model_file' => $disguisedGltf,
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('model_file');

        $disguisedBlend = UploadedFile::fake()->createWithContent(
            'fake.blend',
            'NOT-A-BLENDER-HEADER-BINARY-PAYLOAD',
        );
        $this->actingAs($superadmin)
            ->postJson(route('superadmin.models.store'), [
                'title' => 'Disguised Blend',
                'tier' => 'free',
                'model_file' => $disguisedBlend,
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('model_file');

        foreach (['fbx', 'obj', 'stl', 'png'] as $ext) {
            $disguised = UploadedFile::fake()->createWithContent(
                "fake.{$ext}",
                'NOT-A-VALID-ASSET-PAYLOAD-CONTENT',
            );
            $this->actingAs($superadmin)
                ->postJson(route('superadmin.models.store'), [
                    'title' => "Disguised {$ext}",
                    'tier' => 'free',
                    'model_file' => $disguised,
                ])
                ->assertStatus(422)
                ->assertJsonValidationErrors('model_file');
        }
    }

    public function test_superadmin_can_upload_valid_png_asset(): void
    {
        Storage::fake('public');
        $superadmin = User::factory()->create(['role' => 'superadmin']);
        $pngFile = UploadedFile::fake()->image('pbr-albedo.png', 128, 128);

        $response = $this->actingAs($superadmin)
            ->postJson(route('superadmin.models.store'), [
                'title' => 'Wood Albedo Texture',
                'tier' => 'free',
                'model_file' => $pngFile,
            ]);

        $response->assertCreated()
            ->assertJsonPath('model.source_format', 'png');

        $model = ThreeDModel::query()->latest('id')->firstOrFail();
        Storage::disk('public')->assertExists($model->source_file_path);
        Storage::disk('public')->assertExists($model->thumbnail_path);
    }

    public function test_superadmin_can_upload_multiple_files_with_tiered_prices_and_checkout(): void
    {
        Storage::fake('public');
        $superadmin = User::factory()->create(['role' => 'superadmin']);
        $buyer = User::factory()->create(['role' => 'user']);

        $gltfFile = UploadedFile::fake()->createWithContent('robot.gltf', '{"asset":{"version":"2.0"}}');
        $pngFile = UploadedFile::fake()->image('robot-texture.png', 64, 64);

        $response = $this->actingAs($superadmin)
            ->postJson(route('superadmin.models.store'), [
                'title' => 'Modular Mecha Pack',
                'tier' => 'premium',
                'is_published' => true,
                'model_files' => [$gltfFile, $pngFile],
                'file_prices' => [15, 5],
            ]);

        $response->assertCreated()
            ->assertJsonPath('model.files_count', 2)
            ->assertJsonPath('model.price_value', 20)
            ->assertJsonPath('model.files.0.price_value', 15)
            ->assertJsonPath('model.files.1.price_value', 5);

        $slug = $response->json('model.slug');

        // Buyer purchases only the second file ($5)
        $this->actingAs($buyer)
            ->postJson("/models/{$slug}/pay", [
                'payment_method' => 'qris',
                'model_title' => 'Modular Mecha Pack',
                'amount' => 5,
                'file_id' => 'file-2',
            ])
            ->assertCreated()
            ->assertJsonPath('order.amount', 106);

        // Allowed to download file-2, but blocked from full bundle
        $this->actingAs($buyer)
            ->get("/models/{$slug}/download?file=file-2")
            ->assertOk();

        $this->actingAs($buyer)
            ->get("/models/{$slug}/download")
            ->assertForbidden();
    }

    public function test_qris_checkout_creates_pending_order_then_confirms_to_paid(): void
    {
        Storage::fake('public');
        $superadmin = User::factory()->create(['role' => 'superadmin']);
        $buyer = User::factory()->create(['role' => 'user']);
        $gltfFile = UploadedFile::fake()->createWithContent('scene.gltf', '{"asset":{"version":"2.0"}}');

        $createRes = $this->actingAs($superadmin)
            ->postJson(route('superadmin.models.store'), [
                'title' => 'QRIS Test Asset',
                'tier' => 'premium',
                'price' => 150000,
                'is_published' => true,
                'model_file' => $gltfFile,
            ])
            ->assertCreated();

        $slug = $createRes->json('model.slug');

        $this->actingAs($buyer)
            ->postJson("/models/{$slug}/pay", [
                'payment_method' => 'qris',
                'model_title' => 'QRIS Test Asset',
                'amount' => 150000,
                'await_qris' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('order.status', 'pending');

        $this->actingAs($buyer)
            ->get("/models/{$slug}/download")
            ->assertForbidden();

        $this->actingAs($buyer)
            ->postJson("/models/{$slug}/pay", [
                'payment_method' => 'qris',
                'model_title' => 'QRIS Test Asset',
                'amount' => 150000,
                'confirm_qris' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('order.status', 'paid');

        $this->actingAs($buyer)
            ->get("/models/{$slug}/download")
            ->assertOk();
    }

    public function test_regular_user_cannot_manage_3d_models(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $glbFile = UploadedFile::fake()->create('test.glb', 100);

        $this->actingAs($user)
            ->postJson(route('superadmin.models.store'), [
                'title' => 'Unauthorized Model',
                'tier' => 'free',
                'model_file' => $glbFile,
            ])
            ->assertForbidden();
    }

    public function test_superadmin_can_upload_and_update_site_promotion(): void
    {
        Storage::fake('public');
        $superadmin = User::factory()->create(['role' => 'superadmin']);
        $user = User::factory()->create(['role' => 'user']);
        $promoImg = UploadedFile::fake()->image('promo-banner.png', 320, 180);

        $this->actingAs($user)
            ->post(route('superadmin.promo.update'), [
                'title' => 'Blocked Promo',
            ])
            ->assertForbidden();

        $this->actingAs($superadmin)
            ->post(route('superadmin.promo.update'), [
                'badge' => 'PROMO',
                'title' => 'Paket Karakter 3D',
                'description' => 'Diskon spesial minggu ini.',
                'cta_label' => 'Lihat Promo',
                'cta_url' => '/models/card-2',
                'is_active' => true,
                'image' => $promoImg,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('site_promotions', [
            'title' => 'Paket Karakter 3D',
            'badge' => 'PROMO',
            'is_active' => true,
        ]);
    }

    public function test_superadmin_can_crud_promotions_on_dedicated_pages(): void
    {
        Storage::fake('public');
        $superadmin = User::factory()->create(['role' => 'superadmin']);
        $promoImg = UploadedFile::fake()->image('promo-crud.png', 320, 180);

        $this->actingAs($superadmin)
            ->get(route('superadmin.promos.create'))
            ->assertOk();

        $this->actingAs($superadmin)
            ->post(route('superadmin.promos.store'), [
                'badge' => 'BARU',
                'title' => 'Promo Aset Arsitektur',
                'description' => 'Koleksi bangunan 3D terbaru.',
                'cta_label' => 'Cek Sekarang',
                'cta_url' => '/models/card-3',
                'is_active' => true,
                'image' => $promoImg,
            ])
            ->assertRedirect('/superadmin#promo');

        $promo = SitePromotion::query()->where('title', 'Promo Aset Arsitektur')->firstOrFail();
        Storage::disk('public')->assertExists($promo->image_path);

        $this->actingAs($superadmin)
            ->get(route('superadmin.promos.edit', $promo))
            ->assertOk();

        $this->actingAs($superadmin)
            ->post(route('superadmin.promos.update', $promo), [
                'badge' => 'HOT',
                'title' => 'Promo Aset Arsitektur v2',
                'is_active' => true,
            ])
            ->assertRedirect('/superadmin#promo');

        $this->assertDatabaseHas('site_promotions', [
            'id' => $promo->id,
            'title' => 'Promo Aset Arsitektur v2',
            'badge' => 'HOT',
        ]);

        $this->actingAs($superadmin)
            ->post(route('superadmin.promos.toggle', $promo))
            ->assertRedirect();

        $this->assertDatabaseHas('site_promotions', [
            'id' => $promo->id,
            'is_active' => false,
        ]);

        $imagePath = $promo->image_path;
        $this->actingAs($superadmin)
            ->delete(route('superadmin.promos.destroy', $promo))
            ->assertRedirect();

        $this->assertDatabaseMissing('site_promotions', ['id' => $promo->id]);
        Storage::disk('public')->assertMissing($imagePath);
    }

    public function test_guests_cannot_rate_and_authenticated_users_can_rate_models(): void
    {
        $user = User::factory()->create(['role' => 'user', 'name' => 'Raka Pratama']);
        $otherUser = User::factory()->create(['role' => 'user', 'name' => 'Sinta Dewi']);
        ThreeDModel::factory()->published()->create(['slug' => 'card-1', 'title' => 'Sample Rating Model']);

        $this->postJson('/models/card-1/ratings', [
            'rating' => 5,
            'comment' => 'Harus ditolak karena guest',
        ])->assertUnauthorized();

        $this->actingAs($user)
            ->postJson('/models/card-1/ratings', [
                'rating' => 5,
                'comment' => 'Topologi sangat bersih dan siap render!',
            ])
            ->assertSuccessful()
            ->assertJsonPath('average', 5)
            ->assertJsonPath('count', 1)
            ->assertJsonPath('user_rating.rating', 5);

        $this->actingAs($otherUser)
            ->postJson('/models/card-1/ratings', [
                'rating' => 4,
                'comment' => 'Detail material bagus.',
            ])
            ->assertSuccessful()
            ->assertJsonPath('average', 4.5)
            ->assertJsonPath('count', 2);

        $this->actingAs($user)
            ->postJson('/models/card-1/ratings', [
                'rating' => 3,
                'comment' => 'Revisi rating.',
            ])
            ->assertSuccessful()
            ->assertJsonPath('average', 3.5)
            ->assertJsonPath('count', 2);

        $this->getJson('/api/models/card-1/ratings')
            ->assertOk()
            ->assertJsonPath('average', 3.5)
            ->assertJsonPath('count', 2)
            ->assertJsonCount(2, 'reviews');
    }

    public function test_promo_rejects_php_disguised_images_and_dangerous_urls(): void
    {
        Storage::fake('public');
        $superadmin = User::factory()->create(['role' => 'superadmin']);

        $disguisedPhp = UploadedFile::fake()->createWithContent(
            'shell.php.jpg',
            '<?php echo "hacked"; ?>',
        );

        $this->actingAs($superadmin)
            ->post(route('superadmin.promos.store'), [
                'title' => 'Promo Uji Keamanan',
                'cta_url' => '/',
                'image' => $disguisedPhp,
            ])
            ->assertSessionHasErrors('image');

        $this->actingAs($superadmin)
            ->post(route('superadmin.promos.store'), [
                'title' => 'Promo URL Berbahaya',
                'cta_url' => 'javascript:alert(1)',
            ])
            ->assertSessionHasErrors('cta_url');
    }

    public function test_superadmin_can_upload_multi_format_pack_without_requiring_blender_conversion(): void
    {
        Storage::fake('public');
        Storage::fake('local');

        $superadmin = User::factory()->create(['role' => 'superadmin']);
        $glbFile = $this->makeValidGlb('house.glb');
        $blendFile = UploadedFile::fake()->createWithContent('house.blend', "BLENDER-v305\x00\x00\x00\x00dummy-blend-payload");
        $objFile = UploadedFile::fake()->createWithContent('house.obj', "# OBJ\nv 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n");
        $fbxFile = UploadedFile::fake()->createWithContent('house.fbx', "Kaydara FBX Binary  \x00\x1a\x00dummy-fbx");

        $response = $this->actingAs($superadmin)
            ->postJson(route('superadmin.models.store'), [
                'title' => 'Tropical Villa Multi Pack',
                'tier' => 'premium',
                'price' => 10000,
                'is_published' => true,
                'model_files' => [$blendFile, $glbFile, $objFile, $fbxFile],
                'file_prices' => [2000, 2000, 2000, 2000],
            ]);

        $response->assertCreated()
            ->assertJsonPath('model.files_count', 4)
            ->assertJsonPath('model.source_format', 'glb');

        $model = ThreeDModel::findOrFail($response->json('model.db_id'));
        $this->assertNotEmpty($model->glb_path);
        Storage::disk('public')->assertExists($model->glb_path);
    }
}
