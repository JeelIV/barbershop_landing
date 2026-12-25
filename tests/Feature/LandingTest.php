<?php

use App\Filament\Pages\SiteSettings;
use App\Filament\Resources\FaqResource\Pages\ManageFaqs;
use App\Filament\Resources\FeatureResource\Pages\ManageFeatures;
use App\Filament\Resources\LeadResource\Pages\ManageLeads;
use App\Filament\Resources\OfferingResource\Pages\ManageOfferings;
use App\Filament\Resources\PageResource\Pages\ManagePages;
use App\Filament\Resources\PlanResource\Pages\ManagePlans;
use App\Filament\Resources\ScreenshotResource\Pages\ManageScreenshots;
use App\Filament\Resources\SectionResource\Pages\ManageSections;
use App\Filament\Resources\TestimonialResource\Pages\ManageTestimonials;
use App\Models\Feature;
use App\Models\Lead;
use App\Models\Plan;
use App\Models\Screenshot;
use App\Models\Section;
use App\Models\Setting;
use App\Models\Testimonial;
use App\Models\User;
use App\Support\Images;
use App\Support\Site;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;

beforeEach(fn () => $this->seed());

/* The older, longer story and the choice between single problems: switched off, but the admin can have them back. */
$oldStory = fn () => Section::whereNotIn('key', ['next'])->get()->each->update(['visible' => true]);

$lead = fn (array $over = []) => array_merge([
    'name' => 'Pat', 'shop_name' => 'Corner Cuts', 'email' => 'pat@example.com', 'consent' => '1',
], $over);

it('says what is sold on the first screen and never names the first client', function () {
    $html = $this->get('/')->assertOk()->assertSee('Customers book their haircut online, day or night.', false)->assertSee('All with your shop’s name on it.', false)->assertSee('See how it works')->assertSee('data-sound', false)->assertSee('data-film-go', false)->getContent();

    // The first client's name is spelled backwards-by-13 so it is not in the repository either.
    expect(strtolower($html))->not->toContain(str_rot13('ebfra'));
});

it('opens the story by itself: part 1 in ten seconds, right after the first screen', function () {
    $html = $this->get('/')->assertSeeInOrder([
        'id="stop-open"', 'href="#stop-clients" data-jump data-listen>', '<span>See how it works</span>', 'id="stop-clients"', 'Your best client just got a haircut.',
        'Not from you.', 'Marcus called. No answer.', 'Came in. Shop full.', 'Tried at night. Closed.', 'And you never knew.', '−$600 a year. One client, $35 every 3 weeks.', 'id="stop-quit"',
    ], false)->getContent();
    expect(substr_count($html, 'data-stop="clients"'))->toBe(1);

    /* What is recorded is what the page starts with. */
    $part = Section::where('key', 'clients')->first();
    $voice = json_decode(file_get_contents(resource_path('js/film/voice.json')), true);
    expect([$part->title, ...explode("\n", $part->body)])->toBe(array_column($voice['clients']['phrases'], 'text'))
        ->and($voice['clients']['length'])->toBeLessThan(9.9)
        ->and(public_path('audio/film/clients-voice.m4a'))->toBeFile();

    $part->update(['visible' => false]);

    $this->get('/')->assertDontSee('Your best client just got a haircut.')->assertDontSee('Your shop closes.')->assertSee('href="#stop-quit" data-jump data-listen>', false);

    /* Without the first two it starts at the third. */
    Section::where('key', 'quit')->first()->update(['visible' => false]);
    $this->get('/')->assertSee('href="#stop-more" data-jump data-listen>', false);
});

it('answers part 1 with its fix, right behind it', function () {
    $html = $this->get('/')->assertSeeInOrder([
        'id="stop-clients"', 'And you never knew.', 'id="stop-clients-fix"', 'Your shop closes. ChairThread doesn’t.',
        'Marcus books on your website.', 'At work.', 'On the bus.', 'At midnight.', 'Only free times show. So no double booking.', 'It lands on your calendar.',
        'A walk-in? You see who is free.', 'One tap, and it’s booked.', 'Your best client just got a haircut.', 'From you.', 'id="stop-quit"',
    ], false)->getContent();
    expect(substr_count($html, 'data-stop="clients-fix"'))->toBe(1);

    $fix = Section::where('key', 'clients-fix')->first();
    $voice = json_decode(file_get_contents(resource_path('js/film/voice.json')), true)['clients-fix'];
    expect(explode("\n", str_replace('{brand}', 'ChairThread', "{$fix->title}\n{$fix->body}")))->toBe(array_column($voice['phrases'], 'text'))
        ->and(public_path('audio/film/clients-fix-voice.m4a'))->toBeFile();

    $fix->update(['visible' => false]);

    $this->get('/')->assertSee('And you never knew.')->assertDontSee('Your shop closes.');
});

