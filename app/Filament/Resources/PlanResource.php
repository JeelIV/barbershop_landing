<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PlanResource\Pages\ManagePlans;
use App\Models\Plan;
use App\Support\Site;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;

class PlanResource extends Resource
{
    protected static ?string $model = Plan::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-currency-dollar';

    protected static string|\UnitEnum|null $navigationGroup = 'Page content';

    protected static ?int $navigationSort = 3;

    protected static ?string $modelLabel = 'pricing plan';

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(1)->components([
            TextInput::make('name')->required()->maxLength(60),
            TextInput::make('tagline')->maxLength(100),
            TextInput::make('setup_price')->label('One-time setup (USD)')->required()->integer()->minValue(0)->prefix('$'),
            TextInput::make('monthly_price')->label('Monthly (USD)')->required()->integer()->minValue(0)->prefix('$'),
            Toggle::make('price_is_from')->label('Show as "from"'),
            Repeater::make('items')->label('What is included')->simple(TextInput::make('item')->required()->maxLength(100)),
            Toggle::make('highlighted')->label('Highlight this plan'),
            Toggle::make('visible')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name'),
                TextColumn::make('setup_price')->money('USD', decimalPlaces: 0),
                TextColumn::make('monthly_price')->money('USD', decimalPlaces: 0),
                ToggleColumn::make('visible'),
            ])
            ->defaultSort('sort')->reorderable('sort')->afterReordering(fn () => Site::flush())
            ->recordActions([EditAction::make(), DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => ManagePlans::route('/')];
    }
}
