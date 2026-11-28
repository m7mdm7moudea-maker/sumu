<?php

use App\Http\Controllers\Admin\SettingsController;
use App\Support\StoreSettings;
use Illuminate\Support\Facades\Route;

Route::middleware('can:settings.manage')->prefix('settings')->name('settings.')->group(function () {
    Route::get('/', [SettingsController::class, 'edit'])->name('edit');
    Route::put('theme', [SettingsController::class, 'updateTheme'])->name('theme');
    Route::put('info', [SettingsController::class, 'updateInfo'])->name('info');
    Route::put('shipping', [SettingsController::class, 'updateShipping'])->name('shipping');
    Route::put('whatsapp', [SettingsController::class, 'updateWhatsApp'])->name('whatsapp');
    Route::put('identity', [SettingsController::class, 'updateIdentity'])->name('identity');
    Route::post('brand/{slot}', [SettingsController::class, 'uploadBrand'])->whereIn('slot', array_keys(StoreSettings::BRAND_SLOTS))->name('brand.upload');
    Route::delete('brand/{slot}', [SettingsController::class, 'resetBrand'])->whereIn('slot', array_keys(StoreSettings::BRAND_SLOTS))->name('brand.reset');
});