it('goes on with part 2: ten seconds about the barber who quit, then its fix', function () {
    $html = $this->get('/')->assertSeeInOrder([
        'id="stop-clients-fix"', 'id="stop-quit"', 'Your best barber just quit.', 'Over one haircut.', 'Nine cuts done. You paid for eight.', 'You didn’t notice. Alex did.',
        '−$1,400 a week. 8 cuts a day, 5 days, $35 each.', 'id="stop-quit-fix"', 'Paper forgets. ChairThread doesn’t.', 'Cut finished? One tap.', 'The bill adds itself up, with Alex’s name on it.',
        'Payday. Alex sees nine. You see nine.', 'Every client is on your list.', 'And you see today’s money, on your computer or your phone.',
        'Your best barber is still here.', 'id="stop-more"',
    ], false)->assertDontSee('One booking. One day.')->getContent();

    $voice = json_decode(file_get_contents(resource_path('js/film/voice.json')), true);
    foreach (['quit', 'quit-fix'] as $key) {
        expect(substr_count($html, "data-stop=\"$key\""))->toBe(1);

        /* What is recorded is what the page starts with. */
        $part = Section::where('key', $key)->first();
        expect(explode("\n", str_replace('{brand}', 'ChairThread', "{$part->title}\n{$part->body}")))->toBe(array_column($voice[$key]['phrases'], 'text'))
            ->and(public_path("audio/film/$key-voice.m4a"))->toBeFile();
    }
    expect($voice['quit']['length'])->toBeLessThan(9.9);

    Section::where('key', 'quit-fix')->first()->update(['visible' => false]);
    $this->get('/')->assertSee('You didn’t notice. Alex did.')->assertDontSee('Paper forgets.');

    Section::where('key', 'quit-fix')->first()->update(['visible' => true]);
    Section::where('key', 'quit')->first()->update(['visible' => false]);
    $this->get('/')->assertSee('And you never knew.')->assertDontSee('Your best barber just quit.')->assertDontSee('Paper forgets.');
});

it('ends with part 3: the questions of every day, each with its answer, and the button', function () {
    $html = $this->get('/')->assertSeeInOrder([
        'id="stop-quit-fix"', 'id="stop-more"', 'Two problems down. Your day has more.', 'Can I have Friday off?', 'What’s my share?', 'Can I get a receipt?', 'Everybody asks you.',
        'id="stop-more-fix"', 'You can’t be everywhere. ChairThread can.', 'It’s on the calendar.', 'It’s in the app.', 'It’s in your email.', 'And you? You just cut hair.',
        'Bookings. Barbers. Bills. All in one place.', 'href="#demo"', 'id="products"',
    ], false)->getContent();

    $voice = json_decode(file_get_contents(resource_path('js/film/voice.json')), true);
    foreach (['more', 'more-fix'] as $key) {
        expect(substr_count($html, "data-stop=\"$key\""))->toBe(1);

        /* What is recorded is what the page starts with. */
        $part = Section::where('key', $key)->first();
        expect(explode("\n", str_replace('{brand}', 'ChairThread', "{$part->title}\n{$part->body}")))->toBe(array_column($voice[$key]['phrases'], 'text'))
            ->and(public_path("audio/film/$key-voice.m4a"))->toBeFile();
    }
    expect($voice['more']['length'])->toBeLessThan(9.9);

    Section::where('key', 'more')->first()->update(['visible' => false]);
    $this->get('/')->assertSee('Your best barber is still here.')->assertDontSee('Everybody asks you.')->assertDontSee('You can’t be everywhere.');
});

