<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Database\Seeder;

/** Seeds the catalog from database/data/catalog.json (generated once from the brand Excel). */
class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        $data = json_decode(file_get_contents(database_path('data/catalog.json')), true);

        foreach ($data['categories'] as $c) {
            $category = Category::updateOrCreate(['slug' => $c['slug']], ['name' => $c['name'], 'sort' => $c['sort']]);
            foreach ($c['products'] as $p) {
                $variants = $p['variants'];
                unset($p['variants']);
                $product = Product::updateOrCreate(['slug' => $p['slug']], $p + ['category_id' => $category->id]);
                foreach ($variants as $v) {
                    ProductVariant::updateOrCreate(['sku' => $v['sku']], $v + ['product_id' => $product->id]);
                }
            }
        }
    }
}
