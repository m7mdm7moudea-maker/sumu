<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    protected $guarded = [];

    protected $casts = ['is_active' => 'boolean'];

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    /**
     * Public URL of the section photo: an upload from the dashboard (public disk), a built asset (/media/…),
     * or — when none is set — the built "cat-<slug>" photo if it exists.
     */
    protected function imageUrl(): Attribute
    {
        return Attribute::get(function () {
            $path = $this->image;
            if (! $path) {
                $built = "media/cat-{$this->slug}-700.webp";

                return is_file(public_path($built)) ? '/'.$built : null;
            }

            return match (true) {
                str_starts_with($path, 'http'), str_starts_with($path, '/') => $path,
                str_starts_with($path, 'media/') => '/'.$path,
                default => '/storage/'.ltrim($path, '/'),
            };
        });
    }
}
