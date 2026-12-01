<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $image = $this->route('image');

        return [
            'sort' => ['sometimes', 'required', 'integer', 'min:0', 'max:1000'],
            'product_variant_id' => ['nullable', 'integer', Rule::exists('product_variants', 'id')->where('product_id', $image->product_id)],
        ];
    }

    public function messages(): array
    {
        return [
            'sort.required' => 'اكتبي رقم الترتيب.',
            'sort.integer' => 'الترتيب يجب أن يكون رقمًا.',
            'product_variant_id.exists' => 'اللون المختار غير صحيح.',
        ];
    }
}
