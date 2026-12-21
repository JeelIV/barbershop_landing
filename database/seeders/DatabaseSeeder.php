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
            ['icon' => 'envelope-simple', 'title' => 'Follow-up emails', 'description' => 'A reminder to come back after a visit.'],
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
            ['question' => 'Do you send text message reminders?', 'answer' => 'Not today. Confirmations, invoices and follow-ups go by email.'],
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
        $sections = [
            ['key' => 'hero', 'admin_name' => 'Top of page', 'time_label' => '9:00 AM',
                'title' => 'Your barbershop, under your own name.',
                'body' => 'A booking website, a front-desk panel and a phone app for your barbers, set up for your shop. No marketplace listing, no fee for new clients.'],
            ['key' => 'problem', 'admin_name' => 'The problem', 'time_label' => '9:15 AM',
                'title' => 'A marketplace puts your shop in a crowd.',
                'body' => 'A listing is rented space. Your own site is yours: your name on it, your prices, your client list.',
                'points' => ['Other shops show up beside yours', 'Some charge a fee for new clients they say they sent', 'Your client list lives inside their system']],
            ['key' => 'booking', 'admin_name' => 'Client website and booking', 'time_label' => '10:00 AM',
                'title' => 'Clients book on your website.',
                'body' => 'They pick a service, a barber and a time, then get an email and a code to track the booking. Try it. What you choose here follows you down the page.',
                'points' => ['No client account to create', 'Only open times are offered', 'Booking tracking by code']],
            ['key' => 'calendar', 'admin_name' => 'Front desk calendar', 'time_label' => '11:30 AM',
                'title' => 'Your front desk sees the whole day.',
                'body' => 'One column for each barber. Tap a booking, then tap a new time or another chair to reschedule it.',
                'points' => ['Confirm, reschedule or cancel', 'Breaks and working hours', 'Holiday closures']],
            ['key' => 'app', 'admin_name' => 'Staff app', 'time_label' => '1:00 PM',
                'title' => 'Your barbers carry it in their pocket.',
                'body' => 'An app for you and your team, on {platforms}. See who is next, confirm a booking, ring up a sale and check earnings between cuts.',
                'points' => ['Next client and today’s calendar', 'One tap to confirm', 'New sale from the middle button', 'Fingerprint lock and dark mode']],
            ['key' => 'checkout', 'admin_name' => 'Checkout and invoice', 'time_label' => '2:30 PM',
                'title' => 'Checkout in a few taps.',
                'body' => 'Service, products, tip and sales tax add up on one invoice. Email it or save it as a PDF. You keep your own card terminal and record how the client paid.'],
            ['key' => 'reports', 'admin_name' => 'Reports and team', 'time_label' => '6:00 PM',
                'title' => 'Know how the day went.',
                'body' => 'Revenue, tips and each barber’s earnings. You decide who sees what, and can change it without anyone signing out.'],
            ['key' => 'included', 'admin_name' => 'Also included', 'time_label' => '7:00 PM',
                'title' => 'Also in the box.', 'body' => null],
            ['key' => 'services', 'admin_name' => 'Our setup service', 'time_label' => '7:30 PM',
                'title' => 'We set it up for you.', 'body' => 'You keep cutting. We do the computer part.'],
            ['key' => 'pricing', 'admin_name' => 'Pricing', 'time_label' => '8:00 PM',
                'title' => 'One flat price for the shop.',
                'body' => 'In US dollars. Not priced per barber, and nothing extra when a new client books.'],
            ['key' => 'faq', 'admin_name' => 'Questions', 'time_label' => '8:30 PM',
                'title' => 'Straight answers.', 'body' => null],
            ['key' => 'demo', 'admin_name' => 'Demo request form', 'time_label' => '9:00 PM',
                'title' => 'Close the day with your shop on screen.',
                'body' => 'Tell us about your shop. We will show you your website and app with your name on them.'],
        ];

        foreach ($sections as $sort => $section) {
            Section::firstOrCreate(['key' => $section['key']], $section + ['sort' => $sort * 10]);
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
