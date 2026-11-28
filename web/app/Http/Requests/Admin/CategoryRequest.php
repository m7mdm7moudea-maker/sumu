<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $category = $this->route('category');

        return [
            'name' => ['required', 'string', 'max:255'],
            'name_en' => ['nullable', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('categories', 'slug')->ignore($category?->id)],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'remove_image' => ['boolean'],
            'sort' => ['nullable', 'integer', 'min:0', 'max:65000'],
            'is_active' => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'required' => 'هذا الحقل مطلوب.',
            'integer' => 'اكتبي رقمًا صحيحًا.',
            'min' => 'القيمة يجب ألا تقل عن :min.',
            'max' => 'القيمة أكبر من المسموح.',
            'string' => 'القيمة غير صحيحة.',
            'slug.regex' => 'الرابط حروف إنجليزية صغيرة وأرقام وشرطات فقط.',
            'slug.unique' => 'الرابط ده مستخدم في قسم تاني.',
            'image.image' => 'الملف يجب أن يكون صورة.',
            'image.mimes' => 'الصيغ المسموحة: jpg وpng وwebp.',
            'image.max' => 'حجم الصورة يجب ألا يتجاوز 5 ميجا.',
            'image.uploaded' => 'فشل رفع الصورة، تأكدي أنها أقل من 5 ميجا.',
        ];
    }
}
