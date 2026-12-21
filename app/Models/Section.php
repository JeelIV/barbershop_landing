<?php

namespace App\Models;

use App\Models\Concerns\FlushesSiteCache;
use Illuminate\Database\Eloquent\Model;

class Section extends Model
{
    use FlushesSiteCache;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['points' => 'array', 'visible' => 'boolean'];
    }
}
