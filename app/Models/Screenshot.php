<?php

namespace App\Models;

use App\Models\Concerns\FlushesSiteCache;
use App\Support\Images;
use Illuminate\Database\Eloquent\Model;

class Screenshot extends Model
{
    use FlushesSiteCache;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['visible' => 'boolean'];
    }

    protected static function booted(): void
    {
        // Every upload becomes a sized WebP so the page stays light.
        static::saving(function (Screenshot $shot) {
            if ($shot->isDirty('image') && $shot->image) {
                [$shot->image, $shot->width, $shot->height] = Images::toWebp($shot->image);
            }
        });
    }
}
