<?php

namespace Database\Seeders;

use App\Models\Review;
use Illuminate\Database\Seeder;

/**
 * The six message screenshots that used to live inside each design's home section.
 * Add-only and idempotent: it only runs while there are no reviews at all, so anything done from the dashboard
 * (edit, hide, delete, add) is never overwritten or resurrected by a later seed.
 */
class ReviewsSeeder extends Seeder
{
    public function run(): void
    {
        if (Review::query()->exists()) {
            return;
        }

        foreach (range(1, 6) as $n) {
            Review::create([
                'kind' => 'screenshot',
                'image' => "/media/review-{$n}-800.webp",
                'is_published' => true,
                'is_featured' => true,
                'sort' => $n,
            ]);
        }
    }
}
