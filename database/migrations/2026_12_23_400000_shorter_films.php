<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* The videos of the fix are shorter now, so those stops say less.
       key => [column => [line as first written, new line]] */
    private const LINES = [
        'jordan' => [
            'body' => ['Across town, Jordan needs a haircut.', 'Jordan still books a haircut.'],
            'tag' => ['This time, nobody has to call you.', null],
        ],
        'booked' => [
            'body' => ['No account, and no app to download.', 'And your phone never rang.'],
            'tag' => ['And your phone never rang.', 'No account, and no app to download.'],
        ],
        'unlock' => ['body' => ['The staff app can be locked with a fingerprint.', 'It shows who is next.']],
        'money' => ['body' => ['On your computer or your phone: revenue, tips and each barber’s share.', 'On your computer or your phone.']],
    ];

    public function up(): void
    {
        foreach (self::LINES as $key => $columns) {
            foreach ($columns as $column => [$before, $after]) {
                // A line somebody has edited in the admin is left exactly as it is.
                DB::table('sections')->where('key', $key)->where($column, $before)->update([$column => $after]);
            }
        }

        /* "Who is next" is now said while the barber's app is unlocked, so it is no longer a part of its own. */
        DB::table('sections')->where('key', 'next')
            ->where('title', 'Each barber sees who is next.')->where('body', 'No shouting across the shop, no paper book.')
            ->update(['visible' => false]);

        Cache::forget('site.content');
    }
};
