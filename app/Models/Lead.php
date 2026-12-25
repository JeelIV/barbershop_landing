<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lead extends Model
{
    public const STATUSES = ['new' => 'New', 'contacted' => 'Contacted', 'won' => 'Won', 'lost' => 'Lost'];

    protected $fillable = ['name', 'shop_name', 'email', 'phone', 'barbers', 'demo_day', 'demo_time', 'timezone', 'message', 'status', 'notes'];

    protected $casts = ['demo_day' => 'date'];

    /** When they would like the demo, as they picked it: "Tuesday, December 29 at 3:00 PM (America/Chicago)". */
    public function wants(): ?string
    {
        $when = implode(' at ', array_filter([$this->demo_day?->format('l, F j'), $this->demo_time]));

        return $when ? $when.($this->timezone ? " ({$this->timezone})" : '') : null;
    }
}
