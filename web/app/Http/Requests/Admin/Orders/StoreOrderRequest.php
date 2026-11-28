<?php

namespace App\Http\Requests\Admin\Orders;

use Illuminate\Validation\Rule;

class StoreOrderRequest extends OrderFormRequest
{
    public function rules(): array
    {
        return [...parent::rules(), 'source' => ['required', Rule::in(['messenger', 'phone'])]];
    }
}
