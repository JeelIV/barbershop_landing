<?php

namespace App\Filament\Resources;

use App\Filament\Resources\TestimonialResource\Pages\ManageTestimonials;
use App\Models\Testimonial;
use App\Support\Site;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;

class TestimonialResource extends Resource
{
    protected static ?string $model = Testimonial::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-chat-bubble-left-right';

    protected static string|\UnitEnum|null $navigationGroup = 'Page content';

    protected static ?int $navigationSort = 6;

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(1)->components([
            TextInput::make('name')->required()->maxLength(80),
            TextInput::make('shop')->maxLength(100),
            Textarea::make('quote')->required()->rows(4)->maxLength(500)->helperText('Only real words from a real client, shared with their permission.'),
            Toggle::make('visible')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name'),
                TextColumn::make('quote')->limit(70)->wrap(),
                ToggleColumn::make('visible'),
            ])
            ->defaultSort('sort')->reorderable('sort')->afterReordering(fn () => Site::flush())
            ->recordActions([EditAction::make(), DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageTestimonials::route('/')];
    }
}
