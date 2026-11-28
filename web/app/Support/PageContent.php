<?php

namespace App\Support;

use App\Http\Middleware\SetTheme;
use App\Models\PageLayout;
use Illuminate\Validation\ValidationException;

/**
 * Editable page sections (visual editor). A page is a list of
 *   { id, type: "<theme>.<name>" | "lib.<name>", hidden, props }
 * stored per site + page + theme. Props are free-form JSON the theme/library component understands,
 * so the server only enforces shape and safety: size limits, safe links, and images from our own folders.
 */
class PageContent
{
    public const SITE = 'sumu';

    public const PAGES = ['home'];

    private const MAX_SECTIONS = 40;

    private const MAX_DEPTH = 6;

    private const MAX_ITEMS = 40;

    private const MAX_STRING = 4000;

    public static function themes(): array
    {
        return SetTheme::THEMES;
    }

    public static function layout(string $page, string $theme): ?PageLayout
    {
        return PageLayout::where(['site' => self::SITE, 'page' => $page, 'theme' => $theme])->first();
    }

    public static function layoutOrNew(string $page, string $theme): PageLayout
    {
        return PageLayout::firstOrNew(['site' => self::SITE, 'page' => $page, 'theme' => $theme]);
    }

    /** What visitors see: the published list, or null to use the theme's built-in default. */
    public static function published(string $page, string $theme): ?array
    {
        return self::layout($page, $theme)?->published;
    }

    /**
     * @param  mixed  $sections  untrusted input
     * @return list<array{id:string,type:string,hidden:bool,props:array}>
     */
    public static function sanitize(mixed $sections, string $theme): array
    {
        $fail = fn (string $msg) => throw ValidationException::withMessages(['sections' => $msg]);

        if (! is_array($sections) || ! array_is_list($sections)) {
            $fail('شكل الأقسام غير صحيح.');
        }
        if (count($sections) > self::MAX_SECTIONS) {
            $fail('عدد الأقسام كبير جدًا (الحد '.self::MAX_SECTIONS.').');
        }

        $ids = [];
        $out = [];
        foreach ($sections as $s) {
            if (! is_array($s)) {
                $fail('قسم غير صحيح.');
            }
            $id = (string) ($s['id'] ?? '');
            $type = (string) ($s['type'] ?? '');
            if (! preg_match('/^[a-z0-9-]{1,40}$/', $id) || isset($ids[$id])) {
                $fail('رقم تعريف قسم غير صحيح.');
            }
            if (! preg_match('/^([a-z]+)\.[a-z0-9_]{1,40}$/', $type, $m) || ! in_array($m[1], ['lib', $theme], true)) {
                $fail('نوع قسم غير معروف.');
            }
            $ids[$id] = true;
            $props = $s['props'] ?? [];
            $out[] = [
                'id' => $id,
                'type' => $type,
                'hidden' => (bool) ($s['hidden'] ?? false),
                'props' => is_array($props) ? self::cleanValue($props, 0, '') : [],
            ];
        }

        return $out;
    }

    private static function cleanValue(mixed $v, int $depth, string $key): mixed
    {
        if ($depth > self::MAX_DEPTH) {
            throw ValidationException::withMessages(['sections' => 'محتوى القسم متداخل أكتر من اللازم.']);
        }

        if (is_array($v)) {
            if (count($v) > self::MAX_ITEMS) {
                throw ValidationException::withMessages(['sections' => 'عناصر كتير في قسم واحد (الحد '.self::MAX_ITEMS.').']);
            }
            $clean = [];
            foreach ($v as $k => $item) {
                if (! is_int($k) && ! preg_match('/^[a-zA-Z0-9_]{1,40}$/', (string) $k)) {
                    continue;
                }
                $clean[$k] = self::cleanValue($item, $depth + 1, is_int($k) ? $key : (string) $k);
            }

            return array_is_list($v) ? array_values($clean) : $clean;
        }

        if (is_string($v)) {
            $v = mb_substr(str_replace("\0", '', $v), 0, self::MAX_STRING);
            $k = strtolower($key);
            if ($k === 'href' || str_ends_with($k, 'href')) {
                return self::safeHref($v);
            }
            if ($k === 'image' || $k === 'src' || str_ends_with($k, 'image')) {
                return self::safeImage($v);
            }

            return $v;
        }

        return is_bool($v) || is_int($v) || is_float($v) || $v === null ? $v : null;
    }

    /** Relative links, anchors, http(s), tel:, mailto: — never javascript:/data:. */
    public static function safeHref(string $v): string
    {
        $v = trim($v);
        if ($v === '' || preg_match('#^(/(?!/)|\#|https?://|tel:|mailto:)#i', $v)) {
            return $v;
        }

        return '';
    }

    /** Only our own media: built assets (/media) or editor uploads (/storage/content). */
    public static function safeImage(string $v): string
    {
        $v = trim($v);

        return ($v === '' || preg_match('#^/(media|storage/content)/[A-Za-z0-9._/-]+$#', $v)) && ! str_contains($v, '..') ? $v : '';
    }
}
