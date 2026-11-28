<?php

namespace App\Console\Commands;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Support\ColorPalette;
use App\Support\XlsxReader;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Imports the "Items" sheet of the brand's Excel workbook into products + variants.
 * Items columns: B=code, C=name, D=color, E=cost, F=profit, G=price, H=min qty, I=active (Yes/No).
 * Safe to re-run: variants are upserted by SKU.
 */
class ImportItems extends Command
{
    protected $signature = 'import:items {path : Path to the .xlsx workbook} {--sheet=Items}';

    protected $description = 'Import products and color variants from the brand Excel workbook';

    /** Product name in Excel => [category slug, clean name, slug, material, sort] */
    private const PRODUCT_MAP = [
        'خمار مدور' => ['khimar', 'خمار مدور', 'khimar-round', null, 1],
        'خمار مثلث' => ['khimar', 'خمار مثلث', 'khimar-triangle', null, 2],
        'فستان قطعتين (خامة كريب رويال الفخمة)' => ['dresses', 'فستان قطعتين', 'dress-two-piece', 'كريب رويال', 3],
    ];

    private const CATEGORIES = [
        'khimar' => ['خمارات', 1],
        'niqab' => ['نقاب', 2],
        'dresses' => ['فساتين', 3],
        'skirts' => ['جيب', 4],
    ];

    public function handle(): int
    {
        $path = $this->argument('path');
        if (! is_file($path)) {
            $this->error("File not found: {$path}");

            return self::FAILURE;
        }

        $rows = (new XlsxReader($path))->sheet($this->option('sheet'));
        array_shift($rows); // header

        $count = 0;
        DB::transaction(function () use ($rows, &$count) {
            $categories = [];
            foreach (self::CATEGORIES as $slug => [$name, $sort]) {
                $categories[$slug] = Category::updateOrCreate(['slug' => $slug], ['name' => $name, 'sort' => $sort]);
            }

            foreach ($rows as $row) {
                $sku = trim($row['B'] ?? '');
                $excelName = trim($row['C'] ?? '');
                if ($sku === '' || $excelName === '') {
                    continue;
                }

                [$catSlug, $name, $slug, $material, $sort] = self::PRODUCT_MAP[$excelName]
                    ?? ['khimar', $excelName, str($sku)->beforeLast('-')->lower()->toString(), null, 99];

                $cost = (int) round((float) ($row['E'] ?? 0));
                $price = (int) round((float) ($row['G'] ?? 0)) ?: $cost + (int) round((float) ($row['F'] ?? 0));
                $color = trim($row['D'] ?? '');

                $product = Product::firstOrCreate(['slug' => $slug], [
                    'category_id' => $categories[$catSlug]->id,
                    'name' => $name,
                    'code_prefix' => str($sku)->beforeLast('-')->toString(),
                    'material' => $material,
                    'price' => $price,
                    'sort' => $sort,
                ]);

                ProductVariant::updateOrCreate(['sku' => $sku], [
                    'product_id' => $product->id,
                    'color' => $color,
                    'color_hex' => ColorPalette::hex($color),
                    'cost' => $cost,
                    'price' => $price,
                    'min_qty' => max(1, (int) ($row['H'] ?? 1)),
                    'is_active' => strtolower(trim($row['I'] ?? 'yes')) !== 'no',
                ]);
                $count++;
            }
        });

        $this->info("Imported {$count} variants into ".Product::count().' products.');

        return self::SUCCESS;
    }
}
