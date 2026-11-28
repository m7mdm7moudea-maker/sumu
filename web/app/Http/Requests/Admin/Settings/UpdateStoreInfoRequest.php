<?php

namespace App\Http\Requests\Admin\Settings;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStoreInfoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route is guarded by can:settings.manage
    }

    /** Egyptian mobiles are stored as 01xxxxxxxxx (WhatsApp as 201xxxxxxxxx, the wa.me format). */
    protected function prepareForValidation(): void
    {
        $data = [];
        foreach (['whatsapp', 'phone', 'vodafone_cash'] as $key) {
            $data[$key] = $this->normalizeMobile($this->input($key));
        }
        foreach (['instapay', 'facebook', 'instagram', 'pixel_id'] as $key) {
            $data[$key] = is_string($this->input($key)) ? trim($this->input($key)) : $this->input($key);
        }
        if (is_string($data['whatsapp']) && preg_match('/^01[0125]\d{8}$/', $data['whatsapp'])) {
            $data['whatsapp'] = '2'.$data['whatsapp'];
        }
        $this->merge($data);
    }

    private function normalizeMobile(mixed $value): mixed
    {
        if (! is_string($value)) {
            return $value;
        }
        // Arabic-Indic digits -> Latin, then drop spaces/dashes/plus and the country prefix
        $v = strtr(trim($value), ['٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9']);
        $v = preg_replace('/[\s\-+()]/', '', $v);
        $v = preg_replace('/^(0020|20)(?=1)/', '0', $v);

        return $v;
    }

    public function rules(): array
    {
        $mobile = ['nullable', 'regex:/^01[0125]\d{8}$/'];

        return [
            'whatsapp' => ['nullable', 'regex:/^201[0125]\d{8}$/'],
            'phone' => $mobile,
            'vodafone_cash' => ['nullable', 'regex:/^010\d{8}$/'],
            'instapay' => ['nullable', 'string', 'max:60', 'regex:/^[A-Za-z0-9._\-@]{3,60}$/'],
            'facebook' => ['nullable', 'url:https', 'max:255', 'regex:~^https://([\w-]+\.)*(facebook|fb)\.com(/|$)~i'],
            'instagram' => ['nullable', 'url:https', 'max:255', 'regex:~^https://([\w-]+\.)*instagram\.com(/|$)~i'],
            'pixel_id' => ['nullable', 'regex:/^\d{8,20}$/'],
        ];
    }

    public function messages(): array
    {
        return [
            'whatsapp.regex' => 'رقم الواتساب لازم يكون رقم موبايل مصري صحيح (مثال: 01012345678).',
            'phone.regex' => 'رقم التليفون لازم يكون رقم موبايل مصري صحيح (مثال: 01012345678).',
            'vodafone_cash.regex' => 'رقم فودافون كاش لازم يبدأ بـ 010 ويكون 11 رقم.',
            'instapay.regex' => 'عنوان إنستاباي غير صحيح (مثال: sumu@instapay).',
            'instapay.max' => 'عنوان إنستاباي طويل جدًا.',
            'facebook.url' => 'رابط فيسبوك غير صحيح، لازم يبدأ بـ https://',
            'facebook.regex' => 'الرابط لازم يكون رابط صفحة فيسبوك.',
            'facebook.max' => 'الرابط طويل جدًا.',
            'instagram.url' => 'رابط إنستجرام غير صحيح، لازم يبدأ بـ https://',
            'instagram.regex' => 'الرابط لازم يكون رابط حساب إنستجرام.',
            'instagram.max' => 'الرابط طويل جدًا.',
            'pixel_id.regex' => 'كود البيكسل لازم يكون أرقام فقط (من 8 إلى 20 رقم).',
        ];
    }
}