it('shows the figures of part 3 as the products add them up', function () {
    $html = $this->get('/')->assertSee('Nobody can book Riley')->getContent();
    preg_match('/data-earned>(.*?)<\/div>/s', $html, $card);
    preg_match_all('/\$([\d.]+)/', $card[1], $money);
    [$total, $services, $products, $tip] = array_map('floatval', $money[1]);
    expect(round($services + $products + $tip, 2))->toBe($total);
});

it('tells three parts and nothing else: no choice of problems, no older story', function () {
    $html = $this->get('/')->assertDontSee('Which of these happens in your shop?')->assertDontSee('data-clip=', false)->assertDontSee('id="stop-ring"', false)
        ->assertDontSee('id="stop-jordan"', false)->assertDontSee('data-jumpbar', false)->getContent();
    preg_match_all('/data-stop="([\w-]+)"/', $html, $stops);
    expect($stops[1])->toBe(['open', 'clients', 'clients-fix', 'quit', 'quit-fix', 'more', 'more-fix']);

    /* Every link inside the page leads somewhere. */
    preg_match_all('/href="#([\w-]+)"/', $html, $links);
    foreach (array_unique($links[1]) as $id) {
        expect($html)->toContain("id=\"$id\"");
    }
});

it('leads from each product to the moment of the story that shows it', function () {
    $this->get('/')->assertSeeInOrder([
        'href="#stop-clients-fix"', 'data-moment="website"', 'Booking website', 'href="#stop-clients-fix"', 'data-moment="desk"', 'Front desk',
        'href="#stop-quit-fix"', 'data-moment="app"', 'Barber app', 'href="#stop-quit-fix"', 'data-moment="reports"', 'Owner view',
    ], false);

    Section::where('key', 'quit')->first()->update(['visible' => false]);
    $this->get('/')->assertDontSee('data-moment="app"', false)->assertSee('data-moment="desk"', false);
});

it('counts the same nine cuts and the same dollars on every screen of part 2', function () {
    $html = $this->get('/')->getContent();
    preg_match('/−\$([\d,]+) a week\. (\d+) cuts a day, (\d+) days, \$(\d+) each/u', html_entity_decode($html), $cost);
    expect((int) str_replace(',', '', $cost[1]))->toBe($cost[2] * $cost[3] * $cost[4]);
    expect($html)->toContain('data-screen="clients"', 'data-bind="cuts"');
});

it('can still tell the older story: six problems, then the same day solved, without follow-up emails', function () use ($oldStory) {
    $oldStory();
    $this->get('/')->assertSeeInOrder([
        'You’re cutting, so you miss the call.', 'Problem 6 of 6', 'one system for the whole shop.',
        'It’s 9 PM, and your shop is closed.', 'A name and a phone number, and it’s sent.', 'Confirm it with one tap.', 'Cut finished? One tap.', 'Invoice made, money recorded.',
        'Your barbers see only what you allow.', 'Nothing missed.', 'What do missed bookings cost you?', 'Same day, two ways to run it.',
    ], false)->assertDontSee('Follow-up')->assertDontSee('follow-up');
});

it('says which problem each of the customer’s screens fixes, and only while that problem is told', function () use ($oldStory) {
    $oldStory();
    $this->get('/')->assertSee('This fixes: Missed calls.')->assertSee('This fixes: Double booking.')->assertSee('This fixes: After hours.');

    Section::where('key', 'ring')->first()->update(['visible' => false]);

    $this->get('/')->assertDontSee('This fixes: Missed calls.')->assertSee('And your phone never rang.');
});

it('shows the owner the day’s money signed in, on the computer and on the phone', function () use ($oldStory) {
    $this->get('/')->assertSee('Sign in to access your Admin Dashboard.')->assertSee('on your computer or your phone.')
        ->assertSee('Total Revenue')->assertSee('class="owner-phone"', false);

    $oldStory();
    $this->get('/')->assertSee('This fixes: Walk-ins.')->assertSee('This fixes: Closing time.')->assertSee('This fixes: Payday.');
});

it('tells it all in one trailer on the first screen, which the admin can switch off', function () {
    $html = $this->get('/')->assertSeeInOrder([
        'data-trailer>', 'The phone rings. You’re mid-cut.', 'You miss it. That’s $35 gone.',
        'data-of="Booking website">Now clients book online while you cut.', 'data-of="Front desk">It lands on your calendar.',
        'data-of="Barber app">Your barber sees who is next.', 'data-of="Owner view">You see today’s money, and who earned it.',
        'ChairThread: one system for the whole shop.',
    ], false)->getContent();
    expect(substr_count($html, 'data-trailer-toggle'))->toBe(1);
    expect(Section::where('part', 'trailers')->count())->toBe(0);

    Section::where('key', 'trailer')->first()->update(['visible' => false]);

    $this->get('/')->assertOk()->assertDontSee('data-trailer', false);
});

