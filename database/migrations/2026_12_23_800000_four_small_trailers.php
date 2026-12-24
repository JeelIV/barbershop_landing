<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* Beside the first trailer, one small trailer for each of the four things a shop gets. */
    public function up(): void
    {
        $after = DB::table('sections')->where('key', 'trailer')->first() ?? DB::table('sections')->where('key', 'open')->first();
        if (! $after) {
            return; // an empty database: the seeder writes these lines
        }

        $tours = [
            ['tour-customer', 'Small trailer: booking website', 'Booking website', 'Clients book it themselves, day or night.',
                "It’s 9 PM. You’re closed.\nYour website isn’t.\nBooked. Your phone never rang."],
            ['tour-desk', 'Small trailer: front desk', 'Front desk', 'Bookings, walk-ins and checkout in one place.',
                "Bookings and walk-ins, one calendar.\nConfirm with one tap.\nThe bill adds itself up."],
            ['tour-barber', 'Small trailer: barber app', 'Barber app', 'Each barber sees who is next.',
                "Your barber has it on their phone.\nIt shows who is next.\nCut finished? One tap."],
            ['tour-owner', 'Small trailer: owner view', 'Owner view', 'Today’s money, and who earned it.',
                "See today’s money.\nOn your computer or your phone.\nBarbers see only what you allow."],
        ];

        $tours = array_values(array_filter($tours, fn ($tour) => ! DB::table('sections')->where('key', $tour[0])->exists()));

        DB::table('sections')->where('sort', '>', $after->sort)->whereNotNull('part')->increment('sort', count($tours));

        foreach ($tours as $i => [$key, $admin, $title, $tag, $body]) {
            DB::table('sections')->insert([
                'key' => $key, 'part' => 'trailers', 'sort' => $after->sort + 1 + $i, 'admin_name' => $admin,
                'title' => $title, 'tag' => $tag, 'body' => $body, 'visible' => true, 'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        Cache::forget('site.content');
    }
};
