<?php

namespace App\Filament\Resources;

use App\Filament\Resources\FeatureResource\Pages\ManageFeatures;
use App\Models\Feature;
use App\Support\IconOptions;
use App\Support\Site;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;

class FeatureResource extends Resource
{
    protected static ?string $model = Feature::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-squares-2x2';

    protected static string|\UnitEnum|null $navigationGroup = 'Page content';

    protected static ?int $navigationSort = 2;

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(1)->components([
            Select::make('icon')->options(IconOptions::all())->searchable()->required()->default('check')->helperText('Shown beside a small name, not on picture cards.'),
            TextInput::make('title')->required()->maxLength(80),
            Select::make('card')->label('Picture card')->options(Feature::CARDS)->placeholder('None: only its name, in the row under the cards'),
            Textarea::make('description')->rows(3)->maxLength(300)->helperText('Shown on picture cards only.'),
            Toggle::make('visible')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('title')->searchable(),
                TextColumn::make('description')->limit(60)->wrap(),
                TextColumn::make('card')->label('Picture card')->formatStateUsing(fn (string $state) => Feature::CARDS[$state] ?? $state)->placeholder('None'),
                ToggleColumn::make('visible'),
            ])
            ->defaultSort('sort')->reorderable('sort')->afterReordering(fn () => Site::flush())
            ->recordActions([EditAction::make(), DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageFeatures::route('/')];
    }
}
