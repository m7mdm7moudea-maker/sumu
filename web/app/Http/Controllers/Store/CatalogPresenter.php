<?php

namespace App\Http\Controllers\Store;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Support\Localized;

/** Shapes catalog models into the exact props the storefront needs (localized, never exposes cost). */
class CatalogPresenter
{
    public static function card(Product $p): array
    {
        $variants = $p->variants->where('is_active', true)->values();
        // "price on request" when every active colour has price 0 (or there are none and the product price is 0)
        $onRequest = $variants->isEmpty() ? $p->priceOnRequest() : $variants->every(fn (ProductVariant $v) => $v->priceOnRequest());
        $priced = $variants->reject(fn (ProductVariant $v) => $v->priceOnRequest());

        return [
            'id' => $p->id,
            'slug' => $p->slug,
            'name' => Localized::get($p, 'name'),
            'category' => Localized::get($p->category, 'name'),
            'category_slug' => $p->category?->slug,
            'price' => $onRequest ? 0 : (int) ($priced->min('price') ?? $p->price),
            'price_on_request' => $onRequest,
            'compare_at_price' => $p->compare_at_price,
            'is_offer' => $p->is_offer,
            'image' => $p->images->first()?->thumb_url,
            'image2' => $p->images->skip(1)->first()?->thumb_url,
            'colors' => $variants->map(fn (ProductVariant $v) => ['name' => Localized::get($v, 'color'), 'hex' => $v->color_hex])->all(),
            'available' => $variants->contains(fn (ProductVariant $v) => $v->isAvailable()),
        ];
    }

    public static function variant(ProductVariant $v): array
    {
        return [
            'id' => $v->id,
            'sku' => $v->sku,
            'color' => Localized::get($v, 'color'),
            'hex' => $v->color_hex,
            'price' => $v->price,
            'price_on_request' => $v->priceOnRequest(),
            'stock' => $v->stock,
            'available' => $v->isAvailable(),
        ];
    }
}
