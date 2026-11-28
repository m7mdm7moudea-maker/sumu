<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CategoryRequest;
use App\Models\Category;
use App\Support\ProductCodes;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/categories/index', [
            'code_mode' => ProductCodes::mode(),
            'categories' => Category::withCount('products')->orderBy('sort')->orderBy('id')->get()->map(fn (Category $c) => [
                'id' => $c->id,
                'name' => $c->name,
                'name_en' => $c->name_en,
                'slug' => $c->slug,
                'code_prefix' => $c->code_prefix,
                'image_url' => $c->image_url,
                'sort' => $c->sort,
                'is_active' => $c->is_active,
                'products_count' => $c->products_count,
            ]),
        ]);
    }

    public function store(CategoryRequest $request)
    {
        $data = $request->validated();
        $path = $request->file('image')?->store('categories', 'public');

        Category::create([
            'name' => $data['name'],
            'name_en' => $data['name_en'] ?? null,
            'slug' => $this->slugFor($data),
            'code_prefix' => $data['code_prefix'] ?? null,
            'image' => $path,
            'sort' => $data['sort'] ?? ((int) Category::max('sort') + 1),
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]);

        return back()->with('success', 'تم إضافة القسم.');
    }

    public function update(CategoryRequest $request, Category $category)
    {
        $data = $request->validated();
        $fields = [
            'name' => $data['name'],
            'name_en' => $data['name_en'] ?? null,
            'slug' => $this->slugFor($data, $category),
            'code_prefix' => $data['code_prefix'] ?? null,
            'sort' => $data['sort'] ?? $category->sort,
            'is_active' => (bool) ($data['is_active'] ?? false),
        ];

        if ($request->hasFile('image')) {
            $this->deleteImage($category->image);
            $fields['image'] = $request->file('image')->store('categories', 'public');
        } elseif ($request->boolean('remove_image')) {
            $this->deleteImage($category->image);
            $fields['image'] = null;
        }

        $category->update($fields);

        return back()->with('success', 'تم حفظ القسم.');
    }

    /** Show/hide a category on the storefront from the list (its products are hidden with it). */
    public function toggle(Request $request, Category $category)
    {
        $on = (bool) $request->validate(['is_active' => ['required', 'boolean']])['is_active'];
        $category->update(['is_active' => $on]);

        return back()->with('success', $on ? "قسم «{$category->name}» بقى ظاهر." : "قسم «{$category->name}» اتخفى من المتجر.");
    }

    public function destroy(Category $category)
    {
        if ($category->products()->exists()) {
            return back()->withErrors(['category' => 'القسم ده فيه منتجات. انقلي المنتجات لقسم تاني الأول أو أخفي القسم بدل الحذف.']);
        }

        $this->deleteImage($category->image);
        $category->delete();

        return back()->with('success', 'تم حذف القسم.');
    }

    /** Explicit slug wins; else English name; else keep the current one; else c-<random>. Always unique. */
    private function slugFor(array $data, ?Category $category = null): string
    {
        $base = Str::slug((string) ($data['slug'] ?? '')) ?: Str::slug((string) ($data['name_en'] ?? ''));
        if ($base === '') {
            return $category?->slug ?? 'c-'.Str::lower(Str::random(8));
        }
        $slug = $base;
        for ($n = 2; Category::where('slug', $slug)->when($category, fn ($q) => $q->whereKeyNot($category->id))->exists(); $n++) {
            $slug = $base.'-'.$n;
        }

        return $slug;
    }

    /** only dashboard uploads live on the public disk; built assets (/media, media/) and links are never deleted */
    private function deleteImage(?string $path): void
    {
        if ($path && ! str_starts_with($path, 'http') && ! str_starts_with($path, 'media/') && ! str_starts_with($path, '/')) {
            Storage::disk('public')->delete($path);
        }
    }
}
