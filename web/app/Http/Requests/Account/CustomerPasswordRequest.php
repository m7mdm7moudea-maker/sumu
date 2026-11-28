<?php

namespace App\Http\Requests\Account;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Validator;

class CustomerPasswordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'current_password' => ['required', 'string', 'max:100'],
            'password' => ['required', 'string', 'min:6', 'max:100', 'different:current_password'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $v) {
            $customer = $this->user('customer');
            if (! $customer || ! Hash::check((string) $this->input('current_password'), (string) $customer->password)) {
                $v->errors()->add('current_password', __('كلمة السر الحالية مش صح.'));
            }
        }];
    }

    public function messages(): array
    {
        return [
            'current_password.required' => __('اكتبي كلمة السر الحالية.'),
            'password.required' => __('اختاري كلمة سر جديدة.'),
            'password.min' => __('كلمة السر لازم تكون 6 حروف أو أرقام على الأقل.'),
            'password.different' => __('اختاري كلمة سر مختلفة عن الحالية.'),
        ];
    }
}
