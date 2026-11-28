<?php

namespace App\Http\Requests\Admin\Settings;

use App\Http\Middleware\SetTheme;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateThemeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route is guarded by can:settings.manage
    }

    public function rules(): array
    {
        return [
            'store_theme' => ['sometimes', 'required', Rule::in(SetTheme::selectable())],
            'theme_switcher' => ['sometimes', 'required', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'store_theme.required' => 'اختاري التصميم.',
            'store_theme.in' => 'التصميم المختار غير متاح.',
            'theme_switcher.boolean' => 'قيمة الزرار غير صحيحة.',
        ];
    }
}
