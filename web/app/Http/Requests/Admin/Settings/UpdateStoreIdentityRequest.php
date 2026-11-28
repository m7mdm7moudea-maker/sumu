<?php

namespace App\Http\Requests\Admin\Settings;

use App\Support\StoreSettings;
use Illuminate\Foundation\Http\FormRequest;

class UpdateStoreIdentityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route is guarded by can:settings.manage
    }

    public function rules(): array
    {
        $rules = [
            'announcement.enabled' => ['required', 'boolean'],
            'announcement.items' => ['present', 'array', 'max:6'],
            'announcement.items.*.ar' => ['nullable', 'string', 'max:80'],
            'announcement.items.*.en' => ['nullable', 'string', 'max:80'],
            'email' => ['nullable', 'email:rfc', 'max:120'],
            'deposit_amount' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'max_qty' => ['required', 'integer', 'min:1', 'max:50'],
        ];
        foreach (StoreSettings::TEXT_LIMITS as $key => $max) {
            $rules["texts.$key.ar"] = ['nullable', 'string', "max:$max"];
            $rules["texts.$key.en"] = ['nullable', 'string', "max:$max"];
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'announcement.items.max' => 'أقصى عدد للرسائل 6.',
            'announcement.items.*.ar.max' => 'الرسالة طويلة جدًا (أقصى حد 80 حرف).',
            'announcement.items.*.en.max' => 'الرسالة الإنجليزية طويلة جدًا (أقصى حد 80 حرف).',
            'email.email' => 'البريد الإلكتروني غير صحيح.',
            'deposit_amount.integer' => 'مبلغ العربون لازم يكون رقم صحيح.',
            'deposit_amount.min' => 'مبلغ العربون مينفعش يكون بالسالب.',
            'max_qty.required' => 'اكتبي أقصى كمية للقطعة الواحدة.',
            'max_qty.min' => 'أقل قيمة 1.',
            'max_qty.max' => 'أقصى قيمة 50.',
            'max_qty.integer' => 'أقصى كمية لازم تكون رقم صحيح.',
            'texts.*.*.max' => 'النص طويل عن الحد المسموح.',
        ];
    }
}
