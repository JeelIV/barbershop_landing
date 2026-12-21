<?php

namespace App\Models\Concerns;

use App\Support\Site;

/** Any change in the admin panel clears the cached landing page content. */
trait FlushesSiteCache
{
    protected static function bootFlushesSiteCache(): void
    {
        static::saved(fn () => Site::flush());
        static::deleted(fn () => Site::flush());
    }
}
