<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

/** Soft-deleted so the dashboard can offer "تراجع"; purgeTrashed() removes the files later. */
class ProductImage extends Model
{
    use SoftDeletes;

    /** How long a deleted photo can still be brought back before its files are removed. */
    public const UNDO_HOURS = 24;

    protected $guarded = [];

    protected $appends = ['url', 'thumb_url'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function getUrlAttribute(): string
    {
        return self::urlFor($this->path);
    }

    /** Smaller rendition for cards: the uploaded 600px thumb, or bundled media's 500px version. */
    public function getThumbUrlAttribute(): string
    {
        return match (true) {
            (bool) $this->thumb_path => self::urlFor($this->thumb_path),
            str_starts_with($this->path, 'media/') && str_ends_with($this->path, '-1000.webp') => asset(str_replace('-1000.webp', '-500.webp', $this->path)),
            default => $this->url,
        };
    }

    /** Removes this photo's uploaded files (bundled media and remote URLs are left alone). */
    public function deleteFiles(): void
    {
        foreach ([$this->path, $this->thumb_path] as $p) {
            if ($p && ! str_starts_with($p, 'http') && ! str_starts_with($p, 'media/')) {
                Storage::disk('public')->delete($p);
            }
        }
    }

    /** Hard-deletes photos past the undo window, files included. Called on every delete (no scheduler on shared hosting). */
    public static function purgeTrashed(): void
    {
        static::onlyTrashed()->where('deleted_at', '<', now()->subHours(self::UNDO_HOURS))->get()->each(function (self $img) {
            $img->deleteFiles();
            $img->forceDelete();
        });
    }

    private static function urlFor(string $path): string
    {
        return match (true) {
            str_starts_with($path, 'http') => $path,
            str_starts_with($path, 'media/') => asset($path), // bundled brand photos in public/media
            default => Storage::disk('public')->url($path),   // admin uploads
        };
    }
}