it('keeps a caption for each of the six scenes, whatever the admin writes', function () {
    Section::where('key', 'trailer')->first()->update(['title' => 'The end.', 'body' => "One.\n\nTwo.\nThree."]);

    $this->get('/')->assertSeeInOrder([
        '>One.</li>', '>Two.</li>', 'data-of="Booking website">Three.</li>', 'data-of="Front desk"></li>', 'data-of="Barber app"></li>', 'data-of="Owner view"></li>', '>The end.</li>',
    ], false);
});

it('can still let a visitor choose between the problems the admin shows', function () use ($oldStory) {
    $oldStory();
    $html = $this->get('/')->assertSee('Which of these happens in your shop?')->getContent();

    expect(substr_count($html, 'data-clip='))->toBe(6);

    foreach (['ring', 'book', 'walkin', 'closed', 'slips', 'payday'] as $problem) {
        expect(public_path("img/problems/{$problem}.webp"))->toBeFile();
    }

    Section::where('key', 'walkin')->first()->update(['visible' => false]);

    expect(substr_count($this->get('/')->getContent(), 'data-clip='))->toBe(5);

    /* Without the choice the problems only fill the Before and After table. */
    Section::where('key', 'pick')->first()->update(['visible' => false]);

    $this->get('/')->assertDontSee('data-clip=', false)->assertDontSee('href="#stop-pick"', false)->assertDontSee('id="stop-ring"', false)->assertSee('Same day, two ways to run it.');
});

it('gives each problem a fix of its own, in the admin’s words', function () use ($oldStory) {
    $oldStory();
    $html = $this->get('/')->assertSee('Clients book on your website. No call to miss.')->getContent();

    expect(substr_count($html, 'data-cure='))->toBe(6);

    /* The narrator reads the second and third line: what is recorded is what the page starts with. */
    $voice = json_decode(file_get_contents(resource_path('js/film/voice.json')), true);
    foreach (Section::whereNotNull('fix')->get() as $problem) {
        expect(array_slice(explode("\n", $problem->fix), 1))->toBe(array_column($voice["fix-{$problem->key}"]['phrases'], 'text'))
            ->and(public_path("audio/film/fix-{$problem->key}-voice.m4a"))->toBeFile();
    }

    Section::where('key', 'ring')->first()->update(['fix' => "Text back\nThey get an answer.\nNobody waits."]);

    $this->get('/')->assertSee('They get an answer. Nobody waits.')->assertDontSee('No call to miss.');

    Section::where('key', 'ring')->first()->update(['fix' => null]);

    expect(substr_count($this->get('/')->getContent(), 'data-cure='))->toBe(5);
});

it('shows the four products on the ordinary page', function () {
    $this->get('/')->assertSeeInOrder(['id="products"', 'What your shop gets.', 'Booking website', 'Front desk', 'Barber app', 'Owner view', 'id="included"'], false);
});

it('shows what else it does: six picture cards and a row of names, all from the admin', function () {
    $html = $this->get('/')->assertSeeInOrder(['id="included"', 'The small jobs, done too.', 'Commission, worked out for you.', 'Commission on products too.', 'Each barber sees their own pay.',
        'Know what sells.', 'Hours for every barber.', 'Two services, one booking.', 'Also included', 'Booking tracking', 'Discounts'])->assertDontSee('Follow-up emails')->getContent();
    expect(substr_count($html, 'class="extra-screen"'))->toBe(6);
    foreach (array_keys(Feature::CARDS) as $card) {
        expect(public_path("img/extras/{$card}.webp"))->toBeFile();
        $this->assertStringContainsString("img/extras/{$card}.webp", $html);
    }

    Feature::firstWhere('card', 'reports')->update(['visible' => false]);
    Feature::firstWhere('card', 'products')->update(['title' => 'Sell more pomade.']);
    Feature::firstWhere('card', 'hours')->update(['card' => null]);
    $html = $this->get('/')->assertSee('Sell more pomade.')->assertDontSee('Know what sells.')->assertSeeInOrder(['Also included', 'Hours for every barber.'])->getContent();
    expect(substr_count($html, 'class="extra-screen"'))->toBe(4);
});

