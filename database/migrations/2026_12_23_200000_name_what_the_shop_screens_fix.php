<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* The page now puts "This fixes: …" in front of these three lines itself, as it does on the customer's screens.
       key => [line as first written, new line] */
    private const TAGS = [
        'calendar' => ['Fixes: “Any time today?”', 'A walk-in? Tap a free time.'],
        'total' => ['Fixes: adding up at closing time', 'No more adding up by hand.'],
        'money' => ['Fixes: the payday argument', 'Every cut is on record.'],
    ];

    public function up(): void
    {
        foreach (self::TAGS as $key => [$before, $tag]) {
            // A line somebody has edited in the admin is left exactly as it is.
            DB::table('sections')->where('key', $key)->where('tag', $before)->update(compact('tag'));
        }

        Cache::forget('site.content');
    }
};
