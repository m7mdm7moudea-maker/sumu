<?php

namespace App\Http\Requests\Admin;

use App\Models\Review;
use App\Support\PageContent;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReviewRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route is behind can:content.manage
    }

    public function rules(): array
    {
        $screenshot = $this->input('kind') === 'screenshot';

        return [
            'kind' => ['required', Rule::in(Review::KINDS)],
            // pictures come from the upload endpoint (/storage/content/…) or built assets (/media/…)
            'image' => [$screenshot ? 'required' : 'nullable', 'string', 'max:255', function ($attr, $value, $fail) {
                if (filled($value) && PageContent::safeImage($value) === '') {
                    $fail('الصورة لازم تترفع من الصفحة نفسها.');
                }
            }],
            'name' => ['nullable', 'string', 'max:120', Rule::requiredIf(! $screenshot)],
            'name_en' => ['nullable', 'string', 'max:120'],
            'city' => ['nullable', 'string', 'max:80'],
            'city_en' => ['nullable', 'string', 'max:80'],
            'body' => ['nullable', 'string', 'max:600', Rule::requiredIf(! $screenshot)],
            'body_en' => ['nullable', 'string', 'max:600'],
            'rating' => ['nullable', 'integer', 'between:1,5'],
            'product_id' => ['nullable', 'integer', 'exists:products,id'],
            'is_published' => ['boolean'],
            'is_featured' => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'image.required' => 'ارفعي صورة الرسالة.',
            'name.required' => 'اكتبي اسم العميلة.',
            'body.required' => 'اكتبي نص الرأي.',
            'rating.between' => 'التقييم من 1 إلى 5.',
            'product_id.exists' => 'المنتج ده مش موجود.',
        ];
    }
}
