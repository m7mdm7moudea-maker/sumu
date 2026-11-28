<?php

namespace App\Support;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Setting;

/**
 * Product codes and colour SKUs.
 * - Product code: unique per product (e.g. KHM-R, KHM-004). In "auto" mode it is the category prefix + the next number;
 *   in "manual" mode the admin types it (still validated unique).
 * - Colour SKU: <product code>-001, -002… (always automatic, never reused).
 */
class ProductCodes
{
    public const MODES = ['auto', 'manual'];

    public const CODE_REGEX = '/^[A-Z0-9][A-Z0-9-]{0,19}$/';

    public static function mode(): string
    {
        $mode = Setting::get('product_code_mode', 'auto');

        return in_array($mode, self::MODES, true) ? $mode : 'auto';
    }

    public static function normalize(?string $code): string
    {
        return strtoupper(trim((string) $code));
    }

    public const PREFIX_REGEX = '/^[A-Z0-9]{1,6}$/';

    /** Suggested automatic code per category id, for the add-product form. */
    public static function suggestions(iterable $categories): array
    {
        $out = [];
        foreach ($categories as $category) {
            $out[$category->id] = self::next($category);
        }

        return $out;
    }

    /** Category prefix, or one derived from its English slug (first 3 letters), or "P". */
    public static function prefixFor(?Category $category): string
    {
        $prefix = self::normalize($category?->code_prefix);
        if ($prefix === '' && $category) {
            $prefix = strtoupper(substr(preg_replace('/[^a-z]/i', '', (string) $category->slug), 0, 3));
        }

        return $prefix !== '' ? $prefix : 'P';
    }

    /** Next free automatic code for a category: PREFIX-001, PREFIX-002… (counts every PREFIX-NNN ever used). */
    public static function next(?Category $category): string
    {
        $prefix = self::prefixFor($category);
        $max = Product::where('code', 'like', $prefix.'-%')->pluck('code')
            ->map(fn ($c) => preg_match('/^'.preg_quote($prefix, '/').'-(\d+)$/', $c, $m) ? (int) $m[1] : 0)
            ->max() ?? 0;
        do {
            $code = sprintf('%s-%03d', $prefix, ++$max);
        } while (Product::where('code', $code)->exists());

        return $code;
    }

    /** Next free colour SKU for a product: CODE-001… */
    public static function nextSku(Product $product): string
    {
        $base = $product->code ?: 'P'.$product->id;
        $n = $product->variants()->count();
        do {
            $sku = sprintf('%s-%03d', $base, ++$n);
        } while (ProductVariant::where('sku', $sku)->exists());

        return $sku;
    }
}
