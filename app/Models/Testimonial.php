<?php

namespace App\Models;

use App\Models\Concerns\FlushesSiteCache;
use App\Support\Images;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\HtmlString;
use Illuminate\Support\Str;

class Testimonial extends Model
{
    use FlushesSiteCache;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['visible' => 'boolean', 'permission' => 'boolean'];
    }

    protected static function booted(): void
    {
        static::saving(function (Testimonial $review) {
            // Nobody's words, name or face goes on the page without their yes.
            if (! $review->permission) {
                $review->setAttribute('visible', false); // in here, ->visible is a setting of the model itself
            }
            if ($review->isDirty('photo') && $review->photo) {
                [$review->photo] = Images::toWebp($review->photo, 900);
            }
        });
    }

    /** The words as they were said, with the strongest of them marked. */
    public static function marked(string $quote, ?string $highlight): HtmlString
    {
        $quote = e(self::bare($quote));
        $strong = e(self::bare((string) $highlight));

        return new HtmlString($strong === '' ? $quote : Str::replaceFirst($strong, "<mark>{$strong}</mark>", $quote));
    }

    /** Without the quotation marks somebody pasted along with it: the page puts its own. */
    public static function bare(string $text): string
    {
        return preg_replace('/^[\s"“”„«»]+|[\s"“”„«»]+$/u', '', $text);
    }
}
