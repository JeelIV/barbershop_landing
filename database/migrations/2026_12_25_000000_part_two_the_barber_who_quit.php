<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* Part 2 of the story: the best barber quits over a lost slip, told in ten seconds, and then its fix, which ends the story. */
    public function up(): void
    {
        $before = DB::table('sections')->whereIn('key', ['clients', 'clients-fix'])->max('sort');
        if ($before === null || DB::table('sections')->where('key', 'quit')->exists()) {
            return; // an empty database: the seeder writes this line
        }

        $sort = $before + 1;
        if (DB::table('sections')->whereIn('sort', [$sort, $sort + 1])->exists()) {
            DB::table('sections')->where('sort', '>=', $sort)->whereNotNull('part')->increment('sort', 2);
        }

        DB::table('sections')->insert([
            'key' => 'quit', 'part' => 'quit', 'sort' => $sort, 'admin_name' => 'Part 2: losing your best barber',
            'title' => 'Your best barber just quit.',
            'body' => "Over one haircut.\nNine cuts done. You paid for eight.\nYou didn’t notice. Alex did.",
            'tag' => '−$1,400 a week. 8 cuts a day, 5 days, $35 each.', 'visible' => true, 'created_at' => now(), 'updated_at' => now(),
        ]);
        DB::table('sections')->insert([
            'key' => 'quit-fix', 'part' => 'quit', 'sort' => $sort + 1, 'admin_name' => 'Part 2: the fix',
            'title' => 'Paper forgets. {brand} doesn’t.',
            'body' => "Cut finished? One tap.\nThe bill adds itself up, with Alex’s name on it.\nPayday. Alex sees nine. You see nine.\nEvery client is on your list.\nAnd you see today’s money, on your computer or your phone.\nYour best barber is still here.\nOne booking. One day. Nothing missed.",
            'visible' => true, 'created_at' => now(), 'updated_at' => now(),
        ]);

        Cache::forget('site.content');
    }

    public function down(): void
    {
        DB::table('sections')->whereIn('key', ['quit', 'quit-fix'])->delete();
        Cache::forget('site.content');
    }
};
