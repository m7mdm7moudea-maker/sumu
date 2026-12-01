<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * One photo per request (upload or replace): the browser has already resized it to 1600px plus a 600px card thumb,
 * so each request is small and one failed photo never sinks the rest.
 */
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
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'thumb' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:1024'],
            'product_variant_id' => $product
                ? ['nullable', 'integer', Rule::exists('product_variants', 'id')->where('product_id', $product->id)]
                : ['prohibited'],
        ];
    }

    public function messages(): array
    {
        return [
            'image.required' => 'اختاري صورة.',
            'image.image' => 'الملف لازم يكون صورة.',
            'image.mimes' => 'الصيغ المسموحة: jpg وpng وwebp.',
            'image.max' => 'الصورة أكبر من 5 ميجا.',
            'image.uploaded' => 'الصورة ماوصلتش كاملة، جرّبي تاني.',
            'thumb.*' => 'حصلت مشكلة في النسخة الصغيرة من الصورة، جرّبي تاني.',
            'product_variant_id.exists' => 'اللون المختار مش موجود.',
        ];
    }
}
