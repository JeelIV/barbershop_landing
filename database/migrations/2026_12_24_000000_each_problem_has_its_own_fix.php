<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /* The second half of each problem's short video, in its own words: what fixes it, how it works, what the shop gets. */
    private const FIXES = [
        'ring' => "Online booking\nClients book on your website.\nNo call to miss.",
        'book' => "One client per time\nClients see only free times.\nTwo people can’t take the same one.",
        'walkin' => "One calendar\nYour calendar shows who is free.\nTap the gap, and the walk-in is booked.",
        'closed' => "Open all night\nYour website takes bookings all night.\nYou wake up to new bookings.",
        'slips' => "Automatic checkout\nEvery bill adds itself up.\nNo slips to count.",
        'payday' => "Clear numbers\nEvery cut is saved with the barber’s name.\nNothing to argue about.",
    ];

    public function up(): void
    {
        Schema::table('sections', function (Blueprint $table) {
            $table->text('fix')->nullable();
        });

        foreach (self::FIXES as $key => $fix) {
            DB::table('sections')->where('key', $key)->update(['fix' => $fix]);
        }

        Cache::forget('site.content');
    }

    public function down(): void
    {
        Schema::table('sections', function (Blueprint $table) {
            $table->dropColumn('fix');
        });

        Cache::forget('site.content');
    }
};