it('never promises what the products do not do', function () {
    $words = strtolower(strip_tags(preg_replace('/<(script|style)\b.*?<\/\1>/s', '', $this->get('/')->getContent())));
    expect($words)->not->toContain('stock')->not->toContain('visits and spend')->not->toContain(str_rot13('ebfra'));
});

it('keeps the price one tap away, only while pricing is shown', function () {
    $this->get('/')->assertSee('href="#pricing"', false)->assertSee('class="nav-price"', false)->assertSee('Swipe up: the client you lost');

    Setting::put('show_pricing', false);

    $this->get('/')->assertDontSee('href="#pricing"', false);
});

it('says who is next on the barber’s app screen, not as a part of its own', function () use ($oldStory) {
    $oldStory();
    $this->get('/')->assertSee('It shows who is next.')->assertDontSee('id="stop-next"', false);
});

it('keeps the before and after table in step with the admin, whether or not the problems are told', function () use ($oldStory) {
    $this->get('/')->assertDontSee('id="compare"', false); // switched off: the story tells it now
    Section::where('key', 'compare')->first()->update(['visible' => true]);
    $this->get('/')->assertSeeInOrder(['id="compare"', 'You’re cutting, so you miss the call.', 'The calendar shows the open gaps.', 'commission is worked out from it.'], false)->assertDontSee('Problem 1 of 6');

    $oldStory();
    $this->get('/')->assertSee('Problem 1 of 6')->assertSee('The calendar shows the open gaps.');

    Section::where('key', 'walkin')->first()->update(['visible' => false]);

    $this->get('/')->assertSee('Problem 5 of 5')->assertDontSee('Problem 1 of 6')->assertDontSee('The calendar shows the open gaps.');
});

it('sets the price beside what missed bookings cost, only while pricing is shown', function () {
    $this->get('/')->assertSeeInOrder(['id="math"', 'You lose', '$455', '2 cuts a month cover the $49.', 'Setup is extra.', 'href="#pricing"', 'id="pricing"', '2 cuts a month at $35', '3 cuts a month at $35', '4 cuts a month at $35'], false)
        ->assertDontSee('data-calc>', false);

    Setting::put('show_calculator', true);
    $this->get('/')->assertSee('data-calc>', false);

    Setting::put('show_pricing', false);
    $this->get('/')->assertDontSee('a month cover', false)->assertDontSee('data-starts', false)->assertSee('data-loss', false);
});

it('goes on after the story from night to morning, and the price is followed by what the setup pays for', function () {
    $this->get('/')->assertSeeInOrder([
        'id="products"', 'id="morning"', 'Good morning.', 'Your website took bookings while you slept.', 'id="included"', 'id="math"', 'id="pricing"', 'href="#services"',
        'id="services"', 'This is what the one-time setup pays for.', 'id="faq"', 'Is there a fee when a new client books?', 'Who owns my client list?', 'id="demo"', 'Your shop is closed.', 'Your website isn’t.',
    ], false);
    foreach (['street-morning', 'street-night'] as $street) {
        expect(public_path("img/{$street}-1400.webp"))->toBeFile()->and(public_path("img/{$street}-2400.webp"))->toBeFile();
    }

    Section::where('key', 'morning')->first()->update(['visible' => false]);
    $this->get('/')->assertOk()->assertDontSee('id="morning"', false)->assertSee('id="included"', false);
});

it('gives a shared link a picture: its own, or the one from the admin', function () {
    expect(public_path('img/share.jpg'))->toBeFile()->and(getimagesize(public_path('img/share.jpg')))->toMatchArray([1200, 630]);
    $this->get('/')->assertSee('img/share.jpg', false)->assertSee('summary_large_image', false);

    Setting::put('share_image', 'brand/mine.jpg');
    $this->get('/')->assertDontSee('img/share.jpg', false)->assertSee('storage/brand/mine.jpg', false);
});

it('drops a stop the admin hides', function () {
    $this->get('/')->assertSee('id="stop-quit-fix"', false);

    Section::where('key', 'quit-fix')->first()->update(['visible' => false]);

    $this->get('/')->assertDontSee('id="stop-quit-fix"', false)->assertSee('id="stop-quit"', false);
});

