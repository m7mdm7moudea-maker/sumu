<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $guarded = [];

    protected $casts = ['is_active' => 'boolean', 'is_offer' => 'boolean'];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    /** Images the storefront shows (switched-off ones are kept but hidden). */
    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->where('is_active', true)->orderBy('sort')->orderBy('id'); // id breaks sort ties (imported photos all start at 0)
    }

    /** Every image, for the dashboard. */
    public function allImages(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort')->orderBy('id');
    }

    /** Price 0 = "price on request" (see ProductVariant::priceOnRequest()). */
    public function priceOnRequest(): bool
    {
        return (int) $this->price <= 0;
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->where('is_active', true);
    }
}
