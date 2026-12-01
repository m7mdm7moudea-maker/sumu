<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProductImagesRequest;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\StoreVariantRequest;
use App\Models\OrderItem;
use App\Models\ProductVariant;
use Illuminate\Support\Str;
use App\Http\Requests\Admin\UpdateProductImageRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Models\Category;
use App\Models\Product;
use App\Models\Setting;
use App\Support\ProductCodes;
use App\Support\TableSort;
use App\Models\ProductImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public const LOW_STOCK = 3;

    public function index(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));
        $categoryId = $request->integer('category_id') ?: null;
        $status = in_array($request->query('status'), ['active', 'hidden'], true) ? $request->query('status') : '';
        $offer = $request->boolean('offer');
        $low = $request->boolean('low');

        $query = Product::query()
            ->with(['category:id,name', 'variants', 'images'])
            ->withSum('variants as stock_total', 'stock') // SUM ignores NULL = untracked
            ->when($q !== '', function ($query) use ($q) {
                $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $q).'%';
                $query->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('name_en', 'like', $like)->orWhere('code', 'like', $like)
                    ->orWhereHas('variants', fn ($v) => $v->where('sku', 'like', $like)->orWhere('color', 'like', $like)));
            })
            ->when($categoryId, fn ($query) => $query->where('category_id', $categoryId))
            ->when($status !== '', fn ($query) => $query->where('is_active', $status === 'active'))
            ->when($offer, fn ($query) => $query->where('is_offer', true))
            ->when($low, fn ($query) => $query->whereHas('variants', fn ($v) => $v->where('is_active', true)->whereNotNull('stock')->where('stock', '<=', self::LOW_STOCK)));

        $sort = TableSort::apply($query, $request, [
            'order' => fn ($qb, $dir) => $qb->orderBy('category_id', $dir)->orderBy('sort', $dir)->orderBy('id', $dir),
            'name' => 'name',
            'price' => 'price',
            'stock' => 'stock_total',
        ], 'order', 'asc');

        $products = $query->paginate(24)->withQueryString()->through(fn (Product $p) => [
            'id' => $p->id,
            'name' => $p->name,
            'code' => $p->code,
            'category' => $p->category?->name,
            'price' => $p->price,
            'is_active' => $p->is_active,
            'is_offer' => $p->is_offer,
            'image' => $p->images->first()?->url,
            'stock_total' => $p->stock_total === null ? null : (int) $p->stock_total,
            'variants' => $p->variants->map(fn ($v) => [
                'id' => $v->id,
                'color' => $v->color,
                'color_hex' => $v->color_hex,
                'stock' => $v->stock,
                'is_active' => $v->is_active,
            ]),
        ]);

        return Inertia::render('admin/products/index', [
            'products' => $products,
            'filters' => ['q' => $q, 'category_id' => $categoryId ?? '', 'status' => $status, 'offer' => $offer, 'low' => $low],
            'sort' => $sort,
            'categories' => Category::orderBy('sort')->orderBy('id')->get(['id', 'name']),
            'low_stock' => self::LOW_STOCK,
        ]);
    }

    public function updateCodeMode(Request $request)
    {
        $data = $request->validate(['mode' => ['required', Rule::in(ProductCodes::MODES)]]);
        Setting::put('product_code_mode', $data['mode']);

        return back()->with('success', $data['mode'] === 'auto' ? 'التكويد بقى تلقائي.' : 'التكويد بقى يدوي.');
    }

    public function bulkVisibility(Request $request)
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:200'],
            'ids.*' => ['integer', 'exists:products,id'],
            'is_active' => ['required', 'boolean'],
        ], [
            'ids.required' => 'اختاري منتج واحد على الأقل.',
            'ids.min' => 'اختاري منتج واحد على الأقل.',
        ]);

        $count = Product::whereKey($data['ids'])->update(['is_active' => (bool) $data['is_active']]);

        return back()->with('success', $data['is_active'] ? "تم إظهار {$count} منتج." : "تم إخفاء {$count} منتج.");
    }

    public function create(Request $request): Response
    {
        $categories = Category::orderBy('sort')->orderBy('id')->get(['id', 'name', 'slug', 'code_prefix']);

        return Inertia::render('admin/products/create', [
            'categories' => $categories->map->only(['id', 'name'])->values(),
            'code_mode' => ProductCodes::mode(),
            'code_suggestions' => ProductCodes::suggestions($categories),
            'can_see_cost' => $request->user()->can('finance.costs'),
        ]);
    }

    public function store(StoreProductRequest $request)
    {
        $data = $request->validated();
        $isOwner = $request->user()->can('finance.costs');

        $product = DB::transaction(function () use ($data, $isOwner) {
            $slug = $this->uniqueSlug(Str::slug((string) ($data['name_en'] ?? '')));
            $code = ProductCodes::mode() === 'manual' ? $data['code'] : ProductCodes::next(Category::find($data['category_id']));

            $product = Product::create(collect($data)->except(['variants', 'code', 'images'])->all() + [
                'code' => $code,
                'slug' => $slug ?? 'p-'.Str::random(12), // placeholder when there is no English name; replaced with p-<id> below
                'sort' => (int) Product::where('category_id', $data['category_id'])->max('sort') + 1,
                'is_offer' => (bool) ($data['is_offer'] ?? false),
                'is_active' => (bool) ($data['is_active'] ?? false),
            ]);
            if ($slug === null) {
                $product->update(['slug' => 'p-'.$product->id]);
            }

            foreach ($data['variants'] as $v) {
                $this->createVariant($product, $v, $isOwner);
            }

            return $product;
        });

        // photos picked on the create page follow one by one from the browser, onto the edit page this redirects to
        return redirect()->route('admin.products.edit', $product)->with('success', 'تم إنشاء المنتج. فعّليه لما يبقى جاهز.');
    }

    /** Stores the full photo + its card thumb; returns both paths. */
    private function storePhoto(Request $request): array
    {
        return [
            'path' => $request->file('image')->store('products', 'public'),
            'thumb_path' => $request->file('thumb')?->store('products/thumbs', 'public'),
        ];
    }

    public function storeVariant(StoreVariantRequest $request, Product $product)
    {
        $this->createVariant($product, $request->validated(), $request->user()->can('finance.costs'));

        return back()->with('success', 'تمت إضافة اللون.');
    }

    public function destroyVariant(ProductVariant $variant)
    {
        if (OrderItem::where('product_variant_id', $variant->id)->exists()) {
            return back()->withErrors(['variant' => 'اللون ده موجود في طلبات سابقة ومينفعش يتحذف. عطّليه (متاح = لا) بدل الحذف.']);
        }
        if ($variant->product->variants()->count() <= 1) {
            return back()->withErrors(['variant' => 'المنتج لازم يفضل فيه لون واحد على الأقل.']);
        }

        DB::transaction(function () use ($variant) {
            ProductImage::where('product_variant_id', $variant->id)->update(['product_variant_id' => null]);
            $variant->delete();
        });

        return back()->with('success', 'تم حذف اللون.');
    }

    /** A free slug derived from $base, or null when $base is empty. */
    private function uniqueSlug(string $base): ?string
    {
        if ($base === '') {
            return null;
        }
        $slug = $base;
        for ($n = 2; Product::where('slug', $slug)->exists(); $n++) {
            $slug = $base.'-'.$n;
        }

        return $slug;
    }

    private function createVariant(Product $product, array $v, bool $isOwner): ProductVariant
    {
        $sku = ProductCodes::nextSku($product);

        return $product->variants()->create([
            'sku' => $sku,
            'color' => $v['color'],
            'color_en' => $v['color_en'] ?? null,
            'color_hex' => $v['color_hex'] ?? null,
            'price' => $v['price'] ?? $product->price,
            'cost' => $isOwner ? ($v['cost'] ?? 0) : 0,
            'stock' => $v['stock'] ?? null,
            'is_active' => (bool) ($v['is_active'] ?? true),
        ]);
    }

    public function edit(Request $request, Product $product): Response
    {
        $product->load(['variants', 'allImages']);
        $isOwner = $request->user()->can('finance.costs');

        return Inertia::render('admin/products/edit', [
            'categories' => Category::orderBy('sort')->orderBy('id')->get(['id', 'name']),
            'product' => [
                'id' => $product->id,
                'slug' => $product->slug,
                'code' => $product->code,
                'sku_rename_allowed' => ! $this->hasOrderedVariants($product),
                'category_id' => $product->category_id,
                'name' => $product->name,
                'name_en' => $product->name_en,
                'description' => $product->description,
                'material' => $product->material,
                'price' => $product->price,
                'compare_at_price' => $product->compare_at_price,
                'is_offer' => $product->is_offer,
                'is_active' => $product->is_active,
                'variants' => $product->variants->map(fn ($v) => [
                    'id' => $v->id,
                    'sku' => $v->sku,
                    'color' => $v->color,
                    'color_en' => $v->color_en,
                    'color_hex' => $v->color_hex,
                    'price' => $v->price,
                    'cost' => $isOwner ? $v->cost : null,
                    'stock' => $v->stock,
                    'is_active' => $v->is_active,
                ]),
                'images' => $product->allImages->map(fn ($i) => [
                    'id' => $i->id,
                    'url' => $i->thumb_url, // the dashboard shows 72px tiles
                    'full_url' => $i->url,
                    'sort' => $i->sort,
                    'product_variant_id' => $i->product_variant_id,
                    'is_active' => $i->is_active,
                ]),
            ],
            'can_see_cost' => $isOwner,
        ]);
    }

    public function update(UpdateProductRequest $request, Product $product)
    {
        $data = $request->validated();
        $isOwner = $request->user()->can('finance.costs');

        DB::transaction(function () use ($data, $product, $isOwner) {
            $codeChanged = $data['code'] !== $product->code;
            $product->update(collect($data)->except(['variants', 'rename_skus'])->all());

            if ($codeChanged && ($data['rename_skus'] ?? false) && ! $this->hasOrderedVariants($product)) {
                $this->renameSkus($product);
            }

            foreach ($data['variants'] ?? [] as $v) {
                $fields = [
                    'color' => $v['color'],
                    'color_en' => $v['color_en'] ?? null,
                    'color_hex' => $v['color_hex'] ?? null,
                    'price' => $v['price'],
                    'stock' => $v['stock'] ?? null,
                    'is_active' => $v['is_active'] ?? false,
                ];
                if ($isOwner && isset($v['cost'])) {
                    $fields['cost'] = $v['cost'];
                }
                $product->variants()->whereKey($v['id'])->update($fields);
            }
        });

        return back()->with('success', 'تم حفظ المنتج.');
    }

    private function hasOrderedVariants(Product $product): bool
    {
        return OrderItem::whereIn('product_variant_id', $product->variants()->select('id'))->exists();
    }

    /** CODE-001.. in id order. Goes through temporary SKUs first so the unique index is never hit mid-rename. */
    private function renameSkus(Product $product): void
    {
        $variants = $product->variants()->orderBy('id')->get();
        foreach ($variants as $v) {
            $v->update(['sku' => 'tmp-'.$v->id.'-'.Str::random(6)]);
        }
        $n = 0;
        foreach ($variants as $v) {
            do {
                $sku = sprintf('%s-%03d', $product->code, ++$n);
            } while (ProductVariant::where('sku', $sku)->exists());
            $v->update(['sku' => $sku]);
        }
    }

    /** One photo from the browser's upload queue (JSON: the queue refreshes the page itself once it's done). */
    public function storeImages(StoreProductImagesRequest $request, Product $product): JsonResponse
    {
        $image = $product->allImages()->create($this->storePhoto($request) + [
            'product_variant_id' => $request->integer('product_variant_id') ?: null,
            'sort' => (int) $product->allImages()->reorder()->max('sort') + 1,
        ]);

        return response()->json(['id' => $image->id]);
    }

    /** Swaps the picture itself; its colour, place, main status and visibility stay as they are. */
    public function replaceImage(StoreProductImagesRequest $request, ProductImage $image): JsonResponse
    {
        $old = $image->replicate();
        $image->update($this->storePhoto($request));
        $old->deleteFiles();

        return response()->json(['id' => $image->id]);
    }

    /**
     * The full photo order, first = main (the listing photo is the first visible one).
     * Must name every photo of this product exactly once, so a stale page can't drop or steal photos.
     */
    public function reorderImages(Request $request, Product $product)
    {
        $current = $product->allImages()->pluck('id')->all();
        $ids = $request->validate([
            'ids' => ['required', 'array', 'size:'.count($current)],
            'ids.*' => ['integer', 'distinct', Rule::in($current)],
        ], [
            'ids.size' => 'الصور اتغيّرت من مكان تاني. حدّثي الصفحة وجرّبي تاني.',
            'ids.*.in' => 'الصور اتغيّرت من مكان تاني. حدّثي الصفحة وجرّبي تاني.',
            'ids.*.distinct' => 'ترتيب الصور غير صحيح.',
        ])['ids'];

        DB::transaction(function () use ($ids) {
            foreach (array_values($ids) as $i => $id) {
                ProductImage::whereKey($id)->update(['sort' => $i + 1]);
            }
        });

        return back()->with('success', 'تم حفظ ترتيب الصور.');
    }

    public function updateImage(UpdateProductImageRequest $request, ProductImage $image)
    {
        $image->update($request->validated());

        return back()->with('success', 'تم تحديث الصورة.');
    }

    public function toggleImage(Request $request, ProductImage $image)
    {
        $on = $request->validate(['is_active' => ['required', 'boolean']])['is_active'];
        $image->update(['is_active' => (bool) $on]);

        return back()->with('success', $on ? 'الصورة بقت ظاهرة في المتجر.' : 'الصورة اتخفت من المتجر.');
    }

    /** Soft delete: the page offers "تراجع" right away; files go after ProductImage::UNDO_HOURS. */
    public function destroyImage(ProductImage $image)
    {
        $image->delete();
        ProductImage::purgeTrashed();

        return back(); // no flash: the page shows its own undo bar
    }

    public function restoreImage(int $image)
    {
        ProductImage::onlyTrashed()->findOrFail($image)->restore();

        return back()->with('success', 'الصورة رجعت مكانها.');
    }
}
