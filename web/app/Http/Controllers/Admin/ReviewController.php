<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReviewRequest;
use App\Models\Product;
use App\Models\Review;
use App\Support\TableSort;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/** Customer reviews (screenshots + written opinions) shown on the home page and product pages. */
class ReviewController extends Controller
{
    public function index(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));
        $kind = in_array($request->query('kind'), Review::KINDS, true) ? $request->query('kind') : '';
        $published = in_array($request->query('published'), ['yes', 'no'], true) ? $request->query('published') : '';
        $featured = in_array($request->query('featured'), ['yes', 'no'], true) ? $request->query('featured') : '';
        $productId = $request->integer('product_id') ?: null;

        $query = Review::query()->with('product:id,name')
            ->when($q !== '', function ($query) use ($q) {
                $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $q).'%';
                $query->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('name_en', 'like', $like)
                    ->orWhere('body', 'like', $like)->orWhere('body_en', 'like', $like)->orWhere('city', 'like', $like));
            })
            ->when($kind !== '', fn ($query) => $query->where('kind', $kind))
            ->when($published !== '', fn ($query) => $query->where('is_published', $published === 'yes'))
            ->when($featured !== '', fn ($query) => $query->where('is_featured', $featured === 'yes'))
            ->when($productId, fn ($query) => $query->where('product_id', $productId));

        $sort = TableSort::apply($query, $request, [
            'order' => fn ($qb, $dir) => $qb->orderBy('sort', $dir)->orderBy('id', $dir),
            'newest' => 'created_at',
            'rating' => 'rating',
        ], 'order', 'asc');

        return Inertia::render('admin/reviews/index', [
            'reviews' => $query->paginate(24)->withQueryString()->through(fn (Review $r) => [
                'id' => $r->id,
                'kind' => $r->kind,
                'image' => $r->image_url,
                'name' => $r->name,
                'city' => $r->city,
                'body' => $r->body,
                'rating' => $r->rating,
                'product' => $r->product?->name,
                'is_published' => $r->is_published,
                'is_featured' => $r->is_featured,
            ]),
            'filters' => ['q' => $q, 'kind' => $kind, 'published' => $published, 'featured' => $featured, 'product_id' => $productId ?? ''],
            'sort' => $sort,
            'products' => $this->productOptions(),
            'home_limit' => Review::HOME_LIMIT,
            'featured_count' => Review::published()->featured()->count(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/reviews/form', ['review' => null, 'products' => $this->productOptions()]);
    }

    public function store(ReviewRequest $request): RedirectResponse
    {
        Review::create($this->data($request) + ['sort' => (int) Review::max('sort') + 1]);

        return to_route('admin.reviews.index')->with('success', 'تم حفظ الرأي.');
    }

    public function edit(Review $review): Response
    {
        return Inertia::render('admin/reviews/form', [
            'review' => $review->only(['id', 'kind', 'image', 'name', 'name_en', 'city', 'city_en', 'body', 'body_en', 'rating', 'product_id', 'is_published', 'is_featured']),
            'products' => $this->productOptions(),
        ]);
    }

    public function update(ReviewRequest $request, Review $review): RedirectResponse
    {
        $review->update($this->data($request));

        return to_route('admin.reviews.index')->with('success', 'تم حفظ التعديلات.');
    }

    /** One bulk endpoint: publish / hide / feature / unfeature the selected reviews. */
    public function bulk(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:200'],
            'ids.*' => ['integer'],
            'action' => ['required', Rule::in(['publish', 'hide', 'feature', 'unfeature'])],
        ], ['ids.required' => 'اختاري رأي واحد على الأقل.', 'ids.min' => 'اختاري رأي واحد على الأقل.']);

        [$column, $value, $done] = match ($data['action']) {
            'publish' => ['is_published', true, 'تم نشر :n رأي.'],
            'hide' => ['is_published', false, 'تم إخفاء :n رأي.'],
            'feature' => ['is_featured', true, 'تم عرض :n رأي في الصفحة الرئيسية.'],
            'unfeature' => ['is_featured', false, 'تم إزالة :n رأي من الصفحة الرئيسية.'],
        };
        $count = Review::whereKey($data['ids'])->update([$column => $value]);

        return back()->with('success', str_replace(':n', (string) $count, $done));
    }

    /** Swap with the neighbour in the full order. The list is renumbered first so equal sorts cannot stall a move. */
    public function move(Request $request, Review $review): RedirectResponse
    {
        $dir = $request->validate(['direction' => ['required', Rule::in(['up', 'down'])]])['direction'];

        DB::transaction(function () use ($review, $dir) {
            $ids = Review::ordered()->pluck('id')->all();
            $i = array_search($review->id, $ids, true);
            $j = $dir === 'up' ? $i - 1 : $i + 1;
            if ($i === false || ! isset($ids[$j])) {
                return;
            }
            [$ids[$i], $ids[$j]] = [$ids[$j], $ids[$i]];
            foreach ($ids as $pos => $id) {
                Review::whereKey($id)->update(['sort' => $pos + 1]);
            }
        });

        return back();
    }

    public function destroy(Review $review): RedirectResponse
    {
        $review->delete();

        return to_route('admin.reviews.index')->with('success', 'تم حذف الرأي.');
    }

    private function productOptions()
    {
        return Product::orderBy('sort')->orderBy('id')->get(['id', 'name'])->map(fn ($p) => ['id' => $p->id, 'name' => $p->name]);
    }

    private function data(ReviewRequest $request): array
    {
        $d = $request->validated();
        foreach (['image', 'name', 'name_en', 'city', 'city_en', 'body', 'body_en'] as $k) {
            $d[$k] = filled($d[$k] ?? null) ? trim($d[$k]) : null;
        }
        if ($d['kind'] === 'screenshot') { // a screenshot carries only the picture (+ optional product link)
            $d = array_merge($d, ['name' => null, 'name_en' => null, 'city' => null, 'city_en' => null, 'body' => null, 'body_en' => null, 'rating' => null]);
        }
        $d['rating'] = $d['rating'] ?? null;
        $d['product_id'] = $d['product_id'] ?? null;
        $d['is_published'] = (bool) ($d['is_published'] ?? false);
        $d['is_featured'] = (bool) ($d['is_featured'] ?? false);

        return $d;
    }
}
