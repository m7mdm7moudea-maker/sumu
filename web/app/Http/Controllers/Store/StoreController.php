<?php

namespace App\Http\Controllers\Store;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Inertia\Inertia;
use Inertia\Response;

class StoreController extends Controller
{
    private function catalog(): Builder
    {
        return Product::active()
            ->whereHas('category', fn ($q) => $q->where('is_active', true))
            ->with(['category', 'variants', 'images'])
            ->orderBy('sort');
    }

    public function home(): Response
    {
        $products = $this->catalog()->get();

        return Inertia::render('store/home', [
            'categories' => Category::where('is_active', true)->orderBy('sort')
                ->withCount(['products' => fn ($q) => $q->active()])->get()
                ->map(fn (Category $c) => [
                    'slug' => $c->slug, 'name' => $c->name, 'image' => $c->image, 'count' => $c->products_count,
                ]),
            'offers' => $products->where('is_offer', true)->values()->map(CatalogPresenter::card(...)),
            'products' => $products->map(CatalogPresenter::card(...)),
        ]);
    }

    public function category(Category $category): Response
    {
        abort_unless($category->is_active, 404);

        return Inertia::render('store/category', [
            'category' => ['slug' => $category->slug, 'name' => $category->name],
            'products' => $this->catalog()->where('category_id', $category->id)->get()->map(CatalogPresenter::card(...)),
            'meta' => ['title' => $category->name.' | سُمو'],
        ]);
    }

    public function offers(): Response
    {
        return Inertia::render('store/category', [
            'category' => ['slug' => 'offers', 'name' => 'العروض والقطع الخاصة'],
            'products' => $this->catalog()->where('is_offer', true)->get()->map(CatalogPresenter::card(...)),
            'meta' => ['title' => 'العروض | سُمو'],
        ]);
    }

    public function product(Product $product): Response
    {
        abort_unless($product->is_active, 404);
        $product->load(['category', 'images', 'variants' => fn ($q) => $q->where('is_active', true)->orderBy('sku')]);

        $card = CatalogPresenter::card($product);

        return Inertia::render('store/product', [
            'product' => [
                ...$card,
                'material' => $product->material,
                'description' => $product->description,
                'category_slug' => $product->category->slug,
                'images' => $product->images->map(fn ($i) => ['url' => $i->url, 'variant_id' => $i->product_variant_id]),
                'variants' => $product->variants->map(CatalogPresenter::variant(...)),
            ],
            'related' => $this->catalog()->where('id', '!=', $product->id)->limit(4)->get()->map(CatalogPresenter::card(...)),
            'meta' => [
                'title' => $product->name.' | سُمو',
                'description' => trim(($product->material ? 'خامة '.$product->material.' — ' : '').'متاح بـ '.$product->variants->count().' لون. السعر '.$card['price'].' جنيه، والدفع عند الاستلام.'),
                'image' => $card['image'],
                'type' => 'product',
                'price' => $card['price'],
            ],
        ]);
    }
}
