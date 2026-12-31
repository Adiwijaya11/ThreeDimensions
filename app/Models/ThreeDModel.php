<?php

namespace App\Models;

use Database\Factories\ThreeDModelFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class ThreeDModel extends Model
{
    /** @use HasFactory<ThreeDModelFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'category_id',
        'title',
        'slug',
        'description',
        'tier',
        'price',
        'source_format',
        'source_file_path',
        'glb_path',
        'thumbnail_path',
        'file_size_bytes',
        'downloads_count',
        'is_published',
        'metadata',
        'viewer_config',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'float',
            'file_size_bytes' => 'integer',
            'downloads_count' => 'integer',
            'is_published' => 'boolean',
            'metadata' => 'array',
            'viewer_config' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public static function defaultViewerConfig(): array
    {
        return [
            'position' => ['x' => 0, 'y' => 0, 'z' => 0],
            'rotation' => ['x' => 0, 'y' => 0, 'z' => 0],
            'scale' => 1,
            'background' => 'transparent',
            'ambientIntensity' => 1.05,
            'directionalIntensity' => 2.0,
            'cameraPosition' => ['x' => 2.4, 'y' => 1.5, 'z' => 2.6],
            'cameraTarget' => ['x' => 0, 'y' => 0, 'z' => 0],
            'animation' => [
                'defaultClip' => null,
                'autoplay' => true,
                'loop' => true,
                'speed' => 1,
            ],
        ];
    }

    public function formattedFileSize(): string
    {
        return self::formatBytesStatic((int) $this->file_size_bytes);
    }

    public static function formatRupiah(float $amount): string
    {
        return 'Rp '.number_format(round(max(0, $amount)), 0, ',', '.');
    }

    public static function formatBytesStatic(int $bytes): string
    {
        $bytes = max(0, $bytes);
        if ($bytes >= 1048576) {
            return number_format($bytes / 1048576, 1).' MB';
        }
        if ($bytes >= 1024) {
            return number_format($bytes / 1024, 0).' KB';
        }

        return $bytes.' B';
    }

    /**
     * Lightweight metadata-only payload for public catalog cards & search.
     * Never exposes direct storage paths, raw source URLs, or 3D file payloads.
     *
     * @return array<string, mixed>
     */
    public function toCatalogArray(): array
    {
        $thumbnailUrl = $this->thumbnail_path ? '/storage/'.ltrim($this->thumbnail_path, '/') : null;
        $authorName = $this->user?->name ?? 'ThreeDimensions Studio';
        $authorInitial = strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $authorName) ?: 'T', 0, 1));
        $metadata = is_array($this->metadata) ? $this->metadata : [];
        $normalizedFiles = $this->normalizedFileEntries(false);
        $totalBytes = $this->resolvedTotalSizeBytes($normalizedFiles);

        $formatsList = array_values(array_unique(array_map(
            static fn (array $f): string => $f['formatExt'],
            $normalizedFiles,
        )));

        $catalogFiles = array_map(
            static fn (array $f): array => [
                'id' => $f['id'],
                'name' => $f['name'],
                'ext' => $f['ext'],
                'formatExt' => $f['formatExt'],
                'size_bytes' => $f['size_bytes'],
                'size_label' => $f['size_label'],
                'price_value' => $f['price_value'],
                'price' => $f['price'],
                'is_primary' => $f['is_primary'],
            ],
            $normalizedFiles,
        );

        return [
            'id' => $this->slug,
            'db_id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'category_id' => $this->category_id,
            'category' => $this->category?->name ?? 'Abstract',
            'tier' => $this->tier,
            'price_value' => (float) $this->price,
            'price' => $this->tier === 'free' ? 'Free' : self::formatRupiah((float) $this->price),
            'source_format' => $this->source_format,
            'format' => 'Blender Models',
            'formatExt' => '.'.strtolower($this->source_format ?: 'glb'),
            'formats_list' => $formatsList,
            'files' => $catalogFiles,
            'files_count' => count($catalogFiles),
            'file_size_bytes' => $totalBytes,
            'fileSize' => self::formatBytesStatic($totalBytes),
            'downloads_count' => $this->downloads_count,
            'downloads' => (string) $this->downloads_count,
            'is_published' => (bool) $this->is_published,
            'thumbnail_url' => $thumbnailUrl,
            'previewImage' => $thumbnailUrl,
            'author' => $authorName,
            'authorInitial' => $authorInitial,
            'blenderVersion' => ! empty($metadata['blenderVersion']) ? $metadata['blenderVersion'] : 'Blender 4.2+',
            'textures' => ! empty($metadata['textures']) ? $metadata['textures'] : 'PBR',
            'viewer_config' => array_replace_recursive(self::defaultViewerConfig(), is_array($this->viewer_config) ? $this->viewer_config : []),
            'created_at' => $this->created_at?->format('d M Y'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(bool $includePrivatePaths = false): array
    {
        $glbUrl = $this->glb_path ? '/storage/'.ltrim($this->glb_path, '/') : null;
        $thumbnailUrl = $this->thumbnail_path ? '/storage/'.ltrim($this->thumbnail_path, '/') : null;
        $authorName = $this->user?->name ?? 'ThreeDimensions Studio';
        $authorInitial = strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $authorName) ?: 'T', 0, 1));
        $metadata = is_array($this->metadata) ? $this->metadata : [];
        $triangles = isset($metadata['triangles']) ? (int) $metadata['triangles'] : 0;
        $blenderVersion = ! empty($metadata['blenderVersion']) ? $metadata['blenderVersion'] : 'Blender 4.2+';
        $textures = ! empty($metadata['textures'])
            ? $metadata['textures']
            : (($metadata['textureCount'] ?? 0) > 0 ? "{$metadata['textureCount']} Textures" : 'PBR');

        $normalizedFiles = $this->normalizedFileEntries($includePrivatePaths);
        $totalBytes = $this->resolvedTotalSizeBytes($normalizedFiles);

        $formatsList = array_values(array_unique(array_map(
            static fn (array $f): string => $f['formatExt'],
            $normalizedFiles,
        )));

        $rawLicenseFiles = is_array($metadata['license_files'] ?? null)
            ? $metadata['license_files']
            : (is_array($metadata['license_file'] ?? null) ? [$metadata['license_file']] : []);
        $licenseEntries = array_values(array_filter(
            $rawLicenseFiles,
            static fn (mixed $e): bool => is_array($e) && ! empty($e['path']),
        ));
        $licenseTotalBytes = array_sum(array_map(
            static fn (array $e): int => max(0, (int) ($e['size_bytes'] ?? 0)),
            $licenseEntries,
        ));
        $licenseFormats = array_values(array_unique(array_map(
            static fn (array $e): string => strtoupper((string) ($e['ext'] ?? pathinfo((string) ($e['name'] ?? $e['path']), PATHINFO_EXTENSION) ?: 'FILE')),
            $licenseEntries,
        )));

        $rawTextureFiles = is_array($metadata['texture_files'] ?? null) ? $metadata['texture_files'] : [];
        $textureEntries = array_values(array_filter(
            $rawTextureFiles,
            static fn (mixed $e): bool => is_array($e) && ! empty($e['path']),
        ));
        $textureTotalBytes = array_sum(array_map(
            static fn (array $e): int => max(0, (int) ($e['size_bytes'] ?? 0)),
            $textureEntries,
        ));
        $textureFormats = array_values(array_unique(array_map(
            static fn (array $e): string => strtoupper((string) ($e['ext'] ?? pathinfo((string) ($e['name'] ?? $e['path']), PATHINFO_EXTENSION) ?: 'IMG')),
            $textureEntries,
        )));

        $safeMetadata = $metadata;
        if (! $includePrivatePaths) {
            unset($safeMetadata['files'], $safeMetadata['license_file'], $safeMetadata['license_files'], $safeMetadata['texture_files']);
        }

        $isPaidPublicAsset = ! $includePrivatePaths && $this->tier === 'premium' && (float) $this->price > 0;
        $hasPrivateOrPublicGlb = $this->glb_path !== null && $this->glb_path !== '';
        $publicGlbUrl = $includePrivatePaths && $hasPrivateOrPublicGlb && $this->id
            ? '/superadmin/models/'.$this->id.'/preview-glb'
            : ($isPaidPublicAsset
                ? null
                : ($hasPrivateOrPublicGlb ? '/models/'.$this->slug.'/preview-glb' : null));

        return [
            'id' => $this->slug,
            'db_id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'description' => $this->description,
            'descriptionId' => $this->description ?: '',
            'descriptionEn' => $this->description ?: '',
            'category_id' => $this->category_id,
            'category' => $this->category?->name,
            'tier' => $this->tier,
            'price_value' => (float) $this->price,
            'price' => $this->tier === 'free' ? 'Free' : self::formatRupiah((float) $this->price),
            'source_format' => $this->source_format,
            'format' => 'Blender Models',
            'formatExt' => '.'.strtolower($this->source_format ?: 'glb'),
            'formats_list' => $formatsList,
            'files' => $normalizedFiles,
            'files_count' => count($normalizedFiles),
            'file_size_bytes' => $totalBytes,
            'fileSize' => self::formatBytesStatic($totalBytes),
            'licensePackage' => [
                'count' => count($licenseEntries),
                'formats' => $licenseFormats,
                'total_bytes' => $licenseTotalBytes,
                'size_label' => self::formatBytesStatic($licenseTotalBytes),
                'locked' => true,
            ],
            'texturePackage' => [
                'count' => count($textureEntries),
                'formats' => $textureFormats,
                'total_bytes' => $textureTotalBytes,
                'size_label' => self::formatBytesStatic($textureTotalBytes),
                'locked' => true,
            ],
            'downloads_count' => $this->downloads_count,
            'downloads' => (string) $this->downloads_count,
            'is_published' => (bool) $this->is_published,
            'glb_url' => $publicGlbUrl,
            'previewGlbUrl' => $publicGlbUrl,
            'thumbnail_url' => $thumbnailUrl,
            'previewImage' => $thumbnailUrl,
            'author' => $authorName,
            'authorInitial' => $authorInitial,
            'polygons' => $triangles > 0 ? number_format($triangles).' tris' : (! empty($metadata['polygons']) ? (string) $metadata['polygons'] : null),
            'blenderVersion' => ! empty($metadata['blenderVersion']) ? (string) $metadata['blenderVersion'] : null,
            'textures' => ! empty($metadata['textures'])
                ? (string) $metadata['textures']
                : (count($textureEntries) > 0 ? count($textureEntries).' Map Tekstur' : null),
            'renderEngine' => ! empty($metadata['renderEngine']) ? (string) $metadata['renderEngine'] : null,
            'licenseType' => ! empty($metadata['licenseType']) ? (string) $metadata['licenseType'] : null,
            'tags' => array_values(array_filter(
                is_array($metadata['tags'] ?? null) ? $metadata['tags'] : [],
                static fn (mixed $item): bool => is_string($item) && trim($item) !== '',
            )),
            'includedFeatures' => array_values(array_filter(
                is_array($metadata['includedFeatures'] ?? null) ? $metadata['includedFeatures'] : [],
                static fn (mixed $item): bool => is_string($item) && trim($item) !== '',
            )),
            'metadata' => $safeMetadata,
            'viewer_config' => array_replace_recursive(self::defaultViewerConfig(), is_array($this->viewer_config) ? $this->viewer_config : []),
            'created_at' => $this->created_at?->format('d M Y'),
            'updated_at' => $this->updated_at?->format('d M Y H:i'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function normalizedFileEntries(bool $includePrivatePaths): array
    {
        $isPaidPublicAsset = ! $includePrivatePaths && $this->tier === 'premium' && (float) $this->price > 0;
        $hasGlb = $this->glb_path !== null && $this->glb_path !== '';
        $glbUrl = $includePrivatePaths && $hasGlb && $this->id
            ? '/superadmin/models/'.$this->id.'/preview-glb'
            : ((! $isPaidPublicAsset && $hasGlb) ? '/models/'.$this->slug.'/preview-glb' : null);
        $metadata = is_array($this->metadata) ? $this->metadata : [];
        $rawFiles = is_array($metadata['files'] ?? null) ? $metadata['files'] : [];
        $normalizedFiles = [];

        foreach ($rawFiles as $idx => $entry) {
            if (! is_array($entry) || empty($entry['path'])) {
                continue;
            }
            $fileId = (string) ($entry['id'] ?? 'file-'.($idx + 1));
            $ext = strtolower((string) ($entry['ext'] ?? pathinfo((string) $entry['path'], PATHINFO_EXTENSION) ?: 'glb'));
            $sizeBytes = max(0, (int) ($entry['size_bytes'] ?? 0));
            $filePrice = $this->tier === 'free' ? 0.0 : max(0.0, (float) ($entry['price'] ?? 0));
            $isPrimaryFile = (bool) ($entry['is_primary'] ?? ($idx === 0));
            $publicPreviewPath = ! empty($entry['preview_glb_path'])
                ? ltrim((string) $entry['preview_glb_path'], '/')
                : '';
            $hasPublicPreview = $publicPreviewPath !== ''
                && Storage::disk('public')->exists($publicPreviewPath);

            $previewGlbUrl = $isPaidPublicAsset
                ? null
                : ($hasPublicPreview
                    ? '/storage/'.$publicPreviewPath
                    : ($glbUrl ?: null));

            $item = [
                'id' => $fileId,
                'name' => (string) ($entry['name'] ?? basename((string) $entry['path'])),
                'ext' => $ext,
                'formatExt' => '.'.$ext,
                'size_bytes' => $sizeBytes,
                'size_label' => self::formatBytesStatic($sizeBytes),
                'price_value' => $filePrice,
                'price' => $this->tier === 'free' || $filePrice <= 0 ? 'Free' : self::formatRupiah($filePrice),
                'is_primary' => $isPrimaryFile,
                'download_endpoint' => '/models/'.$this->slug.'/download?file='.urlencode($fileId),
                'preview_glb_url' => $previewGlbUrl,
            ];

            if ($includePrivatePaths) {
                $item['url'] = '/storage/'.ltrim((string) $entry['path'], '/');
            }

            $normalizedFiles[] = $item;
        }

        if ($normalizedFiles === []) {
            $fallbackExt = strtolower($this->source_format ?: 'glb');
            $fallbackPrice = $this->tier === 'free' ? 0.0 : (float) $this->price;
            $normalizedFiles[] = [
                'id' => 'file-1',
                'name' => $this->slug.'.'.$fallbackExt,
                'ext' => $fallbackExt,
                'formatExt' => '.'.$fallbackExt,
                'size_bytes' => (int) $this->file_size_bytes,
                'size_label' => $this->formattedFileSize(),
                'price_value' => $fallbackPrice,
                'price' => $this->tier === 'free' ? 'Free' : self::formatRupiah($fallbackPrice),
                'is_primary' => true,
                'download_endpoint' => '/models/'.$this->slug.'/download?file=file-1',
                'preview_glb_url' => $glbUrl,
            ];
        }

        return $normalizedFiles;
    }

    /**
     * @param  list<array<string, mixed>>  $normalizedFiles
     */
    private function resolvedTotalSizeBytes(array $normalizedFiles): int
    {
        $sum = array_sum(array_map(
            static fn (array $f): int => (int) ($f['size_bytes'] ?? 0),
            $normalizedFiles,
        ));

        return $sum > 0 ? $sum : max(0, (int) $this->file_size_bytes);
    }
}
