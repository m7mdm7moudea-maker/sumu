<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'name_en' => ['nullable', 'string', 'max:255'],
            'code_prefix' => ['nullable', 'string', 'max:20', 'regex:/^[A-Za-z0-9-]+$/'],
            'description' => ['nullable', 'string', 'max:5000'],
            'material' => ['nullable', 'string', 'max:255'],
            'price' => ['required', 'integer', 'min:0', 'max:1000000'],
            'compare_at_price' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'is_offer' => ['boolean'],
            'is_active' => ['boolean'],
            'variants' => ['required', 'array', 'min:1', 'max:30'],
            'variants.*.color' => ['required', 'string', 'max:100'],
            'variants.*.color_en' => ['nullable', 'string', 'max:100'],
            'variants.*.color_hex' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'variants.*.price' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'variants.*.cost' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'variants.*.stock' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'variants.*.is_active' => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'required' => 'هذا الحقل مطلوب.',
            'variants.required' => 'أضيفي لونًا واحدًا على الأقل.',
            'variants.min' => 'أضيفي لونًا واحدًا على الأقل.',
            'integer' => 'اكتبي رقمًا صحيحًا.',
            'min' => 'القيمة يجب ألا تقل عن :min.',
            'max' => 'القيمة أكبر من المسموح.',
            'string' => 'القيمة غير صحيحة.',
            'exists' => 'القيمة المختارة غير صحيحة.',
            'regex' => 'الصيغة غير صحيحة.',
        ];
    }
}
