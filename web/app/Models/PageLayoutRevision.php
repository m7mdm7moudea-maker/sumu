<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PageLayoutRevision extends Model
{
    public const UPDATED_AT = null;

    public const KEEP = 10;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['sections' => 'array'];
    }
}
