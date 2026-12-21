<?php

namespace App\Models;

use App\Models\Concerns\FlushesSiteCache;
use Illuminate\Database\Eloquent\Model;

class Offering extends Model
{
    use FlushesSiteCache;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['visible' => 'boolean'];
    }
}
