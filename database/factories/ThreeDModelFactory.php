<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\ThreeDModel;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<ThreeDModel>
 */
class ThreeDModelFactory extends Factory
{
    protected $model = ThreeDModel::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->unique()->words(3, true);

        return [
            'user_id' => User::factory(),
            'category_id' => Category::query()->inRandomOrder()->value('id'),
            'title' => Str::title($title),
            'slug' => Str::slug($title).'-'.Str::lower(Str::random(5)),
            'description' => fake()->sentence(14),
            'tier' => 'free',
            'price' => 0,
            'source_format' => 'glb',
            'source_file_path' => 'models/glb/sample.glb',
            'glb_path' => 'models/glb/sample.glb',
            'thumbnail_path' => null,
            'file_size_bytes' => 245760,
            'downloads_count' => 0,
            'is_published' => false,
            'metadata' => [
                'meshCount' => 4,
                'materialCount' => 2,
                'textureCount' => 1,
                'triangles' => 12400,
                'boundingBox' => ['x' => 1.5, 'y' => 1.2, 'z' => 1.0],
                'animations' => [],
            ],
            'viewer_config' => ThreeDModel::defaultViewerConfig(),
        ];
    }

    public function published(): static
    {
        return $this->state(fn (): array => [
            'is_published' => true,
        ]);
    }
}
