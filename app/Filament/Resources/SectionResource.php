<?php

namespace App\Filament\Resources;

use App\Filament\Resources\SectionResource\Pages\ManageSections;
use App\Models\Section;
use App\Support\Site;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;

class SectionResource extends Resource
{
    protected static ?string $model = Section::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-rectangle-stack';

    protected static string|\UnitEnum|null $navigationGroup = 'Page content';

    protected static ?int $navigationSort = 1;

    protected static ?string $modelLabel = 'page section';

    public static function canCreate(): bool
    {
        return false;
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(1)->components([
            TextInput::make('time_label')->label('Time of day shown above the heading')->maxLength(20),
            TextInput::make('title')->label('Heading')->required()->maxLength(120),
            Textarea::make('body')->label('Text')->rows(4)->maxLength(600)
                ->helperText(fn (?Section $record) => match ($record?->key) {
                    'trailer' => 'One short line for each of the six scenes, in order: the call, the call is missed, booking website, front desk, barber app, owner view. The heading above is the last thing the trailer says.',
                    'clients' => 'One short line for each scene after the heading, in order: your own shop across the street, the missed call, the full shop, the closed door, the client walking past. The voice reads the heading and these lines; if you change them, it stays quiet until they are recorded again.',
                    'clients-fix' => 'The heading is the turn: first what lets you down, then your product. After it one short line for each scene, in order: your website, Marcus at work, on the bus, at home, the free times, your calendar, a walk-in, one tap, the client in a chair, your own shop. The voice reads the heading and these lines; if you change them, it stays quiet until they are recorded again.',
                    'quit' => 'One short line for each scene after the heading, in order: the lost slip, nine cuts on paper slips, the two of you at the counter. At the end the barber crosses the road, without words. The voice reads the heading and these lines; if you change them, it stays quiet until they are recorded again.',
                    'quit-fix' => 'The heading is the turn: first what lets you down, then your product. After it one short line for each scene, in order: the barber’s app, the bill, payday at the counter, your list of customers, your report, the barber at work. The voice reads the heading and these lines; if you change them, it stays quiet until they are recorded again.',
                    'more' => 'One short line for each scene after the heading, in order: what a barber asks, what your best barber asks, what a client asks, and all of them round you. Everybody has a voice of their own. If you change a line, the voice stays quiet until it is recorded again.',
                    'more-fix' => 'The heading is the turn: first what you cannot do, then your product. After it one short line for each scene, in order: the day off on the calendar, the share in the app, the receipt by email, you at work, your shop at night. The voice reads the heading and these lines; if you change them, it stays quiet until they are recorded again.',
                    'morning' => 'Said over the street at sunrise, between the product screens and the rest of the page. Keep it to one short line.',
                    'reviews' => 'The reviews themselves are under Testimonials. Until there is a real one, visitors do not see this part.',
                    'services' => 'It follows the prices, so it can say what the one-time setup pays for. {brand} and {platforms} are filled in automatically.',
                    default => '{brand} and {platforms} are filled in automatically.',
                }),
            TextInput::make('tag')->label('Highlight line under the text')->maxLength(120)
                ->helperText(fn (?Section $record) => in_array($record?->key, ['clients', 'quit'], true)
                    ? 'What it costs you. The first sentence is shown large, the rest small under it: how it is worked out.'
                    : 'Problems: what it costs the shop. Later stops: which problem the screen fixes.')
                ->visible(fn (?Section $record) => filled($record?->part) && ! in_array($record->key, ['open', 'trailer', 'pick', 'clients-fix', 'quit-fix', 'more', 'more-fix'], true)),
            Textarea::make('fix')->label('The fix, in its short video')->rows(3)->maxLength(300)
                ->helperText('Three short lines: what fixes it, how it works, what the shop gets. The voice reads the second and third; if you change them, it stays quiet there until they are recorded again.')
                ->visible(fn (?Section $record) => $record?->part === 'problems' && $record->key !== 'math'),
            TextInput::make('answer')->label('How the product handles it')->maxLength(160)
                ->helperText('Shown in the Before and After table, next to the heading.')
                ->visible(fn (?Section $record) => $record?->part === 'problems' && $record->key !== 'math'),
            Toggle::make('visible'),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('admin_name')->label('Section'),
                TextColumn::make('part')->label('Journey part')->placeholder('Below the journey'),
                TextColumn::make('title')->label('Heading')->limit(60),
                ToggleColumn::make('visible'),
            ])
            ->defaultSort('sort')->reorderable('sort')->afterReordering(fn () => Site::flush())
            ->recordActions([EditAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageSections::route('/')];
    }
}
