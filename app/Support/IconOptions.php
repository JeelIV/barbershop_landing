<?php

namespace App\Support;

class IconOptions
{
    /** Icons shipped in resources/svg, for the admin dropdown. */
    public static function all(): array
    {
        return collect(glob(resource_path('svg/*-duotone.svg')))
            ->mapWithKeys(function (string $file) {
                $name = basename($file, '-duotone.svg');

                return [$name => ucfirst(str_replace('-', ' ', $name))];
            })
            ->all();
    }
}
