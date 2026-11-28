<?php

namespace App\Http\Requests\Account;

use App\Http\Requests\PlaceOrderRequest;
use Illuminate\Foundation\Http\FormRequest;

class CustomerRegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['phone' => PlaceOrderRequest::normalizePhone($this->input('phone'))]);
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:3', 'max:80'],
            'phone' => ['required', 'regex:/^01[0125]\d{8}$/'],
            'password' => ['required', 'string', 'min:6', 'max:100'],
            'website' => ['prohibited'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => __('اكتبي اسمك.'),
            'name.min' => __('الاسم قصير أوي.'),
            'phone.required' => __('اكتبي رقم الموبايل.'),
            'phone.regex' => __('رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01.'),
            'password.required' => __('اختاري كلمة سر.'),
            'password.min' => __('كلمة السر لازم تكون 6 حروف أو أرقام على الأقل.'),
        ];
    }
}
