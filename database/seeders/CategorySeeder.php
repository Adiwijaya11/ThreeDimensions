<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    /**
     * Seed the initial 3D model categories.
     */
    public function run(): void
    {
        $names = [
            'Sculpture',
            'Character',
            'Wood',
            'Household object',
            'Fruit',
            'Cat',
            'Abstract',
            'Interior design',
            'Fantasy',
            'Fashion',
            'Graffiti',
            'Ancient',
            'Culture',
            'Garden',
        ];

        foreach ($names as $name) {
            Category::firstOrCreate(
                ['slug' => Str::slug($name)],
                [
                    'name' => $name,
                    'is_active' => true,
                ],
            );
        }
    }
}
