<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Model;

/** Picks the English column (e.g. name_en) when the app runs in English and it is filled. */
class Localized
{
    public static function get(?Model $model, string $field): ?string
    {
        if (! $model) {
            return null;
        }
        if (app()->getLocale() === 'en' && filled($model->{$field.'_en'} ?? null)) {
            return $model->{$field.'_en'};
        }

        return $model->{$field};
    }
}
