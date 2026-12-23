<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* Each problem in three plain sentences: what happens, why it is a problem, what you lose.
       key => [heading as first written, new heading, new text, new cost line] */
    private const ROWS = [
        'ring' => ['Your phone rings. Your hands are busy.', 'The phone rings while you’re cutting.', 'You can’t answer, so the caller hangs up.', 'That’s a $35 cut, gone.'],
        'book' => ['Two people, one 2:30.', 'Two people get the same time.', 'It’s a paper book, so nobody notices.', 'One has to wait, and may not come back.'],
        'walkin' => ['“Any time today?”', 'A walk-in asks, “Any time today?”', 'You don’t know your free times, so you guess.', 'They leave, or they wait too long.'],
        'closed' => ['They want to book. You are closed.', 'At night, your shop can’t take bookings.', 'Someone wants a cut, but nobody answers.', 'They book with another shop.'],
        'slips' => ['Closing time: cash, slips, calculator.', 'At closing, you add up the day by hand.', 'Cash, paper slips and a calculator.', 'Lose one slip, and the total is wrong.'],
        'payday' => ['“I did more cuts than that.”', 'On payday, your numbers don’t match.', 'You counted 7 cuts. Your barber says 9.', 'Now you’re arguing about money.'],
    ];

    public function up(): void
    {
        foreach (self::ROWS as $key => [$before, $title, $body, $tag]) {
            // A heading somebody has edited in the admin is left exactly as it is.
            DB::table('sections')->where('key', $key)->where('title', $before)->update(compact('title', 'body', 'tag'));
        }

        Cache::forget('site.content');
    }
};
