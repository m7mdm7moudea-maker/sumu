<?php

namespace App\Models;

use App\Support\Localized;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** A customer review: a screenshot of a message ('screenshot') or a written opinion ('text'). */
class Review extends Model
{
    public const SITE = 'sumu';

    public const KINDS = ['screenshot', 'text'];

    /** Most reviews the home page section shows. */
    public const HOME_LIMIT = 12;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['is_published' => 'boolean', 'is_featured' => 'boolean', 'sort' => 'integer', 'rating' => 'integer'];
    }

    protected static function booted(): void
    {
        static::addGlobalScope('site', fn ($q) => $q->where($q->getModel()->getTable().'.site', self::SITE));
        static::creating(fn (self $r) => $r->site ??= self::SITE);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function scopePublished(Builder $q): Builder
    {
        return $q->where('is_published', true);
    }

    public function scopeFeatured(Builder $q): Builder
    {
        return $q->where('is_featured', true);
    }

    public function scopeOrdered(Builder $q): Builder
    {
        return $q->orderBy('sort')->orderBy('id');
    }

    /** Public URL of the picture: /media/… and http(s) stay as they are, otherwise the public disk. */
    protected function imageUrl(): Attribute
    {
        return Attribute::get(function () {
            $path = $this->image;
            if (! $path) {
                return null;
            }

            return match (true) {
                str_starts_with($path, 'http'), str_starts_with($path, '/') => $path,
                str_starts_with($path, 'media/') => '/'.$path,
                default => '/storage/'.ltrim($path, '/'),
            };
        });
    }

    /** What the storefront receives: localized, with a link target only to a product that is on sale. */
    public function card(): array
    {
        $product = $this->product?->is_active ? $this->product : null;

        return [
            'id' => $this->id,
            'kind' => $this->kind,
            'image' => $this->image_url,
            'name' => Localized::get($this, 'name'),
            'city' => Localized::get($this, 'city'),
            'body' => Localized::get($this, 'body'),
            'rating' => $this->rating,
            'product' => $product ? ['slug' => $product->slug, 'name' => Localized::get($product, 'name')] : null,
        ];
    }

    /** Featured + published reviews for the home sections, in the dashboard's order. */
    public static function forHome(): array
    {
        return static::query()->published()->featured()->ordered()->with('product')
            ->limit(self::HOME_LIMIT)->get()->map(fn (self $r) => $r->card())->all();
    }

    /** Published reviews written about one product. */
    public static function forProduct(Product $product): array
    {
        return static::query()->published()->where('product_id', $product->id)->ordered()->with('product')
            ->limit(12)->get()->map(fn (self $r) => $r->card())->all();
    }
}
