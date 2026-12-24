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
use App\Models\User;
use App\Support\Site;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;

beforeEach(fn () => $this->seed());

$lead = fn (array $over = []) => array_merge([
    'name' => 'Pat', 'shop_name' => 'Corner Cuts', 'email' => 'pat@example.com', 'consent' => '1',
], $over);

it('says what is sold on the first screen and never names the first client', function () {
    $html = $this->get('/')->assertOk()->assertSee('Customers book their haircut online, day or night.', false)->assertSee('All with your shop’s name on it.', false)->assertSee('See how it works')->assertSee('data-sound', false)->assertSee('data-film-go', false)->getContent();

    // The first client's name is spelled backwards-by-13 so it is not in the repository either.
    expect(strtolower($html))->not->toContain(str_rot13('ebfra'));
});

it('tells six problems, then the same day solved, and leaves out follow-up emails', function () {
    $this->get('/')->assertSeeInOrder([
        'You’re cutting, so you miss the call.', 'Problem 6 of 6', 'one system for the whole shop.',
        'It’s 9 PM, and your shop is closed.', 'A name and a phone number, and it’s sent.', 'Confirm it with one tap.', 'Cut finished? One tap.', 'Invoice made, money recorded.',
        'Your barbers see only what you allow.', 'Nothing missed.', 'What do missed bookings cost you?', 'Same day, two ways to run it.',
    ], false)->assertDontSee('Follow-up')->assertDontSee('follow-up');
});

it('says which problem each of the customer’s screens fixes, and only while that problem is told', function () {
    $this->get('/')->assertSee('This fixes: Missed calls.')->assertSee('This fixes: Double booking.')->assertSee('This fixes: After hours.');

    Section::where('key', 'ring')->first()->update(['visible' => false]);

    $this->get('/')->assertDontSee('This fixes: Missed calls.')->assertSee('And your phone never rang.');
});

it('shows the owner the day’s money signed in, on the computer and on the phone', function () {
    $this->get('/')->assertSee('Sign in to access your Admin Dashboard.')->assertSee('On your computer or your phone.')
        ->assertSee('Total Revenue')->assertSee('class="owner-phone"', false)
        ->assertSee('This fixes: Walk-ins.')->assertSee('This fixes: Closing time.')->assertSee('This fixes: Payday.');
});

it('tells it all in one trailer on the first screen, which the admin can switch off', function () {
    $html = $this->get('/')->assertSeeInOrder([
        'data-trailer>', 'The phone rings. You’re mid-cut.', 'You miss it. That’s $35 gone.',
        'data-of="Booking website">Now clients book online while you cut.', 'data-of="Front desk">It lands on your calendar.',
        'data-of="Barber app">Your barber sees who is next.', 'data-of="Owner view">You see today’s money, and who earned it.',
        'ChairThread: one system for the whole shop.', 'data-trailer-toggle',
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

it('lets a visitor choose between the problems the admin shows', function () {
    $html = $this->get('/')->assertSee('Which of these happens in your shop?')->assertSee('href="#stop-pick"', false)->getContent();

    expect(substr_count($html, 'data-clip='))->toBe(6);

    foreach (['ring', 'book', 'walkin', 'closed', 'slips', 'payday'] as $problem) {
        expect(public_path("img/problems/{$problem}.webp"))->toBeFile();
    }

    Section::where('key', 'walkin')->first()->update(['visible' => false]);

    expect(substr_count($this->get('/')->getContent(), 'data-clip='))->toBe(5);

    /* Without the choice the page starts with the story, as it did before. */
    Section::where('key', 'pick')->first()->update(['visible' => false]);

    $this->get('/')->assertDontSee('data-clip=', false)->assertDontSee('href="#stop-pick"', false)->assertSee('href="#stop-ring"', false);
});

it('gives each problem a fix of its own, in the admin’s words', function () {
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
    $html = $this->get('/')->assertSeeInOrder(['id="included"', 'And that’s not all.', 'Commission, worked out for you.', 'Commission on products too.', 'Each barber sees their own pay.',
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
    expect($words)->not->toContain('stock')->not->toContain('visits and spend')->not->toContain('rosen');
});

it('keeps the price one tap away, only while pricing is shown', function () {
    $this->get('/')->assertSee('Skip to price')->assertSee('class="nav-price"', false)->assertSee('Swipe up: pick your problem');

    Setting::put('show_pricing', false);

    $this->get('/')->assertDontSee('Skip to price')->assertDontSee('href="#pricing"', false);
});

it('says who is next on the barber’s app screen, not as a part of its own', function () {
    $this->get('/')->assertSee('It shows who is next.')->assertDontSee('id="stop-next"', false);
});

it('keeps the problem count and the before and after table in step with the admin', function () {
    $this->get('/')->assertSee('Problem 1 of 6')->assertSee('The calendar shows the open gaps.');

    Section::where('key', 'walkin')->first()->update(['visible' => false]);

    $this->get('/')->assertSee('Problem 5 of 5')->assertDontSee('Problem 1 of 6')->assertDontSee('The calendar shows the open gaps.');
});

it('shows the plan price beside the calculator only while pricing is shown', function () {
    $this->get('/')->assertSee('starts at $49 a month.', false);

    Setting::put('show_pricing', false);

    $this->get('/')->assertDontSee('starts at $49', false)->assertSee('data-loss', false);
});

it('drops a stop the admin hides', function () {
    $this->get('/')->assertSee('id="stop-ring"', false);

    Section::where('key', 'ring')->first()->update(['visible' => false]);

    $this->get('/')->assertDontSee('id="stop-ring"', false)->assertSee('id="stop-book"', false);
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

it('shows admin changes at once', function () {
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
        ->fillForm(['brand_name' => 'Shop Line', 'contact_email' => 'hello@example.com'])
        ->call('save')
        ->assertHasNoFormErrors();

    $this->get('/')->assertSee('Shop Line')->assertSee('hello@example.com');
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
