<?php

namespace App\Models;

use App\Support\Localized;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class StorePage extends Model
{
    public const SITE = 'sumu';

    protected $guarded = [];

    protected function casts(): array
    {
        return ['is_published' => 'boolean', 'sort' => 'integer'];
    }

    protected static function booted(): void
    {
        static::addGlobalScope('site', fn ($q) => $q->where($q->getModel()->getTable().'.site', self::SITE));
        static::creating(fn (self $p) => $p->site ??= self::SITE);
        static::saved(fn () => self::flushFooterCache());
        static::deleted(fn () => self::flushFooterCache());
    }

    /** Published pages for the footer: [{slug, title}] ordered by sort, localized, cached. */
    public static function footerLinks(): array
    {
        return Cache::rememberForever(self::footerKey(app()->getLocale()), fn () => static::query()
            ->where('is_published', true)->orderBy('sort')->orderBy('id')->get()
            ->map(fn (self $p) => ['slug' => $p->slug, 'title' => Localized::get($p, 'title')])
            ->all());
    }

    public static function flushFooterCache(): void
    {
        foreach (['ar', 'en'] as $locale) {
            Cache::forget(self::footerKey($locale));
        }
    }

    private static function footerKey(string $locale): string
    {
        return 'store_pages.footer.'.self::SITE.'.'.($locale === 'en' ? 'en' : 'ar');
    }
}
