<?php

namespace App\Console\Commands;

use App\Models\ThreeDModel;
use App\Services\ThumbnailOptimizer;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class OptimizeThumbnailsCommand extends Command
{
    protected $signature = 'thumbnails:optimize';

    protected $description = 'Kompres semua thumbnail model 3D yang sudah ada menjadi WebP ringan (<= 150 KB).';

    public function handle(ThumbnailOptimizer $optimizer): int
    {
        $disk = Storage::disk('public');
        $models = ThreeDModel::query()->whereNotNull('thumbnail_path')->get();

        $converted = 0;
        $beforeBytes = 0;
        $afterBytes = 0;

        foreach ($models as $model) {
            $oldPath = (string) $model->thumbnail_path;
            if ($oldPath === '' || ! $disk->exists($oldPath)) {
                continue;
            }

            $oldSize = $disk->size($oldPath);
            $beforeBytes += $oldSize;

            $isAlreadySmallWebp = str_ends_with(strtolower($oldPath), '.webp') && $oldSize <= 153600;
            if ($isAlreadySmallWebp) {
                $afterBytes += $oldSize;

                continue;
            }

            $fullPath = $disk->path($oldPath);
            $newBase = ($model->slug ?: 'model-'.$model->id).'-'.Str::lower(Str::random(4));
            $newPath = $optimizer->optimizeAndStore($fullPath, $newBase, pathinfo($oldPath, PATHINFO_EXTENSION) ?: 'png');

            $newSize = $disk->exists($newPath) ? $disk->size($newPath) : $oldSize;
            $afterBytes += $newSize;

            $model->thumbnail_path = $newPath;
            $model->save();

            if ($newPath !== $oldPath && $disk->exists($oldPath)) {
                $disk->delete($oldPath);
            }

            $converted++;
            $this->line(sprintf(
                '  %s: %.1f KB -> %.1f KB (%s)',
                $model->title,
                $oldSize / 1024,
                $newSize / 1024,
                $newPath,
            ));
        }

        $this->info(sprintf(
            'Selesai: %d thumbnail dioptimalkan. Total: %.1f KB -> %.1f KB.',
            $converted,
            $beforeBytes / 1024,
            $afterBytes / 1024,
        ));

        return self::SUCCESS;
    }
}
