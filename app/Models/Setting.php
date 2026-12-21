<?php

namespace App\Models;

use App\Models\Concerns\FlushesSiteCache;
use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    use FlushesSiteCache;

    protected $guarded = ['id'];

    public static function put(string $key, mixed $value): void
    {
        static::updateOrCreate(['key' => $key], ['value' => json_encode($value)]);
    }

    /** Stored values merged over the defaults. */
    public static function values(): array
    {
        $stored = static::query()->pluck('value', 'key')
            ->map(fn (?string $value) => json_decode((string) $value, true))
            ->all();

        return array_merge(config('site.defaults'), $stored);
    }
}
