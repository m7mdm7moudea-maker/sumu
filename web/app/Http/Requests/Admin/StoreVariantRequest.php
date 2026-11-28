<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreVariantRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'color' => ['required', 'string', 'max:100'],
            'color_en' => ['nullable', 'string', 'max:100'],
            'color_hex' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'price' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'cost' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'stock' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'is_active' => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'required' => 'هذا الحقل مطلوب.',
            'integer' => 'اكتبي رقمًا صحيحًا.',
            'min' => 'القيمة يجب ألا تقل عن :min.',
            'max' => 'القيمة أكبر من المسموح.',
            'string' => 'القيمة غير صحيحة.',
            'regex' => 'كود اللون يجب أن يكون بصيغة #RRGGBB.',
        ];
    }
}
