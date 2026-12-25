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
            ['card' => 'commission', 'icon' => 'percent', 'title' => 'Commission, worked out for you.', 'description' => 'Set a % for each service once. Every bill works out the barber’s share.'],
            ['card' => 'products', 'icon' => 'storefront', 'title' => 'Commission on products too.', 'description' => 'Pomade goes on the same bill, and whoever sold it gets their share.'],
            ['card' => 'pay', 'icon' => 'device-mobile', 'title' => 'Each barber sees their own pay.', 'description' => 'Tips and commission, on their phone. Nobody else’s.'],
            ['card' => 'reports', 'icon' => 'chart-bar', 'title' => 'Know what sells.', 'description' => 'Your top services and products, and how people paid.'],
            ['card' => 'hours', 'icon' => 'clock', 'title' => 'Hours for every barber.', 'description' => 'Their own times, breaks and days off. Clients only see times that work.'],
            ['card' => 'together', 'icon' => 'users', 'title' => 'Two services, one booking.', 'description' => 'A fade with Sam and a beard trim with Alex, booked in one go.'],
            ['icon' => 'ticket', 'title' => 'Booking tracking', 'description' => 'Clients check their booking with a code.'],
            ['icon' => 'users', 'title' => 'Client history', 'description' => 'Every visit, found by phone number.'],
            ['icon' => 'receipt', 'title' => 'Invoices and PDF', 'description' => 'Email the invoice or save it as a PDF.'],
            ['icon' => 'scissors', 'title' => 'Services and products', 'description' => 'Your menu, prices and photos in one list.'],
            ['icon' => 'shield-check', 'title' => 'Roles and permissions', 'description' => 'Each person sees only what you allow.'],
            ['icon' => 'calendar-x', 'title' => 'Hours and closures', 'description' => 'Set opening hours, breaks and holidays.'],
            ['icon' => 'images', 'title' => 'Gallery and reviews', 'description' => 'Show your work and what clients say.'],
            ['icon' => 'magnifying-glass', 'title' => 'Page titles for Google', 'description' => 'Edit page titles and descriptions for search.'],
            ['icon' => 'fingerprint', 'title' => 'Fingerprint lock', 'description' => 'The staff app stays private on a shared counter.'],
            ['icon' => 'moon', 'title' => 'Dark mode', 'description' => 'Easy on the eyes during late shifts.'],
            ['icon' => 'percent', 'title' => 'Tips and sales tax', 'description' => 'Added up on every invoice.'],
            ['icon' => 'receipt', 'title' => 'Discounts', 'description' => 'Separate for services and for products.'],
            ['icon' => 'check-circle', 'title' => 'First available barber', 'description' => 'For clients who do not mind who cuts.'],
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
                'items' => ['Everything in Website', 'Staff app for {platforms}', 'Each barber sees their own bookings', 'Tips and commission added up', 'You decide who sees what']],
            ['name' => 'Custom', 'tagline' => 'Built around how you work', 'setup_price' => 2499, 'monthly_price' => 129, 'price_is_from' => true,
                'items' => ['Design made for your shop', 'Extra features built to order', 'Help with search listing and content']],
        ]);

        $this->list(Faq::class, 'question', [
            ['question' => 'Is there a fee when a new client books?', 'answer' => 'No. {brand} is not a marketplace. There is no per-booking fee and no cut of the haircut.'],
            ['question' => 'Who owns my client list?', 'answer' => 'You do. It is your shop’s data, and we hand you a copy when you ask.'],
            ['question' => 'Do my clients need an app?', 'answer' => 'No. They book on your website from any phone or computer, without creating an account.'],
            ['question' => 'Which phones does the staff app run on?', 'answer' => '{platforms}. The app is for you and your barbers.'],
            ['question' => 'Can clients pay online?', 'answer' => 'Not today. The invoice records how a client paid, and you keep the card terminal you already use.'],
            ['question' => 'Do you send text message reminders?', 'answer' => 'Not today. Confirmations and invoices go by email.'],
            ['question' => 'I have more than one location. Does that work?', 'answer' => 'Each location runs as its own system today. Tell us how many you have and we will quote them together.'],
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
        // key, part, name in admin, time, heading, text, highlight line, answer and fix (problems only)
        $stops = [
            ['open', 'opening', 'Opening: the shop front', null, 'A booking website and app for your barbershop.', 'Customers book their haircut online, day or night. Your barbers see who is next. You see the money you made. All with your shop’s name on it.'],
            // The heading closes the trailer; each line of the text is the caption of one of its six scenes.
            ['trailer', 'opening', 'Opening: the trailer', null, '{brand}: one system for the whole shop.',
                "The phone rings. You’re mid-cut.\nYou miss it. That’s \$35 gone.\nNow clients book online while you cut.\nIt lands on your calendar.\nYour barber sees who is next.\nYou see today’s money, and who earned it."],
            // Ten seconds: the heading and each line of the text are one scene, and the highlight line ends it.
            ['clients', 'clients', 'Part 1: losing clients', null, 'Your best client just got a haircut.',
                "Not from you.\nMarcus called. No answer.\nCame in. Shop full.\nTried at night. Closed.\nAnd you never knew.", '−$600 a year. One client, $35 every 3 weeks.'],
            // It follows by itself. It takes what is lost from the line above, and crosses it out at the end.
            ['clients-fix', 'clients', 'Part 1: the fix', null, 'Your shop closes. {brand} doesn’t.',
                "Marcus books on your website.\nAt work.\nOn the bus.\nAt midnight.\nOnly free times show. So no double booking.\nIt lands on your calendar.\nA walk-in? You see who is free.\nOne tap, and it’s booked.\nYour best client just got a haircut.\nFrom you."],
            // Part 2 is built the same way: ten seconds, then the fix.
            ['quit', 'quit', 'Part 2: losing your best barber', null, 'Your best barber just quit.',
                "Over one haircut.\nNine cuts done. You paid for eight.\nYou didn’t notice. Alex did.", '−$1,400 a week. 8 cuts a day, 5 days, $35 each.'],
            ['quit-fix', 'quit', 'Part 2: the fix', null, 'Paper forgets. {brand} doesn’t.',
                "Cut finished? One tap.\nThe bill adds itself up, with Alex’s name on it.\nPayday. Alex sees nine. You see nine.\nEvery client is on your list.\nAnd you see today’s money, on your computer or your phone.\nYour best barber is still here."],
            // Part 3: the small questions of every day. Its fix ends the story.
            ['more', 'more', 'Part 3: everybody asks you', null, 'Two problems down. Your day has more.',
                "Can I have Friday off?\nWhat’s my share?\nCan I get a receipt?\nEverybody asks you."],
            ['more-fix', 'more', 'Part 3: the fix, and the end', null, 'You can’t be everywhere. {brand} can.',
                "It’s on the calendar.\nIt’s in the app.\nIt’s in your email.\nAnd you? You just cut hair.\nBookings. Barbers. Bills. All in one place."],

            // Told by the three parts now. The choice and the older, longer story are switched off; the six problems fill the Before and After table.
            ['pick', 'pick', 'Choose a problem', null, 'Which of these happens in your shop?', 'Tap one to see how it’s fixed.'],

            ['ring', 'problems', 'Problem: the phone', '10:00 AM', 'You’re cutting, so you miss the call.', null,
                'That’s a $35 cut, gone.', 'Clients book on your website while you keep cutting.',
                "Online booking\nClients book on your website.\nNo call to miss."],
            ['book', 'problems', 'Problem: double booking', '11:00 AM', 'Your book has two people at the same time.', null,
                'One may not come back.', 'A time that is taken no longer shows to anyone booking online.',
                "One client per time\nClients see only free times.\nTwo people can’t take the same one."],
            ['walkin', 'problems', 'Problem: walk-ins', '1:00 PM', 'A walk-in asks for a time. You can only guess.', null,
                'So they walk out.', 'The calendar shows the open gaps. Tap one to add the walk-in.',
                "One calendar\nYour calendar shows who is free.\nTap the gap, and the walk-in is booked."],
            ['closed', 'problems', 'Problem: after hours', '11:00 PM', 'At night, nobody answers your phone.', null,
                'So they book somewhere else.', 'Your website takes bookings day and night.',
                "Open all night\nYour website takes bookings all night.\nYou wake up to new bookings."],

            ['slips', 'problems', 'Problem: adding up', '8:00 PM', 'At closing, you add up slips by hand.', null,
                'Lose one, and the total is wrong.', 'Checkout adds service, products, tip and tax, then makes the invoice.',
                "Automatic checkout\nEvery bill adds itself up.\nNo slips to count."],
            ['payday', 'problems', 'Problem: payday', 'Payday', 'On payday, you say 7 cuts. Your barber says 9.', null,
                'Now you’re arguing about money.', 'Each invoice records who did the work, and commission is worked out from it.',
                "Clear numbers\nEvery cut is saved with the barber’s name.\nNothing to argue about."],
            ['turn', 'turn', 'The turn: what you get', '9:00 AM', 'Meet {brand}: one system for the whole shop.', 'A client books. Your desk sees it. Your barber gets it. You see the money.'],

            ['jordan', 'customer', 'Customer: needs a haircut', '9:00 PM', 'It’s 9 PM, and your shop is closed.', 'Jordan still books a haircut.'],
            ['site', 'customer', 'Customer: your website', '9:00 PM', 'Jordan opens your website.', 'Your shop’s name, your services, your prices.',
                'It takes bookings day and night.'],
            ['time', 'customer', 'Customer: service, barber, time', '9:01 PM', 'Jordan picks a service, a barber and a time.', 'Only free times show.',
                'Two people can’t pick the same time.'],
            ['booked', 'customer', 'Customer: booking sent', '9:02 PM', 'A name and a phone number, and it’s sent.', 'And your phone never rang.',
                'No account, and no app to download.'],
            ['calendar', 'bookings', 'Bookings: calendar', '9:00 AM', 'It lands on your calendar.', 'One column for each barber, so open gaps are easy to see.',
                'A walk-in? Tap a free time.'],
            ['confirm', 'bookings', 'Bookings: confirm', '9:05 AM', 'Confirm it with one tap.', 'Or move it to another time or barber.'],
            ['unlock', 'barber', 'Barber: the app', '1:00 PM', 'Your barber has it on their phone.', 'It shows who is next.'],
            ['next', 'barber', 'Barber: next up', '2:25 PM', 'Each barber sees who is next.', 'No shouting across the shop, no paper book.'],
            ['done', 'barber', 'Barber: cut done', '2:30 PM', 'Cut finished? One tap.', 'Checkout opens with the client and service already filled in.'],
            ['total', 'checkout', 'Checkout: total', '3:15 PM', 'The bill adds itself up.', 'Service, products, tip and sales tax.',
                'No more adding up by hand.'],
            ['invoice', 'checkout', 'Checkout: invoice', '3:16 PM', 'Invoice made, money recorded.', 'Note how they paid, then email it or save a PDF.'],
            ['money', 'owner', 'Owner: today’s money', '6:00 PM', 'See today’s money, and who earned it.', 'On your computer or your phone.',
                'Every cut is on record.'],
            ['perms', 'owner', 'Owner: permissions', '6:30 PM', 'Your barbers see only what you allow.', 'Switch a screen off and it leaves their app at once.'],
            ['rules', 'owner', 'Owner: shop settings', '7:00 PM', 'Change your shop yourself.', 'Services, prices, hours, holidays, photos and reviews.'],
            ['close', 'ending', 'Ending: night', '9:00 PM', 'One booking. One day. Nothing missed.', null],
        ];

        foreach ($stops as $sort => $stop) {
            [$key, $part, $admin, $time, $title, $body, $tag, $answer, $fix] = array_pad($stop, 9, null);
            Section::firstOrCreate(['key' => $key], [
                'part' => $part, 'admin_name' => $admin, 'time_label' => $time,
                'title' => $title, 'body' => $body, 'tag' => $tag, 'answer' => $answer, 'fix' => $fix, 'sort' => $sort + 1,
                'visible' => in_array($part, ['opening', 'clients', 'quit', 'more', 'problems'], true),
            ]);
        }

        // Normal sections under the journey.
        $sections = [
            ['key' => 'products', 'admin_name' => 'The four products', 'title' => 'What your shop gets.', 'body' => 'Four screens, one booking. Nobody types it twice.', 'sort' => 60],
            ['key' => 'morning', 'admin_name' => 'The next morning', 'title' => 'Good morning.', 'body' => 'Your website took bookings while you slept.', 'sort' => 65],
            ['key' => 'included', 'admin_name' => 'The small jobs', 'title' => 'The small jobs, done too.', 'body' => 'Pay, products, hours and reports. {brand} does the adding up.', 'sort' => 70],
            ['key' => 'reviews', 'admin_name' => 'What shops say', 'title' => 'Hear it from other shops.', 'body' => 'Their shops, their words.', 'sort' => 75],
            ['key' => 'math', 'admin_name' => 'Calculator: what it costs', 'title' => 'What do missed bookings cost you?', 'body' => 'Move the two sliders. These are your numbers, not ours.', 'sort' => 80],
            ['key' => 'pricing', 'admin_name' => 'Pricing', 'title' => 'One flat price for the shop.',
                'body' => 'In US dollars. Not priced per barber, and nothing extra when a new client books.', 'sort' => 90],
            ['key' => 'services', 'admin_name' => 'Our setup service', 'title' => 'We set it up for you.', 'body' => 'This is what the one-time setup pays for. You keep cutting.', 'sort' => 100],
            ['key' => 'faq', 'admin_name' => 'Questions', 'title' => 'Straight answers.', 'body' => null, 'sort' => 110],
            ['key' => 'demo', 'admin_name' => 'Demo request form', 'title' => 'Book your demo the way your clients will book a cut.',
                'body' => 'Pick a time. You will see the website and the app with your shop’s name on them.', 'sort' => 120],
            // Told by the story now. Switched off: the admin can show it again.
            ['key' => 'compare', 'admin_name' => 'Before and After table', 'title' => 'Same day, two ways to run it.', 'body' => null, 'sort' => 130, 'visible' => false],
        ];

        foreach ($sections as $section) {
            Section::firstOrCreate(['key' => $section['key']], $section);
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
            <p>Your name, shop name, email, and, if you add them, your phone number, number of barbers, message, and the day and time you picked for the demo with your time zone.</p>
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
