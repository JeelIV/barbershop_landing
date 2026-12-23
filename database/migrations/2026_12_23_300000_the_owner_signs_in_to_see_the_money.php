<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* The money is shown on the owner's computer and phone now, not on a board in the shop. */
    private const BEFORE = 'Revenue, tips and each barber’s share, from the invoices.';

    private const AFTER = 'On your computer or your phone: revenue, tips and each barber’s share.';

    public function up(): void
    {
        // A line somebody has edited in the admin is left exactly as it is.
        DB::table('sections')->where('key', 'money')->where('body', self::BEFORE)->update(['body' => self::AFTER]);

        Cache::forget('site.content');
    }
};
