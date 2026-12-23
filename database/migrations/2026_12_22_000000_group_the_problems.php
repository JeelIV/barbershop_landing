<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* The problems now play as two films, so each film's stops sit together. */
    public function up(): void
    {
        foreach (['ring', 'book', 'walkin', 'closed', 'slips', 'payday'] as $i => $key) {
            DB::table('sections')->where('key', $key)->update(['sort' => $i + 2]);
        }

        // The calculator leaves the journey for the ordinary page, above the Before and After table.
        DB::table('sections')->where('key', 'math')->update(['part' => null, 'sort' => 85]);

        Cache::forget('site.content');
    }

    public function down(): void
    {
        foreach (['ring', 'book', 'walkin', 'slips', 'payday', 'closed', 'math'] as $i => $key) {
            DB::table('sections')->where('key', $key)->update(['sort' => $i + 2]);
        }
        DB::table('sections')->where('key', 'math')->update(['part' => 'problems']);

        Cache::forget('site.content');
    }
};
