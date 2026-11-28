<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

/** Key/value store settings edited from the dashboard. All rows are cached as one array and flushed on write. */
class Setting extends Model
{
    private const CACHE_KEY = 'store.settings';

    protected $guarded = [];

    protected $casts = ['value' => 'json'];

    /** @return array<string, mixed> */
    public static function allSettings(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, function () {
            if (! Schema::hasTable('settings')) {
                return [];
            }

            return static::query()->pluck('value', 'key')->all();
        });
    }

    public static function has(string $key): bool
    {
        return array_key_exists($key, static::allSettings());
    }

    public static function get(string $key, mixed $default = null): mixed
    {
        $all = static::allSettings();

        return array_key_exists($key, $all) ? $all[$key] : $default;
    }

    public static function put(string $key, mixed $value): void
    {
        static::query()->updateOrCreate(['key' => $key], ['value' => $value]);
        Cache::forget(self::CACHE_KEY);
    }

    /** @param array<string, mixed> $values */
    public static function putMany(array $values): void
    {
        foreach ($values as $key => $value) {
            static::query()->updateOrCreate(['key' => $key], ['value' => $value]);
        }
        Cache::forget(self::CACHE_KEY);
    }
}
