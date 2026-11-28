<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProductImagesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $product = $this->route('product');

        return [
            'images' => ['required', 'array', 'max:10'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'product_variant_id' => ['nullable', 'integer', Rule::exists('product_variants', 'id')->where('product_id', $product->id)],
        ];
    }

    public function messages(): array
    {
        return [
            'images.required' => 'اختاري صورة واحدة على الأقل.',
            'images.max' => 'الحد الأقصى 10 صور في المرة.',
            'images.*.image' => 'الملف يجب أن يكون صورة.',
            'images.*.mimes' => 'الصيغ المسموحة: jpg وpng وwebp.',
            'images.*.max' => 'حجم الصورة يجب ألا يتجاوز 5 ميجا.',
            'images.*.uploaded' => 'فشل رفع الصورة، تأكدي أنها أقل من 5 ميجا.',
            'product_variant_id.exists' => 'اللون المختار غير صحيح.',
        ];
    }
}
