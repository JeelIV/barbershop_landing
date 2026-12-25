<?php

namespace App\Support;

use Illuminate\Support\Facades\Storage;

class Images
{
    private const MAX_WIDTH = 1800;

    /** @return array{0: string, 1: int|null, 2: int|null} path, width, height */
    public static function toWebp(string $path, int $widest = self::MAX_WIDTH): array
    {
        $disk = Storage::disk('public');

        if (! $disk->exists($path)) {
            return [$path, null, null];
        }

        $source = @imagecreatefromstring($disk->get($path));

        if (! $source) {
            return [$path, null, null];
        }

        $source = self::upright($source, $disk->get($path));

        if (imagesx($source) > $widest) {
            $source = imagescale($source, $widest);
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

    /** A phone saves a photo as it was held and only notes which way is up. WebP keeps no such note, so it is turned here. */
    private static function upright(\GdImage $image, string $data): \GdImage
    {
        if (! function_exists('exif_read_data') || ! str_starts_with($data, "\xFF\xD8")) {
            return $image;
        }

        $turn = [3 => 180, 6 => -90, 8 => 90][@exif_read_data('data://image/jpeg;base64,'.base64_encode($data))['Orientation'] ?? 1] ?? 0;

        return $turn ? imagerotate($image, $turn, 0) : $image;
    }
}
