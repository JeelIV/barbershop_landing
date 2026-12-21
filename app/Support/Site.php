<?php

namespace App\Support;

use App\Models\Faq;
use App\Models\Feature;
use App\Models\Offering;
use App\Models\Plan;
use App\Models\Screenshot;
use App\Models\Section;
use App\Models\Setting;
use App\Models\Testimonial;
use Illuminate\Support\Facades\Cache;

/** All landing page content, cached as plain arrays until the admin changes something. */
class Site
{
    private const KEY = 'site.content';

    public static function content(): array
    {
        $content = Cache::rememberForever(self::KEY, function () {
            $list = fn (string $model) => $model::query()
                ->where('visible', true)->orderBy('sort')->orderBy('id')->get()->toArray();

            return [
                'settings' => Setting::values(),
                'sections' => $list(Section::class),
                'features' => $list(Feature::class),
                'plans' => $list(Plan::class),
                'offerings' => $list(Offering::class),
                'faqs' => $list(Faq::class),
                'testimonials' => $list(Testimonial::class),
                'screenshots' => $list(Screenshot::class),
            ];
        });

        // Merged after the cache, so a setting added by an update never breaks an already cached page.
        $content['settings'] += config('site.defaults');

        return $content;
    }

    public static function flush(): void
    {
        Cache::forget(self::KEY);
    }

    /** "Android and iPhone" or "Android", depending on the iPhone switch. */
    public static function platforms(array $settings): string
    {
        return $settings['iphone_status'] === 'available' ? 'Android and iPhone' : 'Android';
    }

    /** Lets admin text use {brand} and {platforms}. */
    public static function text(?string $value, array $settings): string
    {
        $platforms = self::platforms($settings);

        if ($settings['iphone_status'] === 'soon') {
            $platforms .= ' (iPhone coming soon)';
        }

        return strtr((string) $value, ['{brand}' => $settings['brand_name'], '{platforms}' => $platforms]);
    }
}
