<?php

namespace App\Filament\Resources;

use App\Filament\Resources\TestimonialResource\Pages\ManageTestimonials;
use App\Models\Testimonial;
use App\Support\Site;
use Closure;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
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
        return $schema->columns(2)->components([
            Textarea::make('quote')->label('What they said')->required()->rows(4)->maxLength(260)->columnSpanFull()
                ->helperText('Only real words from a real client, one or two sentences. One thing that changed in their shop says more than ten kind words.'),
            TextInput::make('highlight')->label('The strongest words in it')->maxLength(160)->columnSpanFull()
                ->helperText('Copied from the text above. They are marked in gold.')
                ->rule(fn (Get $get) => function (string $attribute, mixed $value, Closure $fail) use ($get) {
                    if (filled($value) && ! str_contains((string) $get('quote'), Testimonial::bare($value))) {
                        $fail('These words are not in the text above. Copy them exactly.');
                    }
                }),
            TextInput::make('name')->label('Who said it')->required()->maxLength(80),
            TextInput::make('role')->label('What they do')->placeholder('Owner')->maxLength(60),
            TextInput::make('shop')->label('Shop')->required()->maxLength(100),
            TextInput::make('city')->label('City')->placeholder('Austin, TX')->maxLength(80),
            TextInput::make('website')->label('Their website')->url()->maxLength(255)->placeholder('https://')->columnSpanFull()
                ->helperText('The card links to it, so that a visitor can see the shop is real.'),
            FileUpload::make('photo')->label('Photo')->image()->imageEditor()->disk('public')->directory('reviews')->visibility('public')->maxSize(8192)->columnSpanFull()
                ->helperText('Best: the owner in their own shop, wider than tall. Without a photo the card shows a small shop with their name on the sign.'),
            Toggle::make('permission')->label('They said yes to showing their words, name and photo here')->live()->columnSpanFull()
                ->helperText('Without it the review stays hidden.'),
            Toggle::make('visible')->label('Show it on the page')->default(true)->disabled(fn (Get $get) => ! $get('permission'))->dehydrated()->columnSpanFull(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('photo')->disk('public')->circular(),
                TextColumn::make('name')->description(fn (Testimonial $record) => $record->shop)->searchable(),
                TextColumn::make('quote')->limit(90)->wrap(),
                IconColumn::make('permission')->label('Said yes')->boolean(),
                ToggleColumn::make('visible')->label('On the page')->disabled(fn (Testimonial $record) => ! $record->permission),
            ])
            ->defaultSort('sort')->reorderable('sort')->afterReordering(fn () => Site::flush())
            ->recordActions([EditAction::make(), DeleteAction::make()])
            ->emptyStateHeading('No reviews yet')
            ->emptyStateDescription('Visitors see nothing about reviews until there is a real one. While you are signed in, the page shows you a sample of how it will look.');
    }

    public static function getPages(): array
    {
        return ['index' => ManageTestimonials::route('/')];
    }
}
