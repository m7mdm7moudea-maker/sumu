<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Middleware\SetTheme;
use App\Http\Requests\Admin\Settings\UpdateShippingRequest;
use App\Http\Requests\Admin\Settings\UpdateStoreInfoRequest;
use App\Http\Requests\Admin\Settings\UpdateThemeRequest;
use App\Models\Governorate;
use App\Models\Setting;
use App\Support\StoreSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('admin/settings/index', [
            'settings' => [
                'store_theme' => StoreSettings::theme(),
                'theme_switcher' => StoreSettings::themeSwitcher(),
                'info' => StoreSettings::info(),
            ],
            'themes' => SetTheme::selectable(),
            'governorates' => Governorate::orderBy('sort')->orderBy('id')->get(['id', 'name', 'shipping_fee', 'is_active']),
        ]);
    }

    public function updateTheme(UpdateThemeRequest $request): RedirectResponse
    {
        Setting::putMany($request->validated());

        return back()->with('success', 'تم حفظ إعدادات التصميم.');
    }

    public function updateInfo(UpdateStoreInfoRequest $request): RedirectResponse
    {
        Setting::putMany(array_map(fn ($v) => $v === '' ? null : $v, $request->validated()));

        return back()->with('success', 'تم حفظ بيانات المتجر.');
    }

    public function updateShipping(UpdateShippingRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request) {
            foreach ($request->validated('governorates') as $row) {
                Governorate::whereKey($row['id'])->update([
                    'shipping_fee' => $row['shipping_fee'],
                    'is_active' => $row['is_active'],
                ]);
            }
        });

        return back()->with('success', 'تم حفظ أسعار الشحن.');
    }
}
