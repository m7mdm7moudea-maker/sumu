<?php

use App\Http\Controllers\Admin\CustomerAccountController;
use Illuminate\Support\Facades\Route;

// Customer storefront accounts: temporary password (forgot password over WhatsApp) and number confirmation.
Route::middleware('can:customers.accounts')->group(function () {
    Route::post('customers/{customer}/temporary-password', [CustomerAccountController::class, 'temporaryPassword'])->middleware('throttle:30,1')->name('customers.temporary-password');
    Route::patch('customers/{customer}/verification', [CustomerAccountController::class, 'verification'])->name('customers.verification');
});
