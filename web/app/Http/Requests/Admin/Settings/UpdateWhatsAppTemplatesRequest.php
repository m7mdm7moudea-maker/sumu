<?php

namespace App\Http\Requests\Admin\Settings;

use App\Support\WhatsApp\MessageTemplates;
use Illuminate\Foundation\Http\FormRequest;

class UpdateWhatsAppTemplatesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route is guarded by can:settings.manage
    }

    public function rules(): array
    {
        $rules = ['templates' => ['required', 'array']];
        foreach (array_keys(MessageTemplates::defaults()) as $key) {
            $rules["templates.$key"] = ['nullable', 'string', 'max:1000'];
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'templates.*.max' => 'الرسالة طويلة جدًا (الحد 1000 حرف).',
            'templates.*.string' => 'نص الرسالة غير صحيح.',
        ];
    }
}