it('serves the legal pages and sitemap', function () {
    $this->get('/privacy')->assertOk()->assertSee('Privacy policy');
    $this->get('/terms')->assertOk()->assertSee('Terms of use');
    $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml');
});

it('saves a demo request', function () use ($lead) {
    $this->postJson('/demo', $lead(['barbers' => 4]))->assertOk();

    expect(Lead::sole())->shop_name->toBe('Corner Cuts')->status->toBe('new');
});

it('offers the next days without the days off, and the times from the settings', function () {
    $this->travelTo('2026-12-25 15:00:00');
    $html = $this->get('/')->assertSeeInOrder(['data-says="Saturday, December 26"', 'data-says="Monday, December 28"', 'data-says="Wednesday, January 6"', 'data-says="9:00 AM"', 'data-says="7:00 PM"'], false)
        ->assertDontSee('data-says="Sunday', false)->getContent();
    expect(substr_count($html, 'name="demo_day"'))->toBe(10)->and(substr_count($html, 'name="demo_time"'))->toBe(6);

    Setting::put('demo_times', '10:00 AM, 2:00 PM');
    Setting::put('demo_days_off', ['0', '6']);
    $html = $this->get('/')->assertDontSee('data-says="Saturday', false)->getContent();
    expect(substr_count($html, 'name="demo_time"'))->toBe(2);

    /* No times at all: only a day is asked for. */
    Setting::put('demo_times', null);
    $this->get('/')->assertOk()->assertDontSee('name="demo_time"', false);
});

it('keeps the day, the time and the time zone of a demo, and tells the owner by email', function () use ($lead) {
    $this->travelTo('2026-12-25 15:00:00');
    config(['mail.default' => 'array']);
    Setting::put('lead_notify_email', 'owner@example.com');

    $this->postJson('/demo', $lead(['demo_day' => '2026-12-29', 'demo_time' => '3:00 PM', 'timezone' => 'America/Chicago']))
        ->assertOk()->assertJson(['message' => 'Thank you. Your demo request is in. We will confirm the time by email.']);

    expect(Lead::sole()->wants())->toBe('Tuesday, December 29 at 3:00 PM (America/Chicago)')
        ->and(app('mailer')->getSymfonyTransport()->messages()->sole()->getOriginalMessage()->getTextBody())->toContain('Demo: Tuesday, December 29 at 3:00 PM (America/Chicago)');

    $this->actingAs(User::factory()->create());
    Livewire::test(ManageLeads::class)->assertSee('Tuesday, December 29 at 3:00 PM (America/Chicago)');
});

it('takes a demo request without a time, and never stops one for an odd time zone', function () use ($lead) {
    $this->postJson('/demo', $lead(['timezone' => 'Mars/Base']))->assertOk()->assertJson(['message' => 'Thank you. Your demo request is in. We will email you to find a time.']);

    expect(Lead::sole())->wants()->toBeNull()->timezone->toBeNull();
});

it('asks for another day or time when the picked one cannot be', function () use ($lead) {
    $this->travelTo('2026-12-25 15:00:00');
    $this->postJson('/demo', $lead(['demo_day' => '2026-12-20', 'demo_time' => '3:07 AM']))->assertStatus(422)
        ->assertJson(['errors' => ['demo_day' => ['Please pick another day.'], 'demo_time' => ['Please pick another time.']]]);

    expect(Lead::count())->toBe(0);
});

it('rejects a request without consent or email', function () use ($lead) {
    $this->postJson('/demo', $lead(['consent' => '', 'email' => '']))->assertStatus(422)->assertJsonValidationErrors(['consent', 'email']);

    expect(Lead::count())->toBe(0);
});

it('drops bots that fill the trap field', function () use ($lead) {
    $this->postJson('/demo', $lead(['website' => 'http://spam.example']))->assertOk();

    expect(Lead::count())->toBe(0);
});

it('limits how often the form can be sent', function () use ($lead) {
    foreach (range(1, 5) as $i) {
        $this->postJson('/demo', $lead())->assertOk();
    }

    $this->postJson('/demo', $lead())->assertStatus(429);
});

