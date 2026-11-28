<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Middleware\SetTheme;
use App\Http\Requests\Admin\Settings\UpdateShippingRequest;
use App\Http\Requests\Admin\Settings\UpdateStoreIdentityRequest;
use App\Http\Requests\Admin\Settings\UpdateStoreInfoRequest;
use App\Http\Requests\Admin\Settings\UpdateThemeRequest;
use App\Http\Requests\Admin\Settings\UpdateWhatsAppTemplatesRequest;
use App\Http\Requests\Admin\Settings\UploadBrandImageRequest;
use App\Models\Governorate;
use App\Models\Setting;
use App\Support\StoreSettings;
use App\Support\WhatsApp\MessageTemplates;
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
            'identity' => [
                'texts' => StoreSettings::texts(),
                'limits' => StoreSettings::TEXT_LIMITS,
                'en_defaults' => StoreSettings::englishDefaults(),
                'email' => StoreSettings::email(),
                'announcement' => StoreSettings::announcement(),
                'deposit_amount' => StoreSettings::depositAmount(),
                'max_qty' => StoreSettings::maxQty(),
                'brand' => StoreSettings::brand(),
            ],
            'themes' => SetTheme::selectable(),
            'governorates' => Governorate::orderBy('sort')->orderBy('id')->get(['id', 'name', 'shipping_fee', 'is_active']),
            'whatsapp' => [
                'labels' => MessageTemplates::labels(),
                'templates' => MessageTemplates::all(),
                'defaults' => MessageTemplates::defaults(),
                'placeholders' => MessageTemplates::placeholderLabels(),
                'allowed' => collect(array_keys(MessageTemplates::defaults()))->mapWithKeys(fn ($k) => [$k => MessageTemplates::placeholdersFor($k)]),
                'samples' => MessageTemplates::samples(),
            ],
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

    public function updateWhatsApp(UpdateWhatsAppTemplatesRequest $request): RedirectResponse
    {
        MessageTemplates::save($request->validated('templates'));

        return back()->with('success', 'تم حفظ رسائل واتساب.');
    }

    public function updateIdentity(UpdateStoreIdentityRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $texts = [];
        foreach (array_keys(StoreSettings::textDefaults()) as $key) {
            $texts[$key] = ['ar' => $data['texts'][$key]['ar'] ?? null, 'en' => $data['texts'][$key]['en'] ?? null];
        }
        $items = collect($data['announcement']['items'])->filter(fn ($i) => filled($i['ar'] ?? null))
            ->map(fn ($i) => ['ar' => $i['ar'], 'en' => $i['en'] ?? null])->values()->all();

        Setting::putMany([
            'store_texts' => $texts,
            'store_announcement' => ['enabled' => (bool) $data['announcement']['enabled'], 'items' => $items],
            'store_email' => $data['email'] ?? null,
            'deposit_amount' => (int) ($data['deposit_amount'] ?? 0),
            'max_qty' => (int) $data['max_qty'],
        ]);

        return back()->with('success', 'تم حفظ هوية ونصوص المتجر.');
    }

    public function uploadBrand(UploadBrandImageRequest $request, string $slot): RedirectResponse
    {
        StoreSettings::setBrandImage($slot, $request->file('file')->store('brand', 'public'));

        return back()->with('success', 'تم رفع الصورة.');
    }

    public function resetBrand(string $slot): RedirectResponse
    {
        StoreSettings::setBrandImage($slot, null);

        return back()->with('success', 'رجعت الصورة الأصلية.');
    }
}
