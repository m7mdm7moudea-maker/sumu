<?php

namespace App\Http\Requests\Admin\Settings;

use Illuminate\Foundation\Http\FormRequest;

class UploadBrandImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route is guarded by can:settings.manage
    }

    /** Real raster images only (SVG can carry scripts), up to 1MB. The favicon must be a square PNG. */
    public function rules(): array
    {
        $file = ['required', 'file', 'image', 'max:1024'];
        $file[] = $this->route('slot') === 'favicon' ? 'mimes:png' : 'mimes:png,webp,jpg,jpeg';
        if ($this->route('slot') === 'favicon') {
            $file[] = 'dimensions:ratio=1';
        }

        return ['file' => $file];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'اختاري صورة الأول.',
            'file.image' => 'الملف لازم يكون صورة حقيقية.',
            'file.mimes' => 'الصيغ المسموحة: PNG أو WebP أو JPG (من غير SVG)، والأيقونة PNG بس.',
            'file.max' => 'حجم الصورة لازم يكون أقل من 1 ميجا.',
            'file.dimensions' => 'أيقونة المتصفح لازم تكون مربعة (عرضها = طولها).',
            'file.uploaded' => 'الرفع فشل، جرّبي صورة أصغر.',
        ];
    }
}
