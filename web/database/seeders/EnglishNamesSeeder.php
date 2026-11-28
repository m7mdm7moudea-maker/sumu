<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Governorate;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Support\EnglishNames;
use Illuminate\Database\Seeder;

/** Fills *_en columns only where they are still empty (never overwrites admin edits). */
class EnglishNamesSeeder extends Seeder
{
    public function run(): void
    {
        foreach (EnglishNames::CATEGORIES as $slug => $name) {
            Category::where('slug', $slug)->whereNull('name_en')->update(['name_en' => $name]);
        }
        foreach (EnglishNames::PRODUCTS as $slug => [$name, $material]) {
            Product::where('slug', $slug)->whereNull('name_en')->update(['name_en' => $name]);
            if ($material) {
                Product::where('slug', $slug)->whereNull('material_en')->update(['material_en' => $material]);
            }
        }
        ProductVariant::whereNull('color_en')->get()->each(fn ($v) => $v->update(['color_en' => EnglishNames::COLORS[trim($v->color)] ?? null]));
        Governorate::whereNull('name_en')->get()->each(fn ($g) => $g->update(['name_en' => EnglishNames::GOVERNORATES[$g->name] ?? null]));
    }
}
