<?php

namespace App\Models;

use App\Models\Concerns\FlushesSiteCache;
use Illuminate\Database\Eloquent\Model;

class Feature extends Model
{
    use FlushesSiteCache;

    /** The pictures a feature can be shown with, drawn in partials/extra.blade.php. The others are one word in a row. */
    public const CARDS = [
        'commission' => 'Commission on a service',
        'products' => 'Commission on a product',
        'pay' => 'A barber’s own pay',
        'reports' => 'What sells',
        'hours' => 'Hours for every barber',
        'together' => 'Two services, one booking',
    ];

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['visible' => 'boolean'];
    }
}
