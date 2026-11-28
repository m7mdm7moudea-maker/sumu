<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PageLayoutRevision;
use App\Support\PageContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Visual editor endpoints (used from the storefront in edit mode). All behind can:content.manage.
 * Draft → publish keeps the last few published versions so "undo last publish" is one tap.
 */
class ContentController extends Controller
{
    /** Widths the browser produces before upload (it resizes + converts to WebP/JPEG on the device). */
    public const WIDTHS = [500, 1000, 1600];

    public function saveDraft(Request $request, string $page, string $theme): RedirectResponse
    {
        $this->guard($page, $theme);
        $sections = PageContent::sanitize($request->input('sections'), $theme);

        $layout = PageContent::layoutOrNew($page, $theme);
        $layout->fill(['draft' => $sections, 'updated_by' => $request->user()->id])->save();

        return back();
    }

    public function publish(Request $request, string $page, string $theme): RedirectResponse
    {
        $this->guard($page, $theme);
        $layout = PageContent::layoutOrNew($page, $theme);
        // publishing what's on screen: accept the sections in the request so nothing unsaved is lost
        $sections = $request->has('sections') ? PageContent::sanitize($request->input('sections'), $theme) : $layout->draft;
        if ($sections === null) {
            throw ValidationException::withMessages(['sections' => 'مفيش تعديلات للنشر.']);
        }

        DB::transaction(function () use ($layout, $sections, $request) {
            $layout->fill(['published' => $sections, 'draft' => null, 'published_at' => now(), 'updated_by' => $request->user()->id])->save();
            $layout->revisions()->create(['sections' => $sections, 'user_id' => $request->user()->id]);
            $keep = $layout->revisions()->limit(PageLayoutRevision::KEEP)->pluck('id');
            $layout->revisions()->whereNotIn('id', $keep)->delete();
        });

        return back()->with('success', 'تم النشر — التعديلات ظاهرة للعميلات دلوقتي.');
    }

    public function discard(string $page, string $theme): RedirectResponse
    {
        $this->guard($page, $theme);
        PageContent::layout($page, $theme)?->update(['draft' => null]);

        return back()->with('success', 'تم إلغاء التعديلات اللي مش منشورة.');
    }

    /** Undo the last publish: go back to the version before it (or to the theme's built-in default). */
    public function revert(Request $request, string $page, string $theme): RedirectResponse
    {
        $this->guard($page, $theme);
        $layout = PageContent::layout($page, $theme);
        if (! $layout || $layout->published === null) {
            throw ValidationException::withMessages(['sections' => 'مفيش نشر سابق للرجوع عنه.']);
        }

        DB::transaction(function () use ($layout, $request) {
            $layout->revisions()->first()?->delete();
            $previous = $layout->revisions()->first();
            $layout->update(['published' => $previous?->sections, 'draft' => null, 'published_at' => now(), 'updated_by' => $request->user()->id]);
        });

        return back()->with('success', 'رجعنا للنسخة اللي قبل آخر نشر.');
    }

    /** Copy the shared-library sections (theme-specific ones don't fit another design) from another theme into this draft. */
    public function copyFrom(Request $request, string $page, string $theme): RedirectResponse
    {
        $this->guard($page, $theme);
        $from = $request->validate(['from' => ['required', Rule::in(PageContent::themes()), Rule::notIn([$theme])]])['from'];

        $source = PageContent::layout($page, $from);
        $incoming = collect($source?->draft ?? $source?->published ?? [])->filter(fn ($s) => str_starts_with($s['type'], 'lib.'));
        if ($incoming->isEmpty()) {
            throw ValidationException::withMessages(['from' => 'التصميم ده مفيهوش أقسام إضافية تتنسخ.']);
        }

        $layout = PageContent::layoutOrNew($page, $theme);
        $current = $request->has('sections') ? PageContent::sanitize($request->input('sections'), $theme) : ($layout->draft ?? $layout->published ?? []);
        $copied = $incoming->map(fn ($s) => ['id' => Str::lower(Str::random(10))] + $s)->values()->all();
        $layout->fill(['draft' => PageContent::sanitize([...$current, ...$copied], $theme), 'updated_by' => $request->user()->id])->save();

        return back()->with('success', 'اتنسخت '.count($copied).' أقسام للمسودة.');
    }

    /**
     * Image upload: the browser sends the same picture at 3 widths (already resized/compressed on the device,
     * which also keeps shared hosting free of image libraries). We verify each file really is an image.
     */
    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'files' => ['required', 'array', 'size:'.count(self::WIDTHS)],
            'files.*' => ['required', 'file', 'mimetypes:image/webp,image/jpeg,image/png', 'max:4096'],
        ], ['files.*.mimetypes' => 'الصورة لازم تكون JPG أو PNG أو WebP.', 'files.*.max' => 'حجم الصورة كبير.']);

        $base = 'content/'.now()->format('Y/m').'/'.Str::lower(Str::random(16));
        foreach (array_values($request->file('files')) as $i => $file) {
            $info = @getimagesize($file->getRealPath());
            abort_unless($info && $info[0] > 0 && $info[0] <= 2400 && $info[1] <= 4000, 422, 'الصورة مش سليمة.');
            $ext = match ($info['mime']) { 'image/webp' => 'webp', 'image/png' => 'png', default => 'jpg' };
            Storage::disk('public')->putFileAs(dirname($base), $file, basename($base).'-'.self::WIDTHS[$i].'.'.$ext);
        }

        return response()->json(['src' => '/storage/'.$base.'-1000.'.$ext]);
    }

    private function guard(string $page, string $theme): void
    {
        abort_unless(in_array($page, PageContent::PAGES, true) && in_array($theme, PageContent::themes(), true), 404);
    }
}
