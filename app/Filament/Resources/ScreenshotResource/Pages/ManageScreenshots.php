<?php

namespace App\Filament\Resources\ScreenshotResource\Pages;

use App\Filament\Resources\ScreenshotResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManageScreenshots extends ManageRecords
{
    protected static string $resource = ScreenshotResource::class;

    protected function getHeaderActions(): array
    {
        return [CreateAction::make()];
    }
}
