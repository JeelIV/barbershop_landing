<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* The first screen says what this is in everyday words.
       column => [line as first written, new line] */
    private const LINES = [
        'title' => ['Online booking, front desk and barber app for your barbershop.', 'A booking website and app for your barbershop.'],
        'body' => [
            'Clients book themselves. Your barbers see who is next. You see what you made. All under your own shop name.',
            'Customers book their haircut online, day or night. Your barbers see who is next. You see the money you made. All with your shop’s name on it.',
        ],
    ];

    public function up(): void
    {
        foreach (self::LINES as $column => [$before, $after]) {
            // A line somebody has edited in the admin is left exactly as it is.
            DB::table('sections')->where('key', 'open')->where($column, $before)->update([$column => $after]);
        }

        Cache::forget('site.content');
    }
};
