<?php

namespace App\Http\Requests\Admin\Users;

use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

/** Shared by store/update: update passes the routed user so unique/password rules relax. */
class UserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('users.manage');
    }

    public function rules(): array
    {
        $user = $this->route('user');

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email:rfc', 'max:255', Rule::unique('users', 'email')->ignore($user?->id)],
            'password' => [$user ? 'nullable' : 'required', 'string', Password::min(8)],
            'roles' => ['array'],
            'roles.*' => ['string', Rule::exists('roles', 'name')],
            'permissions' => ['array'],
            'permissions.*' => ['string', Rule::in(Permissions::names())],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'الاسم مطلوب.',
            'name.max' => 'الاسم طويل جدًا.',
            'email.required' => 'البريد الإلكتروني مطلوب.',
            'email.email' => 'اكتبي بريد إلكتروني صحيح.',
            'email.unique' => 'البريد ده مستخدم قبل كده.',
            'password.required' => 'كلمة المرور مطلوبة.',
            'password.min' => 'كلمة المرور لازم تكون ٨ حروف على الأقل.',
            'roles.*.exists' => 'دور غير موجود.',
            'permissions.*.in' => 'صلاحية غير معروفة.',
        ];
    }
}
