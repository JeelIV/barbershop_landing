<?php

namespace App\Support;

use Illuminate\Support\Facades\Storage;

class Images
{
    private const MAX_WIDTH = 1800;

    /** @return array{0: string, 1: int|null, 2: int|null} path, width, height */
    public static function toWebp(string $path): array
    {
        $disk = Storage::disk('public');

        if (! $disk->exists($path)) {
            return [$path, null, null];
        }

        $source = @imagecreatefromstring($disk->get($path));

        if (! $source) {
            return [$path, null, null];
        }

        if (imagesx($source) > self::MAX_WIDTH) {
            $source = imagescale($source, self::MAX_WIDTH);
        }

        imagepalettetotruecolor($source);
        imagesavealpha($source, true);

        $target = preg_replace('/\.\w+$/', '', $path).'.webp';

        ob_start();
        imagewebp($source, null, 82);
        $disk->put($target, ob_get_clean());

        if ($target !== $path) {
            $disk->delete($path);
        }

        return [$target, imagesx($source), imagesy($source)];
    }
}
