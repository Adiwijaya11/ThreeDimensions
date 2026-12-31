<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;

class ThumbnailOptimizer
{
    private const MAX_WIDTH = 1280;

    private const MAX_HEIGHT = 960;

    private const TARGET_MAX_BYTES = 262144; // 256 KB

    /**
     * Resize and compress a raster image into a sharp, lightweight WebP thumbnail (target <= 256 KB).
     * Falls back to storing the raw file if GD/WebP is unavailable or bytes are not a valid raster image.
     */
    public function optimizeAndStore(
        string $sourcePath,
        string $baseName,
        string $fallbackExtension = 'webp',
        string $disk = 'public',
        string $directory = 'models/thumbnails',
    ): string {
        $rawBytes = @file_get_contents($sourcePath);
        if ($rawBytes === false || $rawBytes === '') {
            throw new \RuntimeException('File thumbnail tidak dapat dibaca.');
        }

        $webpBytes = $this->encodeToWebp($rawBytes);
        if ($webpBytes !== null) {
            $relativePath = trim($directory, '/')."/{$baseName}.webp";
            Storage::disk($disk)->put($relativePath, $webpBytes);

            return $relativePath;
        }

        $safeExt = preg_replace('/[^a-z0-9]/', '', strtolower($fallbackExtension)) ?: 'png';
        $relativePath = trim($directory, '/')."/{$baseName}.{$safeExt}";
        Storage::disk($disk)->put($relativePath, $rawBytes);

        return $relativePath;
    }

    /**
     * Convert raw raster bytes to resized WebP bytes under TARGET_MAX_BYTES when possible.
     */
    public function encodeToWebp(string $rawBytes): ?string
    {
        if (! extension_loaded('gd') || ! function_exists('imagewebp') || ! function_exists('imagecreatefromstring')) {
            return null;
        }

        $source = @imagecreatefromstring($rawBytes);
        if ($source === false) {
            return null;
        }

        try {
            $srcWidth = imagesx($source);
            $srcHeight = imagesy($source);
            if ($srcWidth <= 0 || $srcHeight <= 0) {
                return null;
            }

            if (function_exists('imagepalettetotruecolor')) {
                @imagepalettetotruecolor($source);
            }
            @imagealphablending($source, true);
            @imagesavealpha($source, true);

            $scale = min(
                1.0,
                self::MAX_WIDTH / $srcWidth,
                self::MAX_HEIGHT / $srcHeight,
            );

            $targetWidth = max(1, (int) round($srcWidth * $scale));
            $targetHeight = max(1, (int) round($srcHeight * $scale));

            $canvas = $source;
            $createdCanvas = false;

            if ($targetWidth !== $srcWidth || $targetHeight !== $srcHeight) {
                $resized = imagecreatetruecolor($targetWidth, $targetHeight);
                if ($resized !== false) {
                    imagealphablending($resized, false);
                    imagesavealpha($resized, true);
                    $transparent = imagecolorallocatealpha($resized, 0, 0, 0, 127);
                    imagefilledrectangle($resized, 0, 0, $targetWidth, $targetHeight, $transparent);
                    imagecopyresampled(
                        $resized,
                        $source,
                        0,
                        0,
                        0,
                        0,
                        $targetWidth,
                        $targetHeight,
                        $srcWidth,
                        $srcHeight,
                    );
                    $canvas = $resized;
                    $createdCanvas = true;
                }
            }

            $bestBytes = null;
            foreach ([90, 86, 82, 78, 72] as $quality) {
                ob_start();
                $ok = @imagewebp($canvas, null, $quality);
                $encoded = ob_get_clean();

                if (! $ok || ! is_string($encoded) || $encoded === '') {
                    continue;
                }

                $bestBytes = $encoded;
                if (strlen($encoded) <= self::TARGET_MAX_BYTES) {
                    break;
                }
            }

            if ($createdCanvas) {
                imagedestroy($canvas);
            }

            return $bestBytes;
        } finally {
            imagedestroy($source);
        }
    }
}
