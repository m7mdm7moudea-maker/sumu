<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class ProductImage extends Model
{
    protected $guarded = [];

    protected $appends = ['url', 'thumb_url'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function getUrlAttribute(): string
    {
        return match (true) {
            str_starts_with($this->path, 'http') => $this->path,
            str_starts_with($this->path, 'media/') => asset($this->path), // bundled brand photos in public/media
            default => Storage::disk('public')->url($this->path),          // admin uploads
        };
    }

    /** Smaller rendition for cards; bundled media ships a 500px version. */
    public function getThumbUrlAttribute(): string
    {
        return str_starts_with($this->path, 'media/') && str_ends_with($this->path, '-1000.webp')
            ? asset(str_replace('-1000.webp', '-500.webp', $this->path))
            : $this->url;
    }
}
