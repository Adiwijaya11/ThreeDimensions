<?php

namespace Tests\Feature;

use App\Models\ThreeDModel;
use App\Models\User;
use App\Services\ThumbnailOptimizer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ThumbnailOptimizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_optimizer_resizes_and_compresses_large_png_to_small_webp(): void
    {
        Storage::fake('public');

        $tmpPng = tempnam(sys_get_temp_dir(), 'td_thumb_');
        $this->assertNotFalse($tmpPng);

        $img = imagecreatetruecolor(1920, 1080);
        $this->assertNotFalse($img);
        for ($y = 0; $y < 1080; $y += 12) {
            $color = imagecolorallocate($img, ($y * 3) % 255, ($y * 7) % 255, 180);
            imagefilledrectangle($img, 0, $y, 1919, $y + 11, $color);
        }
        imagepng($img, $tmpPng, 0);
        imagedestroy($img);

        $originalSize = filesize($tmpPng);
        $optimizer = new ThumbnailOptimizer;
        $storedPath = $optimizer->optimizeAndStore($tmpPng, 'test-heavy-thumb', 'png');
        @unlink($tmpPng);

        $this->assertStringEndsWith('.webp', $storedPath);
        Storage::disk('public')->assertExists($storedPath);

        $compressedSize = Storage::disk('public')->size($storedPath);
        $this->assertLessThanOrEqual(262144, $compressedSize);
        $this->assertLessThan($originalSize, $compressedSize);

        $info = getimagesizefromstring((string) Storage::disk('public')->get($storedPath));
        $this->assertIsArray($info);
        $this->assertLessThanOrEqual(1280, $info[0]);
        $this->assertLessThanOrEqual(960, $info[1]);
    }

    public function test_updating_model_thumbnail_stores_compressed_webp_and_removes_old_file(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('models/thumbnails/old-thumb.png', 'old-bytes');

        $admin = User::factory()->create(['role' => 'superadmin']);
        $model = ThreeDModel::factory()->published()->create([
            'title' => 'WebP Test Model',
            'slug' => 'webp-test-model',
            'thumbnail_path' => 'models/thumbnails/old-thumb.png',
        ]);

        $uploadedThumb = UploadedFile::fake()->image('cover.png', 1600, 1200);

        $this->actingAs($admin)
            ->post(route('superadmin.models.update', $model), [
                'title' => 'WebP Test Model',
                'thumbnail' => $uploadedThumb,
            ])
            ->assertRedirect();

        $fresh = $model->fresh();
        $this->assertNotNull($fresh->thumbnail_path);
        $this->assertStringEndsWith('.webp', $fresh->thumbnail_path);
        Storage::disk('public')->assertExists($fresh->thumbnail_path);
        Storage::disk('public')->assertMissing('models/thumbnails/old-thumb.png');
        $this->assertLessThanOrEqual(262144, Storage::disk('public')->size($fresh->thumbnail_path));
    }
}
