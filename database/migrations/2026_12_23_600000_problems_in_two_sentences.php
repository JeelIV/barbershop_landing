<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* Each problem is two sentences now: what happens, and what it costs.
       key => [[heading, text, cost] as before, [heading, cost] now] */
    private const LINES = [
        'ring' => [
            ['The phone rings while you’re cutting.', 'You can’t answer, so the caller hangs up.', 'That’s a $35 cut, gone.'],
            ['You’re cutting, so you miss the call.', 'That’s a $35 cut, gone.'],
        ],
        'book' => [
            ['Two people get the same time.', 'It’s a paper book, so nobody notices.', 'One has to wait, and may not come back.'],
            ['Your book has two people at the same time.', 'One may not come back.'],
        ],
        'walkin' => [
            ['A walk-in asks, “Any time today?”', 'You don’t know your free times, so you guess.', 'They leave, or they wait too long.'],
            ['A walk-in asks for a time. You can only guess.', 'So they walk out.'],
        ],
        'closed' => [
            ['At night, your shop can’t take bookings.', 'Someone wants a cut, but nobody answers.', 'They book with another shop.'],
            ['At night, nobody answers your phone.', 'So they book somewhere else.'],
        ],
        'slips' => [
            ['At closing, you add up the day by hand.', 'Cash, paper slips and a calculator.', 'Lose one slip, and the total is wrong.'],
            ['At closing, you add up slips by hand.', 'Lose one, and the total is wrong.'],
        ],
        'payday' => [
            ['On payday, your numbers don’t match.', 'You counted 7 cuts. Your barber says 9.', 'Now you’re arguing about money.'],
            ['On payday, you say 7 cuts. Your barber says 9.', 'Now you’re arguing about money.'],
        ],
    ];

    public function up(): void
    {
        foreach (self::LINES as $key => [[$title, $body, $tag], [$heading, $cost]]) {
            // A problem somebody has edited in the admin is left exactly as it is.
            DB::table('sections')->where('key', $key)->where('title', $title)->where('body', $body)->where('tag', $tag)
                ->update(['title' => $heading, 'body' => null, 'tag' => $cost]);
        }

        Cache::forget('site.content');
    }
};
