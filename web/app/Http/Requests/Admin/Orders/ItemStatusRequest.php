<?php

namespace App\Http\Requests\Admin\Orders;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ItemStatusRequest extends FormRequest
{
    /** Per-item states for partial delivery / returns (null = follows the order). */
    public const STATUSES = [
        'delivered' => 'استلمت',
        'returned' => 'مرتجع لشركة الشحن',
        'return_received' => 'المرتجع وصل المخزن',
    ];

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['status' => ['nullable', Rule::in(array_keys(self::STATUSES))]];
    }
}
