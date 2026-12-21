<?php

namespace App\Models;

use App\Models\Concerns\FlushesSiteCache;
use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    use FlushesSiteCache;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['items' => 'array', 'highlighted' => 'boolean', 'price_is_from' => 'boolean', 'visible' => 'boolean'];
    }
}
