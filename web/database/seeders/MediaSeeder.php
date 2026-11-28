<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Database\Seeder;

/** Attaches the brand's optimized photos (public/media, listed in database/data/media.json) to products/variants. */
class MediaSeeder extends Seeder
{
    public function run(): void
    {
        $data = json_decode(file_get_contents(database_path('data/media.json')), true);
        $products = Product::with('variants')->get()->keyBy('slug');

        foreach ($data['products'] as $img) {
            $product = $products[$img['product']] ?? null;
            if (! $product) {
                continue;
            }
            $variant = $img['color'] ? $product->variants->firstWhere('color', $img['color']) : null;
            ProductImage::updateOrCreate(
                ['path' => $img['path']],
                ['product_id' => $product->id, 'product_variant_id' => $variant?->id, 'sort' => $img['sort']],
            );
        }
    }
}
