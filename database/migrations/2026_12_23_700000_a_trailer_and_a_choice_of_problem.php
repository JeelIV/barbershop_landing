<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* Nobody has to watch the whole story now: a trailer on the first screen, six problems to choose from
       after it, and the four products on the ordinary page. */
    public function up(): void
    {
        $open = DB::table('sections')->where('key', 'open')->first();
        if (! $open) {
            return; // an empty database: the seeder writes these lines
        }

        /* Makes room for two lines right after the opening. */
        if (! DB::table('sections')->whereIn('key', ['trailer', 'pick'])->exists()) {
            DB::table('sections')->where('sort', '>', $open->sort)->whereNotNull('part')->increment('sort', 2);
        }

        $new = [
            [
                'key' => 'trailer', 'part' => 'opening', 'sort' => $open->sort + 1, 'admin_name' => 'Opening: the 15-second trailer',
                'title' => '{brand}: one system for the whole shop.',
                'body' => "The phone rings. You’re mid-cut.\nYou miss it. That’s \$35 gone.\nNow clients book online while you cut.\nAnd it lands on your calendar.",
            ],
            [
                'key' => 'pick', 'part' => 'pick', 'sort' => $open->sort + 2, 'admin_name' => 'Choose a problem',
                'title' => 'Which of these happens in your shop?', 'body' => 'Tap one to see how it’s fixed.',
            ],
            [
                'key' => 'products', 'part' => null, 'sort' => 60, 'admin_name' => 'The four products',
                'title' => 'What your shop gets.', 'body' => 'One system, four parts. They all share the same bookings.',
            ],
        ];

        foreach ($new as $section) {
            if (! DB::table('sections')->where('key', $section['key'])->exists()) {
                DB::table('sections')->insert($section + ['visible' => true, 'created_at' => now(), 'updated_at' => now()]);
            }
        }

        Cache::forget('site.content');
    }
};
