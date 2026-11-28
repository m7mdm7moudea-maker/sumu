<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PlaceOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'phone' => self::normalizePhone($this->input('phone')),
            'phone_alt' => self::normalizePhone($this->input('phone_alt')),
        ]);
    }

    /** Converts Arabic-Indic digits, strips spaces/+20, keeps the 11-digit Egyptian mobile format. */
    public static function normalizePhone(?string $phone): ?string
    {
        if ($phone === null || trim($phone) === '') {
            return null;
        }
        $phone = strtr($phone, ['٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9']);
        $phone = preg_replace('/\D+/', '', $phone);
        if (str_starts_with($phone, '0020')) {
            $phone = substr($phone, 4);
        } elseif (str_starts_with($phone, '20') && strlen($phone) === 12) {
            $phone = substr($phone, 2);
        }
        if (strlen($phone) === 10 && str_starts_with($phone, '1')) {
            $phone = '0'.$phone;
        }

        return $phone;
    }

    public function rules(): array
    {
        $mobile = ['regex:/^01[0125]\d{8}$/'];

        return [
            'name' => ['required', 'string', 'min:3', 'max:80'],
            'phone' => ['required', ...$mobile],
            'phone_alt' => ['nullable', ...$mobile, 'different:phone'],
            'governorate_id' => ['required', Rule::exists('governorates', 'id')->where('is_active', true)],
            'address' => ['required', 'string', 'min:10', 'max:300'],
            'notes' => ['nullable', 'string', 'max:500'],
            'payment_method' => ['required', Rule::in(['cod', 'deposit'])],
            'deposit_receipt' => ['nullable', 'required_if:payment_method,deposit', 'image', 'max:5120'],
            'items' => ['required', 'array', 'min:1', 'max:20'],
            'items.*.variant_id' => ['required', 'integer', Rule::exists('product_variants', 'id')->where('is_active', true)],
            'items.*.qty' => ['required', 'integer', 'min:1', 'max:'.\App\Support\StoreSettings::maxQty()],
            'website' => ['prohibited'], // honeypot
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => __('من فضلك اكتبي الاسم.'),
            'name.min' => __('الاسم قصير، اكتبي الاسم بالكامل.'),
            'phone.required' => __('رقم الموبايل مطلوب.'),
            'phone.regex' => __('رقم الموبايل غير صحيح. مثال: 01012345678'),
            'phone_alt.regex' => __('رقم الموبايل الإضافي غير صحيح.'),
            'phone_alt.different' => __('الرقم الإضافي لازم يكون مختلف عن الأساسي.'),
            'governorate_id.required' => __('اختاري المحافظة.'),
            'address.required' => __('العنوان مطلوب.'),
            'address.min' => __('اكتبي العنوان بالتفصيل (المنطقة، الشارع، علامة مميزة).'),
            'deposit_receipt.required_if' => __('ارفعي صورة إيصال التحويل.'),
            'deposit_receipt.image' => __('الإيصال لازم يكون صورة.'),
            'deposit_receipt.max' => __('حجم الصورة كبير، الحد الأقصى 5 ميجا.'),
            'items.required' => __('الشنطة فاضية.'),
            'items.*.variant_id.exists' => __('في منتج في الشنطة مبقاش متاح، شيليه وكمّلي.'),
            'items.*.qty.max' => __('أقصى كمية للون الواحد :max قطع.'),
        ];
    }
}
