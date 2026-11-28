<?php

namespace App\Http\Requests\Admin\Orders;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** One discount (fixed amount or % of each order's subtotal) applied to many selected orders. */
class BulkDiscountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route is guarded with can:orders.edit
    }

    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'min:1', 'max:200'],
            'ids.*' => ['integer', Rule::exists('orders', 'id')],
            'type' => ['required', Rule::in(['amount', 'percent'])],
            'value' => ['required', 'integer', 'min:0', $this->input('type') === 'percent' ? 'max:100' : 'max:10000000'],
            'reason' => ['nullable', 'string', 'max:150'],
        ];
    }

    public function messages(): array
    {
        return [
            'ids.required' => 'اختاري طلب واحد على الأقل.',
            'type.required' => 'اختاري نوع الخصم.',
            'value.required' => 'اكتبي قيمة الخصم.',
            'value.integer' => 'قيمة الخصم لازم تكون رقم صحيح.',
            'value.min' => 'قيمة الخصم لا تقل عن صفر.',
            'value.max' => 'النسبة لازم تكون من 0 لـ 100، والمبلغ كبير جدًا لو أكتر من ده.',
            'reason.max' => 'سبب الخصم طويل (الحد 150 حرف).',
        ];
    }
}
