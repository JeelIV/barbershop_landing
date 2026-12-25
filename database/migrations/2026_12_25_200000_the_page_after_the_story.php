<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /* Where each section stood, and where it stands now: the price comes right after what missed bookings cost, then the setup. */
    private const ORDER = [
        'products' => [60, 60], 'included' => [70, 70], 'math' => [85, 80], 'pricing' => [90, 90],
        'services' => [80, 100], 'faq' => [100, 110], 'demo' => [110, 120], 'compare' => [90, 130],
    ];

    /* [section, column, old words, new words]. Words somebody wrote in the admin stay. */
    private const WORDS = [
        ['products', 'body', 'One system, four parts. They all share the same bookings.', 'Four screens, one booking. Nobody types it twice.'],
        ['included', 'title', 'And that’s not all.', 'The small jobs, done too.'],
        ['included', 'body', '{brand} also does the everyday jobs that eat your time.', 'Pay, products, hours and reports. {brand} does the adding up.'],
        ['services', 'body', 'You keep cutting. We do the computer part.', 'This is what the one-time setup pays for. You keep cutting.'],
        ['demo', 'title', 'See it with your shop’s name on it.', 'Book your demo the way your clients will book a cut.'],
        ['demo', 'body', 'Tell us about your shop. We will show you your website and app with your name on them.', 'Pick a time. You will see the website and the app with your shop’s name on them.'],
    ];

    /* The strong answers first. */
    private const QUESTIONS = [
        'Is there a fee when a new client books?' => [0, 0], 'Who owns my client list?' => [60, 10],
        'Do my clients need an app?' => [40, 20], 'Which phones does the staff app run on?' => [30, 30],
        'Can clients pay online?' => [10, 40], 'Do you send text message reminders?' => [20, 50],
        'I have more than one location. Does that work?' => [50, 60],
    ];

    private const APP_BEFORE = ['Everything in Website', 'Staff app for {platforms}', 'Fingerprint lock and dark mode', 'Roles and permissions per person'];

    private const APP_NOW = ['Everything in Website', 'Staff app for {platforms}', 'Each barber sees their own bookings', 'Tips and commission added up', 'You decide who sees what'];

    private const PRIVACY = [
        'your phone number, number of barbers and message.',
        'your phone number, number of barbers, message, and the day and time you picked for the demo with your time zone.',
    ];

    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->date('demo_day')->nullable()->after('barbers');
            $table->string('demo_time', 20)->nullable()->after('demo_day');
            $table->string('timezone', 64)->nullable()->after('demo_time');
        });

        if (! DB::table('sections')->where('key', 'products')->exists()) {
            return; // an empty database: the seeder writes the content
        }

        $this->arrange(0, 1);
        $this->rewrite(2, 3);

        DB::table('sections')->insertOrIgnore([
            'key' => 'morning', 'admin_name' => 'The next morning', 'title' => 'Good morning.', 'sort' => 65,
            'body' => 'Your website took bookings while you slept.', 'visible' => true, 'created_at' => now(), 'updated_at' => now(),
        ]);

        /* Told by the story now. Switched off, not deleted. */
        DB::table('sections')->where('key', 'compare')->update(['visible' => false]);
        DB::table('settings')->where('key', 'show_calculator')->update(['value' => 'false']);

        $this->swap('plans', 'items', json_encode(self::APP_BEFORE), json_encode(self::APP_NOW));
        $this->privacy(...self::PRIVACY);
        Cache::forget('site.content');
    }

    public function down(): void
    {
        Schema::table('leads', fn (Blueprint $table) => $table->dropColumn(['demo_day', 'demo_time', 'timezone']));

        DB::table('sections')->where('key', 'morning')->delete();
        DB::table('sections')->where('key', 'compare')->update(['visible' => true]);
        $this->arrange(1, 0);
        $this->rewrite(3, 2);
        $this->swap('plans', 'items', json_encode(self::APP_NOW), json_encode(self::APP_BEFORE));
        $this->privacy(...array_reverse(self::PRIVACY));
        Cache::forget('site.content');
    }

    /* An order somebody made in the admin stays as it is. */
    private function arrange(int $from, int $to): void
    {
        foreach ([['sections', 'key', self::ORDER], ['faqs', 'question', self::QUESTIONS]] as [$table, $name, $rows]) {
            $now = DB::table($table)->whereIn($name, array_keys($rows))->pluck('sort', $name);
            if ($now->contains(fn ($sort, $row) => (int) $sort !== $rows[$row][$from])) {
                continue;
            }
            foreach ($rows as $row => $sorts) {
                DB::table($table)->where($name, $row)->update(['sort' => $sorts[$to]]);
            }
        }
    }

    private function rewrite(int $from, int $to): void
    {
        foreach (self::WORDS as $words) {
            DB::table('sections')->where('key', $words[0])->where($words[1], $words[$from])->update([$words[1] => $words[$to]]);
        }
    }

    /* Compared as data: a database may write the same list with other spaces or escapes. */
    private function swap(string $table, string $column, string $from, string $to): void
    {
        foreach (DB::table($table)->get(['id', $column]) as $row) {
            if (json_decode((string) $row->$column, true) === json_decode($from, true)) {
                DB::table($table)->where('id', $row->id)->update([$column => $to]);
            }
        }
    }

    private function privacy(string $from, string $to): void
    {
        $body = (string) DB::table('pages')->where('slug', 'privacy')->value('body');
        if (str_contains($body, $from)) {
            DB::table('pages')->where('slug', 'privacy')->update(['body' => str_replace($from, $to, $body)]);
        }
    }
};
