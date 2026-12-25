<?php

namespace App\Filament\Resources;

use App\Filament\Resources\LeadResource\Pages\ManageLeads;
use App\Models\Lead;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\SelectColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class LeadResource extends Resource
{
    protected static ?string $model = Lead::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-inbox-arrow-down';

    protected static string|\UnitEnum|null $navigationGroup = 'Sales';

    protected static ?int $navigationSort = 1;

    protected static ?string $modelLabel = 'demo request';

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getNavigationBadge(): ?string
    {
        $new = Lead::where('status', 'new')->count();

        return $new ? (string) $new : null;
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(1)->components([
            TextInput::make('name')->disabled(),
            TextInput::make('shop_name')->disabled(),
            TextInput::make('email')->disabled(),
            TextInput::make('phone')->disabled(),
            TextInput::make('barbers')->disabled(),
            TextInput::make('wants')->label('Wants the demo')->disabled()->dehydrated(false)->placeholder('No time picked')
                ->formatStateUsing(fn (?Lead $record) => $record?->wants()),
            Textarea::make('message')->disabled()->rows(3),
            Select::make('status')->options(Lead::STATUSES)->required(),
            Textarea::make('notes')->label('Your notes')->rows(4),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('created_at')->label('Received')->since()->sortable(),
                TextColumn::make('shop_name')->searchable(),
                TextColumn::make('name')->searchable(),
                TextColumn::make('demo_day')->label('Wants the demo')->state(fn (Lead $record) => $record->wants())->placeholder('No time picked')->sortable()->wrap(),
                TextColumn::make('email')->searchable()->copyable(),
                TextColumn::make('phone')->copyable(),
                SelectColumn::make('status')->options(Lead::STATUSES)->selectablePlaceholder(false),
            ])
            ->defaultSort('created_at', 'desc')
            ->recordActions([EditAction::make(), DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageLeads::route('/')];
    }
}
