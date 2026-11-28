<?php

namespace App\Support;

use App\Models\Product;
use Illuminate\Support\Collection;

/**
 * Catalogue data the section editor's pickers (products / colours) and the pickers' renderers need.
 * Built from active products only (callers pass the storefront catalog), so an inactive product or colour
 * can never be picked or shown. Order = catalog order (products.sort, then sku).
 */
class CatalogPickers
{
    /**
     * Every active colour that has its own photo — one entry per variant (the same colour name can appear
     * under several products). The home "colour strip" shows a unique-by-name subset; a section that lets
     * the owner pick specific colours resolves the saved variant ids against this list.
     *
     * @param  Collection<int, Product>  $products  with variants + images loaded
     * @return Collection<int, array<string, mixed>>
     */
    public static function palette(Collection $products): Collection
    {
        return $products->flatMap(fn (Product $p) => $p->variants
            ->filter(fn ($v) => $v->is_active && $p->images->firstWhere('product_variant_id', $v->id))
            ->map(fn ($v) => [
                'color' => Localized::get($v, 'color'),
                'hex' => $v->color_hex,
                'image' => $p->images->firstWhere('product_variant_id', $v->id)->thumb_url,
                'product' => $p->slug,
                'product_name' => Localized::get($p, 'name'),
                'variant' => $v->id,
            ]))->values();
    }

    /**
     * Products for the editor's product picker (search by name or code, thumbnail, that product's colours).
     * Only sent to staff who can edit content.
     *
     * @param  Collection<int, Product>  $products  with variants + images loaded
     * @return Collection<int, array<string, mixed>>
     */
    public static function products(Collection $products): Collection
    {
        return $products->map(fn (Product $p) => [
            'id' => $p->id,
            'slug' => $p->slug,
            'name' => Localized::get($p, 'name'),
            'code' => $p->code,
            'image' => $p->images->first()?->thumb_url,
            'colors' => $p->variants->where('is_active', true)->map(fn ($v) => [
                'id' => $v->id,
                'name' => Localized::get($v, 'color'),
                'hex' => $v->color_hex,
            ])->values(),
        ])->values();
    }
}
