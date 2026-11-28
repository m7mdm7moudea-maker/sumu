<?php

namespace App\Http\Requests\Admin\Settings;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateShippingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route is guarded by can:settings.manage
    }

    public function rules(): array
    {
        return [
            'governorates' => ['required', 'array', 'min:1', 'max:60'],
            'governorates.*.id' => ['required', 'integer', 'distinct', Rule::exists('governorates', 'id')],
            'governorates.*.shipping_fee' => ['required', 'integer', 'min:0', 'max:5000'],
            'governorates.*.is_active' => ['required', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'governorates.required' => 'مفيش محافظات للحفظ.',
            'governorates.*.id.exists' => 'محافظة غير موجودة.',
            'governorates.*.shipping_fee.required' => 'اكتبي سعر الشحن.',
            'governorates.*.shipping_fee.integer' => 'سعر الشحن لازم يكون رقم صحيح.',
            'governorates.*.shipping_fee.min' => 'سعر الشحن لا يقل عن صفر.',
            'governorates.*.shipping_fee.max' => 'سعر الشحن كبير جدًا.',
        ];
    }
}
