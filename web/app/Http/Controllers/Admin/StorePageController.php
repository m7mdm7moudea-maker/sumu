<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePageRequest;
use App\Models\StorePage;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class StorePageController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/pages/index', [
            'pages' => StorePage::orderBy('sort')->orderBy('id')->get()
                ->map(fn (StorePage $p) => $p->only(['id', 'slug', 'title', 'title_en', 'is_published', 'sort'])),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/pages/form', ['page' => null, 'nextSort' => (int) StorePage::max('sort') + 1]);
    }

    public function store(StorePageRequest $request): RedirectResponse
    {
        StorePage::create($this->data($request));

        return to_route('admin.pages.index')->with('success', 'تم حفظ الصفحة.');
    }

    public function edit(StorePage $page): Response
    {
        return Inertia::render('admin/pages/form', [
            'page' => $page->only(['id', 'slug', 'title', 'title_en', 'body', 'body_en', 'is_published', 'sort']),
            'nextSort' => $page->sort,
        ]);
    }

    public function update(StorePageRequest $request, StorePage $page): RedirectResponse
    {
        $page->update($this->data($request));

        return to_route('admin.pages.index')->with('success', 'تم حفظ التعديلات.');
    }

    public function toggle(StorePage $page): RedirectResponse
    {
        $page->update(['is_published' => ! $page->is_published]);

        return back()->with('success', $page->is_published ? 'الصفحة اتنشرت.' : 'الصفحة رجعت مسودة.');
    }

    public function destroy(StorePage $page): RedirectResponse
    {
        $page->delete();

        return to_route('admin.pages.index')->with('success', 'تم حذف الصفحة.');
    }

    private function data(StorePageRequest $request): array
    {
        $d = $request->validated();
        $d['is_published'] = (bool) ($d['is_published'] ?? false);
        $d['sort'] = (int) ($d['sort'] ?? 0);
        foreach (['title_en', 'body', 'body_en'] as $k) {
            $d[$k] = filled($d[$k] ?? null) ? $d[$k] : null;
        }

        return $d;
    }
}
