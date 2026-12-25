<?php

namespace App\Filament\Pages;

use App\Models\Setting;
use Filament\Forms\Components\CheckboxList;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class SiteSettings extends Page
{
    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-cog-6-tooth';

    protected static string|\UnitEnum|null $navigationGroup = 'Settings';

    protected static ?string $title = 'Site settings';

    protected string $view = 'filament.pages.site-settings';

    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill(Setting::values());
    }

    public function form(Schema $schema): Schema
    {
        return $schema->statePath('data')->components([
            Section::make('Brand')->columns(2)->schema([
                TextInput::make('brand_name')->required()->maxLength(40),
                TextInput::make('cta_label')->label('Main button text')->required()->maxLength(30),
                FileUpload::make('logo')->image()->disk('public')->directory('brand')->visibility('public')->maxSize(2048)
                    ->helperText('Empty keeps the built-in mark.'),
                FileUpload::make('share_image')->label('Picture shown when the link is shared')->image()->disk('public')->directory('brand')->visibility('public')->maxSize(4096),
            ]),
            Section::make('Search listing')->description('The words at the top of the page are under Page sections > Top of page.')->schema([
                TextInput::make('seo_title')->label('SEO title')->required()->maxLength(70),
                Textarea::make('seo_description')->label('SEO description')->required()->rows(3)->maxLength(170),
            ]),
            Section::make('Contact')->description('Anything left empty is not shown on the page.')->columns(2)->schema([
                TextInput::make('contact_email')->email(),
                TextInput::make('contact_phone')->tel()->maxLength(30),
                TextInput::make('whatsapp')->label('WhatsApp number with country code')->tel()->maxLength(30),
                TextInput::make('lead_notify_email')->label('Send new demo requests to')->email(),
                TextInput::make('instagram_url')->url()->startsWith('https://'),
                TextInput::make('facebook_url')->url()->startsWith('https://'),
            ]),
            Section::make('Demo times')->description('What a visitor can pick in the demo form. You confirm the time by email.')->schema([
                TextInput::make('demo_times')->label('Times, with a comma between them')->maxLength(200)
                    ->helperText('For example: 9:00 AM, 11:00 AM, 3:00 PM. Leave it empty to ask for a day only.'),
                CheckboxList::make('demo_days_off')->label('Days without demos')->columns(4)
                    ->options(['1' => 'Monday', '2' => 'Tuesday', '3' => 'Wednesday', '4' => 'Thursday', '5' => 'Friday', '6' => 'Saturday', '0' => 'Sunday']),
            ]),
            Section::make('What the page shows')->columns(2)->schema([
                Select::make('iphone_status')->label('iPhone app')->required()->selectablePlaceholder(false)
                    ->options(['available' => 'Available', 'soon' => 'Coming soon', 'hidden' => 'Do not mention'])
                    ->helperText('Keep "Available" only when you can deliver the iPhone app to a buyer.'),
                TextInput::make('sales_tax_rate')->label('Sample sales tax on the demo invoice (%)')->numeric()->minValue(0)->maxValue(20)->required(),
                Toggle::make('show_pricing')->label('Show pricing'),
                Toggle::make('show_calculator')->label('Show the second calculator, under the prices'),
                TextInput::make('calculator_default')->label('Calculator starts at (USD a month)')->integer()->minValue(0)->maxValue(600)->required(),
                TextInput::make('analytics_script_url')->label('Analytics script address')->url()->startsWith('https://'),
            ]),
        ]);
    }

    public function save(): void
    {
        foreach ($this->form->getState() as $key => $value) {
            Setting::put($key, $value);
        }

        Notification::make()->title('Saved. The page is updated.')->success()->send();
    }
}
