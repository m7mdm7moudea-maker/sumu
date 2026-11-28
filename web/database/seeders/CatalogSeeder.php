<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Database\Seeder;

/**
 * Seeds the catalog from database/data/catalog.json (the brand Excel + the Facebook page products).
 * Safe to re-run on a live store: it only ADDS missing categories/products/colours and never overwrites
 * what the owner changed from the dashboard (prices, names, visibility…).
 */
class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        $data = json_decode(file_get_contents(database_path('data/catalog.json')), true);

        foreach ($data['categories'] as $c) {
            $category = Category::firstOrCreate(['slug' => $c['slug']], [
                'name' => $c['name'], 'name_en' => $c['name_en'] ?? null, 'code_prefix' => $c['code_prefix'] ?? null, 'sort' => $c['sort'], 'image' => $c['image'] ?? null,
            ]);
            // fill blanks only (an image/English name set later in the dashboard wins)
            $category->fill(array_filter(['name_en' => $category->name_en ?: ($c['name_en'] ?? null), 'code_prefix' => $category->code_prefix ?: ($c['code_prefix'] ?? null), 'image' => $category->image ?: ($c['image'] ?? null)]))->save();

            foreach ($c['products'] as $p) {
                $variants = $p['variants'];
                unset($p['variants']);
                $product = Product::firstOrCreate(['slug' => $p['slug']], $p + ['category_id' => $category->id]);
                foreach ($variants as $v) {
                    ProductVariant::firstOrCreate(['sku' => $v['sku']], $v + ['product_id' => $product->id]);
                }
            }
        }
    }
}
