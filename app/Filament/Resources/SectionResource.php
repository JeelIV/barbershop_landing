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
                ->helperText(fn (?Section $record) => $record?->key === 'trailer'
                    ? 'One short line for each of the six scenes, in order: the call, the call is missed, booking website, front desk, barber app, owner view. The heading above is the last thing the trailer says.'
                    : '{brand} and {platforms} are filled in automatically.'),
            TextInput::make('tag')->label('Highlight line under the text')->maxLength(120)
                ->helperText('Problems: what it costs the shop. Later stops: which problem the screen fixes.')
                ->visible(fn (?Section $record) => filled($record?->part) && ! in_array($record->key, ['open', 'trailer', 'pick'], true)),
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
