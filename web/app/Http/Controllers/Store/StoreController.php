<?php

namespace App\Http\Controllers\Store;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Support\Localized;
use App\Support\PageContent;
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
                    'slug' => $c->slug, 'name' => Localized::get($c, 'name'), 'image' => $c->image, 'count' => $c->products_count,
                ]),
            'offers' => $products->where('is_offer', true)->values()->map(CatalogPresenter::card(...)),
            'products' => $products->map(CatalogPresenter::card(...)),
            // "pick your color" strip: one photo per color that has a real image
            'palette' => $products->flatMap(fn (Product $p) => $p->variants
                ->filter(fn ($v) => $v->is_active && $p->images->firstWhere('product_variant_id', $v->id))
                ->map(fn ($v) => [
                    'color' => Localized::get($v, 'color'),
                    'hex' => $v->color_hex,
                    'image' => $p->images->firstWhere('product_variant_id', $v->id)->thumb_url,
                    'product' => $p->slug,
                    'variant' => $v->id,
                ]))
                ->unique('color')->values()->take(14),
            'content' => $this->content('home'),
        ]);
    }

    /**
     * Editable sections for a page. Visitors get the published list (null = the theme's built-in default);
     * staff with content.manage also get the draft so the editor can resume where they stopped.
     */
    private function content(string $page): array
    {
        $theme = app()->bound('store.theme') ? app('store.theme') : 'royal';
        $layout = PageContent::layout($page, $theme);
        $data = ['page' => $page, 'theme' => $theme, 'sections' => $layout?->published];

        if (request()->user()?->can('content.manage')) {
            $data['editor'] = [
                'draft' => $layout?->draft,
                'published_at' => $layout?->published_at?->toIso8601String(),
                'can_revert' => (bool) $layout?->published,
                'themes' => collect(PageContent::themes())->reject(fn ($t) => $t === $theme)->values(),
            ];
        }

        return $data;
    }

    public function category(Category $category): Response
    {
        abort_unless($category->is_active, 404);

        return Inertia::render('store/category', [
            'category' => ['slug' => $category->slug, 'name' => Localized::get($category, 'name')],
            'products' => $this->catalog()->where('category_id', $category->id)->get()->map(CatalogPresenter::card(...)),
            'meta' => ['title' => Localized::get($category, 'name').' | '.__('سُمو')],
        ]);
    }

    public function offers(): Response
    {
        return Inertia::render('store/category', [
            'category' => ['slug' => 'offers', 'name' => __('العروض والقطع الخاصة')],
            'products' => $this->catalog()->where('is_offer', true)->get()->map(CatalogPresenter::card(...)),
            'meta' => ['title' => __('العروض').' | '.__('سُمو')],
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
                'material' => Localized::get($product, 'material'),
                'description' => Localized::get($product, 'description'),
                'category_slug' => $product->category->slug,
                // ?color=<variant id> or ?c=<Arabic colour name> (lookbook photos link by colour)
                'selected_variant' => (int) request('color') ?: $product->variants->firstWhere('color', request('c'))?->id,
                'images' => $product->images->map(fn ($i) => ['url' => $i->url, 'thumb' => $i->thumb_url, 'variant_id' => $i->product_variant_id]),
                'variants' => $product->variants->map(CatalogPresenter::variant(...)),
            ],
            'related' => $this->catalog()->where('id', '!=', $product->id)->limit(4)->get()->map(CatalogPresenter::card(...)),
            'meta' => [
                'title' => $card['name'].' | '.__('سُمو'),
                'description' => __(':count لون متاح. السعر :price جنيه، والدفع عند الاستلام.', [
                    'count' => $product->variants->count(),
                    'price' => $card['price'],
                ]),
                'image' => $card['image'],
                'type' => 'product',
                'price' => $card['price'],
            ],
        ]);
    }
}
