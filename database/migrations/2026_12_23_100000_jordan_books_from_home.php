<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* Jordan books from home, in the evening, after the shop has shut.
       key => [heading as first written, time, new heading, new text, new last line] */
    private const ROWS = [
        'jordan' => ['This is Jordan, your client.', '9:00 PM', 'It’s 9 PM, and your shop is closed.', 'Across town, Jordan needs a haircut.', 'This time, nobody has to call you.'],
        'site' => ['Your own website, with your name on it.', '9:00 PM', 'Jordan opens your website.', 'Your shop’s name, your services, your prices.', 'It takes bookings day and night.'],
        'time' => ['They pick the service, barber and time.', '9:01 PM', 'Jordan picks a service, a barber and a time.', 'Only free times show.', 'Two people can’t pick the same time.'],
        'booked' => ['Booked. You never touched the phone.', '9:02 PM', 'A name and a phone number, and it’s sent.', 'No account, and no app to download.', 'And your phone never rang.'],
    ];

    /* The booking is seen the next morning. key => [time as first written, new time] */
    private const TIMES = [
        'calendar' => ['10:01 AM', '9:00 AM'],
        'confirm' => ['10:05 AM', '9:05 AM'],
    ];

    public function up(): void
    {
        foreach (self::ROWS as $key => [$before, $time_label, $title, $body, $tag]) {
            // A heading somebody has edited in the admin is left exactly as it is.
            DB::table('sections')->where('key', $key)->where('title', $before)->update(compact('time_label', 'title', 'body', 'tag'));
        }

        foreach (self::TIMES as $key => [$before, $after]) {
            DB::table('sections')->where('key', $key)->where('time_label', $before)->update(['time_label' => $after]);
        }

        Cache::forget('site.content');
    }
};
