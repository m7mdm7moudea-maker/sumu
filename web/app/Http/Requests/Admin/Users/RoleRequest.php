<?php

namespace App\Http\Requests\Admin\Users;

use App\Support\Permissions;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RoleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('users.manage');
    }

    public function rules(): array
    {
        $role = $this->route('role');

        return [
            // default roles keep their slug; only custom roles can be named/renamed
            'name' => [$role && isset(Permissions::ROLES[$role->name]) ? 'nullable' : 'required', 'string', 'max:60',
                Rule::notIn(array_keys(Permissions::ROLES)), Rule::unique('roles', 'name')->ignore($role?->id)],
            'permissions' => ['array'],
            'permissions.*' => ['string', Rule::in(Permissions::names())],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'اسم الدور مطلوب.',
            'name.max' => 'الاسم طويل جدًا.',
            'name.unique' => 'فيه دور بنفس الاسم.',
            'name.not_in' => 'الاسم ده محجوز.',
            'permissions.*.in' => 'صلاحية غير معروفة.',
        ];
    }
}
