<?php

namespace App\Http\Requests\Admin;

use App\Support\ProductCodes;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $product = $this->route('product');

        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'code' => ['required', 'string', 'max:20', 'regex:'.ProductCodes::CODE_REGEX, Rule::unique('products', 'code')->ignore($product->id)],
            'rename_skus' => ['boolean'],
            'name' => ['required', 'string', 'max:255'],
            'name_en' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'material' => ['nullable', 'string', 'max:255'],
            'price' => ['required', 'integer', 'min:0', 'max:1000000'],
            'compare_at_price' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'is_offer' => ['boolean'],
            'is_active' => ['boolean'],
            'variants' => ['array'],
            'variants.*.id' => ['required', 'integer', Rule::exists('product_variants', 'id')->where('product_id', $product->id)],
            'variants.*.color' => ['required', 'string', 'max:100'],
            'variants.*.color_en' => ['nullable', 'string', 'max:100'],
            'variants.*.color_hex' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'variants.*.price' => ['required', 'integer', 'min:0', 'max:1000000'],
            'variants.*.cost' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'variants.*.stock' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'variants.*.is_active' => ['boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['code' => ProductCodes::normalize($this->input('code'))]);
    }

    public function messages(): array
    {
        return [
            'required' => 'هذا الحقل مطلوب.',
            'integer' => 'اكتبي رقمًا صحيحًا.',
            'min' => 'القيمة يجب ألا تقل عن :min.',
            'max' => 'القيمة أكبر من المسموح.',
            'string' => 'القيمة غير صحيحة.',
            'exists' => 'القيمة المختارة غير صحيحة.',
            'code.regex' => 'الكود حروف إنجليزية كبيرة وأرقام وشرطة (-) فقط.',
            'code.unique' => 'الكود ده مستخدم في منتج تاني.',
            'regex' => 'كود اللون يجب أن يكون بصيغة #RRGGBB.',
        ];
    }
}
