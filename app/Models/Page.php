<?php

namespace App\Models;

use App\Models\Concerns\FlushesSiteCache;
use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    use FlushesSiteCache;

    protected $guarded = ['id'];
}
