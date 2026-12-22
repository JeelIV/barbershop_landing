<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /* The headings as they were first seeded. A row still carrying one was never edited. */
    private const BEFORE = [
        'open' => 'Your barbershop, under your own name.',
        'ring' => 'The phone rings mid-cut.',
        'book' => 'Two clients, one chair.',
        'slips' => 'What did you make today?',
        'turn' => 'Now run the same day with {brand}.',
        'jordan' => 'Jordan needs a haircut.',
        'site' => 'Your own website.',
        'time' => 'Only open times show.',
        'booked' => 'Booking received.',
        'calendar' => 'It is on the calendar.',
        'confirm' => 'Confirm with one tap.',
        'unlock' => 'The shop in your barber’s pocket.',
        'next' => 'Who is next, at a glance.',
        'done' => 'Cut done? Tap Complete.',
        'total' => 'It adds itself up.',
        'invoice' => 'Invoice done.',
        'money' => 'Today’s takings, in one place.',
        'perms' => 'You decide who sees what.',
        'rules' => 'Your shop, your rules.',
        'close' => 'One booking. One day. Nothing missed.',
    ];

    private const ORDER = [
        'open', 'ring', 'book', 'walkin', 'slips', 'payday', 'closed', 'math', 'turn', 'jordan', 'site', 'time', 'booked',
        'calendar', 'confirm', 'unlock', 'next', 'done', 'total', 'invoice', 'money', 'perms', 'rules', 'close',
    ];

    public function up(): void
    {
        Schema::table('sections', function (Blueprint $table) {
            // The line under the text: what a problem costs, or which problem a screen fixes.
            $table->string('tag')->nullable()->after('body');
            // How the product handles a problem, for the Before and After table.
            $table->string('answer')->nullable()->after('tag');
        });

        // Stops the story no longer has.
        DB::table('sections')->whereIn('key', ['crowd', 'method', 'pick', 'details'])->delete();

        // Unedited stops are removed so the seeder adds them again with the new wording. Edited ones stay.
        foreach (self::BEFORE as $key => $title) {
            DB::table('sections')->where('key', $key)->where('title', $title)->delete();
        }
        foreach (self::ORDER as $sort => $key) {
            DB::table('sections')->where('key', $key)->update(['sort' => $sort + 1]);
        }

        DB::table('sections')->where('key', 'demo')->where('title', 'Close the day with your shop on screen.')
            ->update(['title' => 'See it with your shop’s name on it.']);

        Cache::forget('site.content');
    }

    public function down(): void
    {
        Schema::table('sections', function (Blueprint $table) {
            $table->dropColumn(['tag', 'answer']);
        });
    }
};
