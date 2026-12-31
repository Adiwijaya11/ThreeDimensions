<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SitePromotion extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'badge',
        'title',
        'description',
        'image_path',
        'cta_label',
        'cta_url',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public static function activeForFrontend(): ?array
    {
        $promo = self::query()
            ->where('is_active', true)
            ->latest('id')
            ->first();

        return $promo?->toFrontendArray();
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'badge' => $this->badge,
            'title' => $this->title,
            'description' => $this->description,
            'image_url' => $this->image_path ? '/storage/'.ltrim($this->image_path, '/') : null,
            'cta_label' => $this->cta_label,
            'cta_url' => $this->cta_url,
            'is_active' => (bool) $this->is_active,
            'updated_at' => $this->updated_at?->format('d M Y H:i'),
        ];
    }
}
