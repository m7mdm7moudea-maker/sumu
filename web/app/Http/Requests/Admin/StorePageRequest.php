<?php

namespace App\Http\Requests\Admin;

use App\Models\StorePage;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class StorePageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route is behind can:content.manage
    }

    public function rules(): array
    {
        $page = $this->route('page');

        return [
            'title' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:100', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('store_pages', 'slug')->where('site', StorePage::SITE)->ignore($page?->id)],
            'body' => ['nullable', 'string', 'max:60000'],
            'body_en' => ['nullable', 'string', 'max:60000'],
            'is_published' => ['boolean'],
            'sort' => ['nullable', 'integer', 'min:0', 'max:65000'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $slug = trim((string) $this->input('slug'));
        if ($slug === '') {
            $slug = Str::slug((string) $this->input('title_en'));
        }
        $this->merge(['slug' => Str::lower($slug)]);
    }

    public function messages(): array
    {
        return [
            'title.required' => 'اكتبي عنوان الصفحة.',
            'slug.required' => 'اكتبي رابط الصفحة بالإنجليزي (حروف وأرقام وشرطة فقط).',
            'slug.regex' => 'الرابط لازم يكون إنجليزي: حروف صغيرة وأرقام وشرطة (-) فقط.',
            'slug.unique' => 'الرابط ده مستخدم في صفحة تانية.',
        ];
    }
}