it('shows admin changes at once', function () use ($oldStory) {
    $oldStory();
    $this->get('/')->assertSee('$79', false)->assertSee('Android and iPhone');

    Plan::where('highlighted', true)->first()->update(['monthly_price' => 91]);
    Setting::put('iphone_status', 'soon');

    $this->get('/')->assertSee('$91', false)->assertSee('iPhone version coming soon.');

    Setting::put('show_pricing', false);

    $this->get('/')->assertDontSee('id="pricing"', false);
});

it('turns uploaded screenshots into sized WebP files', function () {
    Storage::fake('public');
    Storage::disk('public')->put('screens/a.png', UploadedFile::fake()->image('a.png', 2400, 1200)->getContent());

    $shot = Screenshot::create(['title' => 'Calendar', 'alt' => 'Calendar screen', 'image' => 'screens/a.png']);

    expect($shot)->image->toBe('screens/a.webp')->width->toBe(1800)->height->toBe(900);
    Storage::disk('public')->assertExists('screens/a.webp')->assertMissing('screens/a.png');
});

$review = fn (array $over = []) => Testimonial::create(array_merge([
    'name' => 'Pat Doe', 'role' => 'Owner', 'shop' => 'Corner Cuts', 'city' => 'Austin, TX', 'permission' => true, 'visible' => true,
    'quote' => '“Four bookings came in overnight.”', 'highlight' => 'Four bookings', 'website' => 'https://corner.example',
], $over));

it('shows no reviews to a visitor until there is a real one, and never a sample', function () {
    $this->get('/')->assertDontSee('id="reviews"', false)->assertDontSee('Ask them:');

    $this->actingAs(User::factory()->create())->get('/')
        ->assertSee('id="reviews"', false)->assertSee('Visitors do not see this part')->assertSee('Ask them: what did payday look like before');
});

it('shows a real review with its strongest words marked, and the shop to look at', function () use ($review) {
    $review();
    $review(['name' => 'Sam <b>Roe</b>', 'quote' => 'No permission.', 'highlight' => null, 'permission' => false]);
    $review(['name' => 'Alex Poe', 'quote' => 'I <i>like</i> it & so do they.', 'highlight' => 'it & so', 'shop' => 'Bo’s', 'website' => null]);

    $this->actingAs(User::factory()->create())->get('/')
        ->assertSeeInOrder(['id="included"', 'id="reviews"', 'id="math"'], false)
        ->assertSee('“<mark>Four bookings</mark> came in overnight.”', false)->assertSee('href="https://corner.example"', false)
        ->assertSee('I &lt;i&gt;like&lt;/i&gt; <mark>it &amp; so</mark> do they.', false)
        ->assertSee('--letters:4">Bo’s</b>', false)
        ->assertDontSee('No permission.')->assertDontSee('Visitors do not see this part');

    Section::where('key', 'reviews')->update(['visible' => false]);
    Site::flush();
    $this->get('/')->assertDontSee('id="reviews"', false);
});

it('adds a review from the admin, but only shows it after their yes', function () {
    Storage::fake('public');
    $this->actingAs(User::factory()->create());
    $words = ['name' => 'Pat Doe', 'shop' => 'Corner Cuts', 'quote' => 'Four bookings came in overnight.'];

    Livewire::test(ManageTestimonials::class)->callAction('create', data: $words + ['highlight' => 'Five bookings'])->assertHasActionErrors(['highlight']);
    Livewire::test(ManageTestimonials::class)->callAction('create', data: $words + ['highlight' => 'overnight', 'photo' => [UploadedFile::fake()->image('pat.jpg', 1600, 1200)]])->assertHasNoActionErrors();

    $made = Testimonial::sole();
    expect($made->visible)->toBeFalse()->and($made->photo)->toEndWith('.webp');
    expect(getimagesizefromstring(Storage::disk('public')->get($made->photo))[0])->toBe(900);
    $this->get('/')->assertDontSee('came in overnight');

    Livewire::test(ManageTestimonials::class)->callTableAction('edit', $made, data: ['permission' => true, 'visible' => true])->assertHasNoTableActionErrors();
    $this->get('/')->assertSee('storage/'.$made->refresh()->photo, false)->assertSee('<mark>overnight</mark>', false);
});

