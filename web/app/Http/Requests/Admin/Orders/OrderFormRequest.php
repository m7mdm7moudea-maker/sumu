<?php

namespace App\Http\Requests\Admin\Orders;

use App\Http\Requests\PlaceOrderRequest;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Shared rules of the manual-entry and edit forms. Prices/costs are never accepted from the client. */
abstract class OrderFormRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // routes are guarded with `can:` middleware
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'phone' => PlaceOrderRequest::normalizePhone($this->input('phone')),
            'phone_alt' => PlaceOrderRequest::normalizePhone($this->input('phone_alt')),
        ]);
    }

    public function rules(): array
    {
        $mobile = ['regex:/^01[0125]\d{8}$/'];

        return [
            'name' => ['required', 'string', 'min:2', 'max:80'],
            'phone' => ['required', ...$mobile],
            'phone_alt' => ['nullable', ...$mobile, 'different:phone'],
            'governorate_id' => ['required', Rule::exists('governorates', 'id')],
            'address' => ['required', 'string', 'min:5', 'max:300'],
            'notes' => ['nullable', 'string', 'max:500'],
            'payment_method' => ['required', Rule::in(['cod', 'deposit'])],
            'discount_type' => ['nullable', Rule::in(['amount', 'percent'])],
            'discount' => ['nullable', 'integer', 'min:0', $this->input('discount_type') === 'percent' ? 'max:100' : 'max:10000000'],
            'discount_reason' => ['nullable', 'string', 'max:150'],
            'deposit' => ['nullable', 'integer', 'min:0', 'max:10000000'],
            'shipping_fee' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'shipping_company' => ['nullable', 'string', 'max:80'],
            'items' => ['required', 'array', 'min:1', 'max:30'],
            'items.*.variant_id' => ['required', 'integer', Rule::exists('product_variants', 'id')],
            'items.*.qty' => ['required', 'integer', 'min:1', 'max:999'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'اكتبي اسم العميل.',
            'phone.required' => 'رقم الموبايل مطلوب.',
            'phone.regex' => 'رقم الموبايل غير صحيح. مثال: 01012345678',
            'phone_alt.regex' => 'رقم الموبايل الإضافي غير صحيح.',
            'phone_alt.different' => 'الرقم الإضافي لازم يكون مختلف عن الأساسي.',
            'governorate_id.required' => 'اختاري المحافظة.',
            'address.required' => 'العنوان مطلوب.',
            'address.min' => 'العنوان قصير.',
            'items.required' => 'ضيفي منتج واحد على الأقل.',
            'items.min' => 'ضيفي منتج واحد على الأقل.',
            'items.*.variant_id.required' => 'اختاري المنتج واللون.',
            'items.*.variant_id.exists' => 'منتج غير موجود.',
            'items.*.qty.min' => 'الكمية لازم تكون 1 على الأقل.',
            'discount.integer' => 'الخصم لازم يكون رقم.',
            'discount.max' => 'النسبة لازم تكون من 0 لـ 100.',
            'discount_reason.max' => 'سبب الخصم طويل (الحد 150 حرف).',
            'deposit.integer' => 'العربون لازم يكون رقم.',
            'shipping_fee.integer' => 'الشحن لازم يكون رقم.',
        ];
    }
}
