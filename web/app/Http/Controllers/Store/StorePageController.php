<?php

namespace App\Http\Controllers\Store;

use App\Http\Controllers\Controller;
use App\Models\StorePage;
use App\Support\Localized;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class StorePageController extends Controller
{
    public function show(Request $request, string $slug): Response
    {
        $page = StorePage::where('slug', $slug)->firstOrFail();
        $isDraft = ! $page->is_published;
        abort_if($isDraft && ! $request->user()?->can('content.manage'), 404);

        $title = Localized::get($page, 'title');
        $body = (app()->getLocale() === 'en' && filled($page->body_en)) ? $page->body_en : (string) $page->body;

        return Inertia::render('store/page', [
            'page' => ['slug' => $page->slug, 'title' => $title, 'body' => $body, 'is_draft' => $isDraft],
            'meta' => [
                'title' => $title.' | '.__('سُمو'),
                'description' => Str::limit(trim(preg_replace('/[#*\-]+|\s+/u', ' ', $body)), 155),
            ],
        ]);
    }
}
