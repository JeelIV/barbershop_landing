<?php

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\Feature;
use App\Models\Offering;
use App\Models\Page;
use App\Models\Plan;
use App\Models\Section;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Starting content. Safe to run again: existing rows are left alone,
 * so edits made in the admin panel are never overwritten.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->admin();
        $this->sections();

        $this->list(Feature::class, 'title', [
            ['icon' => 'ticket', 'title' => 'Booking tracking', 'description' => 'Clients check their booking with a code.'],
            ['icon' => 'users', 'title' => 'Client history', 'description' => 'Visits and spend for every client, found by phone number.'],
            ['icon' => 'receipt', 'title' => 'Invoices and PDF', 'description' => 'Email the invoice or save it as a PDF.'],
            ['icon' => 'scissors', 'title' => 'Services and products', 'description' => 'Your menu, prices and photos in one list.'],
            ['icon' => 'shield-check', 'title' => 'Roles and permissions', 'description' => 'Each person sees only what you allow.'],
            ['icon' => 'calendar-x', 'title' => 'Hours and closures', 'description' => 'Set opening hours, breaks and holidays.'],
            ['icon' => 'images', 'title' => 'Gallery and reviews', 'description' => 'Show your work and what clients say.'],
            ['icon' => 'magnifying-glass', 'title' => 'SEO settings', 'description' => 'Edit page titles and descriptions for search.'],
            ['icon' => 'fingerprint', 'title' => 'Fingerprint lock', 'description' => 'The staff app stays private on a shared counter.'],
            ['icon' => 'moon', 'title' => 'Dark mode', 'description' => 'Easy on the eyes during late shifts.'],
            ['icon' => 'percent', 'title' => 'Tips and sales tax', 'description' => 'Added up on every invoice.'],
        ]);

        $this->list(Offering::class, 'title', [
            ['icon' => 'paint-brush', 'title' => 'Your brand goes on', 'description' => 'Your shop name, logo, colors and photos on the website and the app.'],
            ['icon' => 'list-checks', 'title' => 'We load your shop', 'description' => 'Your services, prices, barbers and working hours.'],
            ['icon' => 'globe', 'title' => 'We put it online', 'description' => 'On your own domain, with email set up for confirmations and invoices.'],
            ['icon' => 'chalkboard-teacher', 'title' => 'We train your team', 'description' => 'A walkthrough for you and your barbers, and help when you need it.'],
        ]);

        $this->list(Plan::class, 'name', [
            ['name' => 'Website', 'tagline' => 'Booking website and front-desk panel', 'setup_price' => 499, 'monthly_price' => 49,
                'items' => ['Website under your shop name', 'Online booking and tracking', 'Front-desk admin panel', 'Invoices and reports', 'Email confirmations']],
            ['name' => 'Website + Staff app', 'tagline' => 'For shops with a team', 'setup_price' => 999, 'monthly_price' => 79, 'highlighted' => true,
                'items' => ['Everything in Website', 'Staff app for {platforms}', 'Fingerprint lock and dark mode', 'Roles and permissions per person']],
            ['name' => 'Custom', 'tagline' => 'Built around how you work', 'setup_price' => 2499, 'monthly_price' => 129, 'price_is_from' => true,
                'items' => ['Design made for your shop', 'Extra features built to order', 'Help with search listing and content']],
        ]);

        $this->list(Faq::class, 'question', [
            ['question' => 'Is there a fee when a new client books?', 'answer' => 'No. {brand} is not a marketplace. There is no per-booking fee and no cut of the haircut.'],
            ['question' => 'Can clients pay online?', 'answer' => 'Not today. The invoice records how a client paid, and you keep the card terminal you already use.'],
            ['question' => 'Do you send text message reminders?', 'answer' => 'Not today. Confirmations and invoices go by email.'],
            ['question' => 'Which phones does the staff app run on?', 'answer' => '{platforms}. The app is for you and your barbers.'],
            ['question' => 'Do my clients need an app?', 'answer' => 'No. They book on your website from any phone or computer, without creating an account.'],
            ['question' => 'I have more than one location. Does that work?', 'answer' => 'Each location runs as its own system today. Tell us how many you have and we will quote them together.'],
            ['question' => 'Who owns my client list?', 'answer' => 'You do. It is your shop’s data, and we hand you a copy when you ask.'],
        ]);

        $this->pages();
    }

    private function admin(): void
    {
        $email = env('ADMIN_EMAIL');
        $password = env('ADMIN_PASSWORD');

        if ($email && $password) {
            User::firstOrCreate(['email' => $email], ['name' => 'Admin', 'password' => $password]);
        }
    }

    private function sections(): void
    {
        // The stops of the journey, in order. The key tells the page where the camera goes.
        // key, part, name in admin, time, heading, text, highlight line, answer (problems only)
        $stops = [
            ['open', 'opening', 'Opening: the shop front', null, 'Online booking, front desk and barber app for your barbershop.', 'Clients book themselves. Your barbers see who is next. You see what you made. All under your own shop name.'],

            ['ring', 'problems', 'Problem: the phone', '10:00 AM', 'Your phone rings. Your hands are busy.', 'Stop mid-fade to answer, or let it ring. The client in the chair waits, or the caller gives up.',
                'One missed call can be a $35 cut gone.', 'Clients book on your website while you keep cutting.'],
            ['book', 'problems', 'Problem: double booking', '11:00 AM', 'Two people, one 2:30.', 'You wrote down Jordan. Someone else wrote down Marcus. Both show up, and one of them sits and waits.',
                'The one who waited may not come back.', 'A time that is taken no longer shows to anyone booking online.'],
            ['walkin', 'problems', 'Problem: walk-ins', '1:00 PM', '“Any time today?”', 'A walk-in is at the door. You are mid-cut, checking the day in your head, and you guess.',
                'They leave, or they wait longer than you said.', 'The calendar shows the open gaps. Tap one to add the walk-in.'],
            ['slips', 'problems', 'Problem: adding up', '8:00 PM', 'Closing time: cash, slips, calculator.', 'Every cut, tip and product, added up by hand after ten hours on your feet.',
                'One lost slip and the day’s numbers are wrong.', 'Checkout adds service, products, tip and tax, then makes the invoice.'],
            ['payday', 'problems', 'Problem: payday', 'Payday', '“I did more cuts than that.”', 'Your barber’s count and yours do not match, and nothing was written down the same way twice.',
                'Arguments over tips and commission.', 'Each invoice records who did the work, and commission is worked out from it.'],
            ['closed', 'problems', 'Problem: after hours', '11:00 PM', 'They want to book. You are closed.', 'Someone remembers they need a cut before Friday. Your door is locked and nobody answers.',
                'They may book with a shop that does.', 'Your website takes bookings day and night.'],
            ['math', 'problems', 'Calculator: what it costs', null, 'What do missed bookings cost you?', 'Move the two sliders. These are your numbers, not ours.'],

            ['turn', 'turn', 'The turn: what you get', '9:00 AM', 'Meet {brand}: one system for the whole shop.', 'A client books. Your desk sees it. Your barber gets it. You see the money.'],

            ['jordan', 'customer', 'Customer: needs a haircut', '10:00 AM', 'This is Jordan, your client.', 'Jordan needs a haircut, and does not want to phone anyone.'],
            ['site', 'customer', 'Customer: your website', '10:00 AM', 'Your own website, with your name on it.', 'Services, prices, barbers and photos, and one button: Book now.',
                'Fixes: the late-night booking'],
            ['time', 'customer', 'Customer: service, barber, time', '10:00 AM', 'They pick the service, barber and time.', 'Only open times show. Breaks and holidays are already blocked.',
                'Fixes: two people, one 2:30'],
            ['booked', 'customer', 'Customer: booking sent', '10:00 AM', 'Booked. You never touched the phone.', 'No account and no app. Jordan gets a code, and an email if they add one.',
                'Fixes: the phone ringing mid-cut'],
            ['calendar', 'bookings', 'Bookings: calendar', '10:01 AM', 'It lands on your calendar.', 'One column for each barber, so open gaps are easy to see.',
                'Fixes: “Any time today?”'],
            ['confirm', 'bookings', 'Bookings: confirm', '10:05 AM', 'Confirm it with one tap.', 'Or move it to another time or barber.'],
            ['unlock', 'barber', 'Barber: the app', '1:00 PM', 'Your barber has it on their phone.', 'The staff app can be locked with a fingerprint.'],
            ['next', 'barber', 'Barber: next up', '2:25 PM', 'Each barber sees who is next.', 'No shouting across the shop, no paper book.'],
            ['done', 'barber', 'Barber: cut done', '2:30 PM', 'Cut finished? One tap.', 'Checkout opens with the client and service already filled in.'],
            ['total', 'checkout', 'Checkout: total', '3:15 PM', 'The bill adds itself up.', 'Service, products, tip and sales tax.',
                'Fixes: adding up at closing time'],
            ['invoice', 'checkout', 'Checkout: invoice', '3:16 PM', 'Invoice made, money recorded.', 'Note how they paid, then email it or save a PDF.'],
            ['money', 'owner', 'Owner: today’s money', '6:00 PM', 'See today’s money, and who earned it.', 'Revenue, tips and each barber’s share, from the invoices.',
                'Fixes: the payday argument'],
            ['perms', 'owner', 'Owner: permissions', '6:30 PM', 'Your barbers see only what you allow.', 'Switch a screen off and it leaves their app at once.'],
            ['rules', 'owner', 'Owner: shop settings', '7:00 PM', 'Change your shop yourself.', 'Services, prices, hours, holidays, photos and reviews.'],
            ['close', 'ending', 'Ending: night', '9:00 PM', 'One booking. One day. Nothing missed.', null],
        ];

        foreach ($stops as $sort => $stop) {
            [$key, $part, $admin, $time, $title, $body, $tag, $answer] = array_pad($stop, 8, null);
            Section::firstOrCreate(['key' => $key], [
                'part' => $part, 'admin_name' => $admin, 'time_label' => $time,
                'title' => $title, 'body' => $body, 'tag' => $tag, 'answer' => $answer, 'sort' => $sort + 1,
            ]);
        }

        // Normal sections under the journey.
        $sections = [
            ['key' => 'compare', 'admin_name' => 'Before and After table', 'title' => 'Same day, two ways to run it.', 'body' => null],
            ['key' => 'included', 'admin_name' => 'Also included', 'title' => 'Also in the box.', 'body' => null],
            ['key' => 'services', 'admin_name' => 'Our setup service', 'title' => 'We set it up for you.', 'body' => 'You keep cutting. We do the computer part.'],
            ['key' => 'pricing', 'admin_name' => 'Pricing', 'title' => 'One flat price for the shop.',
                'body' => 'In US dollars. Not priced per barber, and nothing extra when a new client books.'],
            ['key' => 'faq', 'admin_name' => 'Questions', 'title' => 'Straight answers.', 'body' => null],
            ['key' => 'demo', 'admin_name' => 'Demo request form', 'title' => 'See it with your shop’s name on it.',
                'body' => 'Tell us about your shop. We will show you your website and app with your name on them.'],
        ];

        foreach ($sections as $sort => $section) {
            Section::firstOrCreate(['key' => $section['key']], $section + ['sort' => 90 + $sort * 10]);
        }
    }

    private function list(string $model, string $unique, array $rows): void
    {
        foreach ($rows as $sort => $row) {
            $model::firstOrCreate([$unique => $row[$unique]], $row + ['sort' => $sort * 10]);
        }
    }

    private function pages(): void
    {
        Page::firstOrCreate(['slug' => 'privacy'], ['title' => 'Privacy policy', 'body' => <<<'HTML'
            <p>This page explains what we do with the details you send through the demo request form.</p>
            <h2>What we collect</h2>
            <p>Your name, shop name, email, and, if you add them, your phone number, number of barbers and message.</p>
            <h2>Why we collect it</h2>
            <p>To reply to your request and arrange a demo. We do not sell your details or add you to a mailing list you did not ask for.</p>
            <h2>Your choices</h2>
            <p>Write to us to see, correct or delete what you sent.</p>
            HTML]);

        Page::firstOrCreate(['slug' => 'terms'], ['title' => 'Terms of use', 'body' => <<<'HTML'
            <p>This website describes our products and lets you request a demo.</p>
            <h2>Prices</h2>
            <p>Prices are shown in US dollars and can change. The price in your written agreement is the one that applies.</p>
            <h2>Sample data</h2>
            <p>Screens on this website show made-up names, bookings and amounts.</p>
            HTML]);
    }
}
