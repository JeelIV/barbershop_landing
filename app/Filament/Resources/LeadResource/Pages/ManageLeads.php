<?php

namespace App\Filament\Resources\LeadResource\Pages;

use App\Filament\Resources\LeadResource;
use App\Models\Lead;
use Filament\Actions\Action;
use Filament\Resources\Pages\ManageRecords;

class ManageLeads extends ManageRecords
{
    protected static string $resource = LeadResource::class;

    protected function getHeaderActions(): array
    {
        return [Action::make('export')->label('Export CSV')->action(fn () => response()->streamDownload(function () {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Received', 'Shop', 'Name', 'Email', 'Phone', 'Barbers', 'Wants the demo', 'Status', 'Message', 'Notes'], escape: '');
            // A leading = + - @ would run as a formula in a spreadsheet, so quote it.
            $safe = fn ($v) => preg_match('/^[=+\-@\t\r]/', (string) $v) ? "'".$v : $v;
            Lead::latest()->each(fn (Lead $l) => fputcsv($out, array_map($safe, [
                $l->created_at, $l->shop_name, $l->name, $l->email, $l->phone, $l->barbers, $l->wants(), $l->status, $l->message, $l->notes,
            ]), escape: ''));
            fclose($out);
        }, 'demo-requests.csv'))];
    }
}
