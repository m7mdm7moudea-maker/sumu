<?php

namespace App\Http\Requests\Admin\Orders;

use Illuminate\Validation\Rule;

class UpdateOrderRequest extends OrderFormRequest
{
    public function rules(): array
    {
        $order = $this->route('order');

        return [
            ...parent::rules(),
            'items.*.id' => ['nullable', 'integer', Rule::exists('order_items', 'id')->where('order_id', $order->id)],
        ];
    }
}
