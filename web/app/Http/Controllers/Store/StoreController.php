<?php

namespace App\Http\Controllers\Store;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Review;
use App\Support\CatalogPickers;
use App\Support\Localized;
use App\Support\PageContent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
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

    public const SORTS = ['featured', 'popular', 'price_asc', 'price_desc', 'newest'];

    /** Order statuses whose quantities do not count as "sold". */
    private const UNSOLD = ['cancelled', 'returned', 'return_received'];

    private function sortKey(): string
    {
        $sort = request()->query('sort');

        return is_string($sort) && in_array($sort, self::SORTS, true) ? $sort : 'featured';
    }

    /**
     * Sorted product cards. Featured order (products.sort) is the base and the tie-breaker; sorting runs
     * on the (small) presented collection so it behaves identically on SQLite and MySQL and uses the same
     * displayed price the cards show.
     */
    private function sortedCards(Builder $query, string $sort): Collection
    {
        if ($sort === 'newest') {
            $query->reorder()->orderByDesc('created_at')->orderBy('sort');
        }

        $sold = $sort === 'popular' ? $this->soldByProduct() : collect();

        $rows = $query->get()->map(fn (Product $p) => ['card' => CatalogPresenter::card($p), 'sold' => (int) ($sold[$p->id] ?? 0)]);

        $rows = match ($sort) {
            'popular' => $rows->sortByDesc('sold'),
            // price-on-request items always go last, in both directions
            'price_asc', 'price_desc' => $this->byPrice($rows, $sort === 'price_desc'),
            default => $rows,
        };

        return $rows->map(fn ($r) => $r['card'])->values();
    }

    private function byPrice(Collection $rows, bool $desc): Collection
    {
        [$asked, $priced] = $rows->partition(fn ($r) => $r['card']['price_on_request']);
        $priced = $desc ? $priced->sortByDesc(fn ($r) => $r['card']['price']) : $priced->sortBy(fn ($r) => $r['card']['price']);

        return $priced->concat($asked);
    }

    /** product_id => total qty sold, excluding cancelled / returned orders. */
    private function soldByProduct(): Collection
    {
        return OrderItem::query()
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('product_variants', 'product_variants.id', '=', 'order_items.product_variant_id')
            ->whereNotIn('orders.status', self::UNSOLD)
            ->groupBy('product_variants.product_id')
            ->selectRaw('product_variants.product_id as product_id, SUM(order_items.qty) as sold')
            ->pluck('sold', 'product_id');
    }

    public function home(): Response
    {
        $products = $this->catalog()->get();

        return Inertia::render('store/home', [
            'categories' => Category::where('is_active', true)->whereHas('products', fn ($q) => $q->active())->orderBy('sort')
                ->withCount(['products' => fn ($q) => $q->active()])->get()
                ->map(fn (Category $c) => [
                    'slug' => $c->slug, 'name' => Localized::get($c, 'name'), 'image' => $c->image_url, 'count' => $c->products_count,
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
            // every colour with its own photo (one per variant): sections that pick specific colours resolve against it
            'paletteAll' => CatalogPickers::palette($products),
            // product picker data for the visual editor — staff only
            'picker' => request()->user('web')?->can('content.manage') ? ['products' => CatalogPickers::products($products)] : null,
            // featured + published customer reviews for the reviews section (dashboard: آراء العميلات)
            'reviews' => Review::forHome(),
            'content' => $this->content('home'),
        ]);
    }

    /**
     * Editable sections for a page. Visitors get the published list (null = the theme's built-in default);
     * staff with content.manage also get the draft so the editor can resume where they stopped.
     */
    private function content(string $page): array
    {
        $theme = app()->bound('store.theme') ? app('store.theme') : \App\Http\Middleware\SetTheme::DEFAULT;
        $layout = PageContent::layout($page, $theme);
        $data = ['page' => $page, 'theme' => $theme, 'sections' => $layout?->published];

        if (request()->user('web')?->can('content.manage')) {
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
        $sort = $this->sortKey();

        return Inertia::render('store/category', [
            'category' => ['slug' => $category->slug, 'name' => Localized::get($category, 'name')],
            'products' => $this->sortedCards($this->catalog()->where('category_id', $category->id), $sort),
            'sort' => $sort,
            'meta' => ['title' => Localized::get($category, 'name').' | '.__('سُمو')],
        ]);
    }

    public function offers(): Response
    {
        $sort = $this->sortKey();

        return Inertia::render('store/category', [
            'category' => ['slug' => 'offers', 'name' => __('العروض والقطع الخاصة')],
            'products' => $this->sortedCards($this->catalog()->where('is_offer', true), $sort),
            'sort' => $sort,
            'meta' => ['title' => __('العروض').' | '.__('سُمو')],
        ]);
    }

    public function product(Product $product): Response
    {
        abort_unless($product->is_active, 404);
        $product->load(['category', 'images', 'variants' => fn ($q) => $q->where('is_active', true)->orderBy('sku')]);
        abort_if($product->category && ! $product->category->is_active, 404); // a hidden category hides its products too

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
            'reviews' => Review::forProduct($product),
            'related' => $this->catalog()->where('id', '!=', $product->id)->limit(4)->get()->map(CatalogPresenter::card(...)),
            'meta' => [
                'title' => $card['name'].' | '.__('سُمو'),
                'description' => $card['price_on_request']
                    ? __(':count لون متاح. السعر عند الطلب — اسألي علينا على واتساب.', ['count' => $product->variants->count()])
                    : __(':count لون متاح. السعر :price جنيه، والدفع عند الاستلام.', [
                        'count' => $product->variants->count(),
                        'price' => $card['price'],
                    ]),
                'image' => $card['image'],
                'type' => 'product',
                ...($card['price_on_request'] ? [] : ['price' => $card['price']]),
            ],
        ]);
    }
}
