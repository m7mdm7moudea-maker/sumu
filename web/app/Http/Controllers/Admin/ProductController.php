<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProductImagesRequest;
use App\Http\Requests\Admin\UpdateProductImageRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        $products = Product::with(['category:id,name', 'variants', 'images'])
            ->orderBy('category_id')->orderBy('sort')->orderBy('id')
            ->get()
            ->map(fn (Product $p) => [
                'id' => $p->id,
                'name' => $p->name,
                'category' => $p->category?->name,
                'price' => $p->price,
                'is_active' => $p->is_active,
                'is_offer' => $p->is_offer,
                'image' => $p->images->first()?->url,
                'variants' => $p->variants->map(fn ($v) => [
                    'id' => $v->id,
                    'color' => $v->color,
                    'color_hex' => $v->color_hex,
                    'stock' => $v->stock,
                    'is_active' => $v->is_active,
                ]),
            ]);

        return Inertia::render('admin/products/index', ['products' => $products]);
    }

    public function edit(Request $request, Product $product): Response
    {
        $product->load(['variants', 'images']);
        $isOwner = $request->user()->can('finance.costs');

        return Inertia::render('admin/products/edit', [
            'product' => [
                'id' => $product->id,
                'name' => $product->name,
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
                    'color_hex' => $v->color_hex,
                    'price' => $v->price,
                    'cost' => $isOwner ? $v->cost : null,
                    'stock' => $v->stock,
                    'is_active' => $v->is_active,
                ]),
                'images' => $product->images->map(fn ($i) => [
                    'id' => $i->id,
                    'url' => $i->url,
                    'sort' => $i->sort,
                    'product_variant_id' => $i->product_variant_id,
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
            $product->update(collect($data)->except('variants')->all());

            foreach ($data['variants'] ?? [] as $v) {
                $fields = [
                    'color' => $v['color'],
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

    public function storeImages(StoreProductImagesRequest $request, Product $product)
    {
        $sort = (int) $product->images()->max('sort');

        foreach ($request->file('images') as $file) {
            $product->images()->create([
                'product_variant_id' => $request->input('product_variant_id') ?: null,
                'path' => $file->store('products', 'public'),
                'sort' => ++$sort,
            ]);
        }

        return back()->with('success', 'تم رفع الصور.');
    }

    public function updateImage(UpdateProductImageRequest $request, ProductImage $image)
    {
        $image->update($request->validated());

        return back()->with('success', 'تم تحديث الصورة.');
    }

    public function destroyImage(ProductImage $image)
    {
        if (! str_starts_with($image->path, 'http')) {
            Storage::disk('public')->delete($image->path);
        }
        $image->delete();

        return back()->with('success', 'تم حذف الصورة.');
    }
}
