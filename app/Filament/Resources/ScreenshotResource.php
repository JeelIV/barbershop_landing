<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ScreenshotResource\Pages\ManageScreenshots;
use App\Models\Screenshot;
use App\Support\Site;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;

class ScreenshotResource extends Resource
{
    protected static ?string $model = Screenshot::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-photo';

    protected static string|\UnitEnum|null $navigationGroup = 'Page content';

    protected static ?int $navigationSort = 7;

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(1)->components([
            FileUpload::make('image')->image()->disk('public')->directory('screens')->visibility('public')->maxSize(8192)->required()
                ->helperText('Use screens with sample data only. It is converted to WebP when saved.'),
            TextInput::make('title')->required()->maxLength(80),
            TextInput::make('alt')->label('Description for screen readers')->required()->maxLength(160),
            Select::make('device')->options(['desktop' => 'Computer', 'phone' => 'Phone'])->required()->default('desktop'),
            Toggle::make('visible')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('image')->disk('public'),
                TextColumn::make('title'),
                TextColumn::make('device'),
                ToggleColumn::make('visible'),
            ])
            ->defaultSort('sort')->reorderable('sort')->afterReordering(fn () => Site::flush())
            ->recordActions([EditAction::make(), DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageScreenshots::route('/')];
    }
}
