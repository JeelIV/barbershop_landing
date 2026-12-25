<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const LAST_LINE = "\nOne booking. One day. Nothing missed.";

    /* Told by the three parts now. Switched off, not deleted: the admin can show them again. */
    private const RETIRED = [
        'pick', 'turn', 'jordan', 'site', 'time', 'booked', 'calendar', 'confirm', 'unlock', 'done', 'total', 'invoice', 'money', 'perms', 'rules', 'close',
    ];

    /* Part 3 of the story: the small questions of every day, and the end of it all. It takes the place of the choice of problems. */
    public function up(): void
    {
        $before = DB::table('sections')->whereIn('key', ['quit', 'quit-fix'])->max('sort');
        if ($before === null || DB::table('sections')->where('key', 'more')->exists()) {
            return; // an empty database: the seeder writes this line
        }

        $sort = $before + 1;
        if (DB::table('sections')->whereIn('sort', [$sort, $sort + 1])->exists()) {
            DB::table('sections')->where('sort', '>=', $sort)->whereNotNull('part')->increment('sort', 2);
        }

        DB::table('sections')->insert([
            'key' => 'more', 'part' => 'more', 'sort' => $sort, 'admin_name' => 'Part 3: everybody asks you',
            'title' => 'Two problems down. Your day has more.',
            'body' => "Can I have Friday off?\nWhat’s my share?\nCan I get a receipt?\nEverybody asks you.",
            'visible' => true, 'created_at' => now(), 'updated_at' => now(),
        ]);
        DB::table('sections')->insert([
            'key' => 'more-fix', 'part' => 'more', 'sort' => $sort + 1, 'admin_name' => 'Part 3: the fix, and the end',
            'title' => 'You can’t be everywhere. {brand} can.',
            'body' => "It’s on the calendar.\nIt’s in the app.\nIt’s in your email.\nAnd you? You just cut hair.\nBookings. Barbers. Bills. All in one place.",
            'visible' => true, 'created_at' => now(), 'updated_at' => now(),
        ]);

        /* The shop at night ends part 3 now. */
        $fix = DB::table('sections')->where('key', 'quit-fix')->value('body');
        if (str_ends_with((string) $fix, self::LAST_LINE)) {
            DB::table('sections')->where('key', 'quit-fix')->update(['body' => substr($fix, 0, -strlen(self::LAST_LINE))]);
        }

        DB::table('sections')->whereIn('key', self::RETIRED)->update(['visible' => false]);

        Cache::forget('site.content');
    }

    public function down(): void
    {
        DB::table('sections')->whereIn('key', ['more', 'more-fix'])->delete();
        DB::table('sections')->whereIn('key', self::RETIRED)->update(['visible' => true]);

        $fix = DB::table('sections')->where('key', 'quit-fix')->value('body');
        if (is_string($fix) && ! str_ends_with($fix, self::LAST_LINE)) {
            DB::table('sections')->where('key', 'quit-fix')->update(['body' => $fix.self::LAST_LINE]);
        }

        Cache::forget('site.content');
    }
};
