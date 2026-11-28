<?php

namespace App\Http\Requests\Account;

use App\Http\Requests\PlaceOrderRequest;
use App\Models\Customer;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

class CustomerLoginRequest extends FormRequest
{
    public const MAX_ATTEMPTS = 5;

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
            'phone' => ['required', 'regex:/^01[0125]\d{8}$/'],
            'password' => ['required', 'string', 'max:100'],
            'website' => ['prohibited'], // honeypot
        ];
    }

    public function messages(): array
    {
        return [
            'phone.required' => __('اكتبي رقم الموبايل.'),
            'phone.regex' => __('رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01.'),
            'password.required' => __('اكتبي كلمة السر.'),
        ];
    }

    /** Logs the customer in or throws; 5 wrong tries per number+IP lock it for a minute. */
    public function authenticate(): Customer
    {
        $key = 'customer-login:'.$this->input('phone').'|'.$this->ip();
        if (RateLimiter::tooManyAttempts($key, self::MAX_ATTEMPTS)) {
            event(new Lockout($this));
            throw ValidationException::withMessages([
                'phone' => __('محاولات كتير. جرّبي تاني بعد :seconds ثانية.', ['seconds' => RateLimiter::availableIn($key)]),
            ]);
        }

        $guard = Auth::guard('customer');
        // a customer without a password is a guest record: it can never log in
        if (! $guard->attempt(['phone' => $this->input('phone'), 'password' => $this->input('password'), fn ($q) => $q->whereNotNull('password')], true)) {
            RateLimiter::hit($key, 60);
            throw ValidationException::withMessages(['phone' => __('الرقم أو كلمة السر مش صح.')]);
        }

        RateLimiter::clear($key);

        /** @var Customer */
        return $guard->user();
    }
}