it('turns a phone photo the way it was held', function () {
    Storage::fake('public');
    $jpeg = UploadedFile::fake()->image('a.jpg', 400, 200)->getContent();
    $note = "Exif\0\0MM\0*\0\0\0\x08\0\x01\x01\x12\0\x03\0\0\0\x01\0\x06\0\0\0\0\0\0"; // orientation 6: held upright
    Storage::disk('public')->put('screens/a.jpg', substr($jpeg, 0, 2)."\xFF\xE1".pack('n', strlen($note) + 2).$note.substr($jpeg, 2));

    expect(Images::toWebp('screens/a.jpg'))->toBe(['screens/a.webp', 200, 400]);
});

it('keeps guests out of the admin panel', function () {
    $this->get('/admin')->assertRedirect('/admin/login');
});

it('opens every admin screen', function (string $page) {
    $this->actingAs(User::factory()->create());

    Livewire::test($page)->assertOk();
})->with([
    SiteSettings::class, ManageSections::class, ManageFeatures::class, ManagePlans::class, ManageOfferings::class,
    ManageFaqs::class, ManageTestimonials::class, ManageScreenshots::class, ManagePages::class, ManageLeads::class,
]);

it('saves site settings from the admin form', function () {
    $this->actingAs(User::factory()->create());

    Livewire::test(SiteSettings::class)
        ->fillForm(['brand_name' => 'Shop Line', 'contact_email' => 'hello@example.com', 'demo_times' => '8:00 AM', 'demo_days_off' => ['0', '1']])
        ->call('save')
        ->assertHasNoFormErrors();

    $this->get('/')->assertSee('Shop Line')->assertSee('hello@example.com')->assertSee('data-says="8:00 AM"', false)->assertDontSee('data-says="Monday', false);
});

it('edits content from the admin tables', function () {
    $this->actingAs(User::factory()->create());

    $plan = Plan::first();

    Livewire::test(ManagePlans::class)
        ->callTableAction('edit', $plan, data: ['monthly_price' => 57])
        ->assertHasNoTableActionErrors();

    expect($plan->refresh()->monthly_price)->toBe(57)->and($plan->items)->not->toBeEmpty();
});

it('gives a feature a picture card from the admin form', function () {
    $this->actingAs(User::factory()->create());

    $feature = Feature::firstWhere('title', 'Booking tracking');

    Livewire::test(ManageFeatures::class)
        ->callTableAction('edit', $feature, data: ['card' => 'together'])
        ->assertHasNoTableActionErrors();

    expect($feature->refresh()->card)->toBe('together');
    $this->get('/')->assertSeeInOrder(['Booking tracking', 'Clients check their booking with a code.']);
});

it('exports demo requests without spreadsheet formulas', function () {
    $this->actingAs(User::factory()->create());
    Lead::create(['name' => '=HYPERLINK("x")', 'shop_name' => 'S', 'email' => 's@example.com']);

    Livewire::test(ManageLeads::class)->callAction('export')->assertFileDownloaded('demo-requests.csv');
});

it('still renders when the cache predates a new setting', function () {
    $this->get('/')->assertOk();

    $stale = Cache::get('site.content');
    unset($stale['settings']['logo']);
    Cache::forever('site.content', $stale);

    $this->get('/')->assertOk();
});

it('shows the loader before any file has to arrive, with the brand on it', function () {
    Setting::put('brand_name', 'Clipper Co');
    $html = $this->get('/')->assertOk()->getContent();
    $body = substr($html, strpos($html, '<body'));

    expect($body)->toContain('data-loader')->toContain('<p class="loader-name">Clipper Co</p>');
    expect(strpos($body, 'data-loader'))->toBeLessThan(strpos($body, 'rel="stylesheet"') ?: strpos($body, 'type="module"'));
    expect(substr($html, 0, strpos($html, '<body')))->toContain('.loader { display: none; }')->not->toContain('rel="stylesheet"');
});

it('has a still picture of the shop for devices that cannot draw it', function () {
    $this->get('/')->assertSee('img/shop-wide.webp', false)->assertSee('img/shop-tall.webp', false);
    foreach (['wide', 'tall'] as $shape) {
        expect(filesize(public_path("img/shop-{$shape}.webp")))->toBeGreaterThan(10_000)->toBeLessThan(150_000);
    }
});

it('keeps the loader off the legal pages', function () {
    $this->get('/privacy')->assertOk()->assertDontSee('data-loader', false);
});
