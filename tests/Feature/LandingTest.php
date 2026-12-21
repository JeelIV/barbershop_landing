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
use App\Models\Lead;
use App\Models\Plan;
use App\Models\Screenshot;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;

beforeEach(fn () => $this->seed());

$lead = fn (array $over = []) => array_merge([
    'name' => 'Pat', 'shop_name' => 'Corner Cuts', 'email' => 'pat@example.com', 'consent' => '1',
], $over);

it('shows the landing page and never the first client’s name', function () {
    $html = $this->get('/')->assertOk()->assertSee('under your own name', false)->getContent();

    expect(strtolower(strip_tags($html)))->not->toContain('rosen');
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
