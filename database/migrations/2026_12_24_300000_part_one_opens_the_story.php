<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* The story starts by itself after the first screen: part 1, losing clients, told in ten seconds, and then its fix. */
    public function up(): void
    {
        $open = DB::table('sections')->where('key', 'open')->first();
        if (! $open || DB::table('sections')->where('key', 'clients')->exists()) {
            return; // an empty database: the seeder writes this line
        }

        $sort = (DB::table('sections')->where('key', 'trailer')->value('sort') ?? $open->sort) + 1;
        if (DB::table('sections')->whereIn('sort', [$sort, $sort + 1])->exists()) {
            DB::table('sections')->where('sort', '>=', $sort)->whereNotNull('part')->increment('sort', 2);
        }

        DB::table('sections')->insert([
            'key' => 'clients', 'part' => 'clients', 'sort' => $sort, 'admin_name' => 'Part 1: losing clients',
            'title' => 'Your best client just got a haircut.',
            'body' => "Not from you.\nMarcus called. No answer.\nCame in. Shop full.\nTried at night. Closed.\nAnd you never knew.",
            'tag' => '−$600 a year. One client, $35 every 3 weeks.', 'visible' => true, 'created_at' => now(), 'updated_at' => now(),
        ]);
        DB::table('sections')->insert([
            'key' => 'clients-fix', 'part' => 'clients', 'sort' => $sort + 1, 'admin_name' => 'Part 1: the fix',
            'title' => 'Your shop closes. {brand} doesn’t.',
            'body' => "Marcus books on your website.\nAt work.\nOn the bus.\nAt midnight.\nOnly free times show. So no double booking.\nIt lands on your calendar.\nA walk-in? You see who is free.\nOne tap, and it’s booked.\nYour best client just got a haircut.\nFrom you.",
            'visible' => true, 'created_at' => now(), 'updated_at' => now(),
        ]);

        Cache::forget('site.content');
    }

    public function down(): void
    {
        DB::table('sections')->whereIn('key', ['clients', 'clients-fix'])->delete();
        Cache::forget('site.content');
    }
};
