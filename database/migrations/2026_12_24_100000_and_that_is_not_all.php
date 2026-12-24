<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /* What the products also do, that the page did not say yet. The first six come with a picture. */
    private const CARDS = [
        ['commission', 'percent', 'Commission, worked out for you.', 'Set a % for each service once. Every bill works out the barber’s share.'],
        ['products', 'storefront', 'Commission on products too.', 'Pomade goes on the same bill, and whoever sold it gets their share.'],
        ['pay', 'device-mobile', 'Each barber sees their own pay.', 'Tips and commission, on their phone. Nobody else’s.'],
        ['reports', 'chart-bar', 'Know what sells.', 'Your top services and products, and how people paid.'],
        ['hours', 'clock', 'Hours for every barber.', 'Their own times, breaks and days off. Clients only see times that work.'],
        ['together', 'users', 'Two services, one booking.', 'A fade with Sam and a beard trim with Alex, booked in one go.'],
    ];

    private const SMALL = [
        ['receipt', 'Discounts', 'Separate for services and for products.'],
        ['check-circle', 'First available barber', 'For clients who do not mind who cuts.'],
    ];

    public function up(): void
    {
        Schema::table('features', function (Blueprint $table) {
            $table->string('card')->nullable();
        });

        /* A new site gets all of this from the seeder. */
        if (DB::table('features')->exists()) {
            $now = now();
            $row = fn (string $icon, string $title, string $description, int $sort, ?string $card = null) => compact('icon', 'title', 'description', 'sort', 'card')
                + ['visible' => true, 'created_at' => $now, 'updated_at' => $now];

            $last = (int) DB::table('features')->max('sort') + 100;
            DB::table('features')->increment('sort', 100);
            foreach (self::CARDS as $i => [$card, $icon, $title, $description]) {
                DB::table('features')->insert($row($icon, $title, $description, $i * 10, $card));
            }
            foreach (self::SMALL as $i => [$icon, $title, $description]) {
                DB::table('features')->insert($row($icon, $title, $description, $last + ($i + 1) * 10));
            }

            /* Only words that are still the ones we wrote: the admin's own stay. */
            DB::table('features')->where('description', 'Visits and spend for every client, found by phone number.')->update(['description' => 'Every visit, found by phone number.']);
            DB::table('features')->where('title', 'SEO settings')->update(['title' => 'Page titles for Google']);
            DB::table('sections')->where('key', 'included')->where('title', 'Also in the box.')->update([
                'admin_name' => 'And that’s not all',
                'title' => 'And that’s not all.',
                'body' => '{brand} also does the everyday jobs that eat your time.',
            ]);
        }

        Cache::forget('site.content');
    }

    public function down(): void
    {
        DB::table('features')->whereNotNull('card')->delete();

        Schema::table('features', function (Blueprint $table) {
            $table->dropColumn('card');
        });

        Cache::forget('site.content');
    }
};
