<?php

use App\Http\Controllers\Store\AccountController;
use Illuminate\Support\Facades\Route;

// Storefront customer accounts (guard "customer": phone + password). Guest checkout stays available.
Route::prefix('account')->name('account.')->group(function () {
    Route::middleware('guest:customer')->group(function () {
        Route::get('login', [AccountController::class, 'login'])->name('login');
        Route::get('register', [AccountController::class, 'register'])->name('register');
        Route::get('forgot', [AccountController::class, 'forgot'])->name('forgot');
        Route::post('login', [AccountController::class, 'authenticate'])->middleware('throttle:20,1')->name('authenticate');
        Route::post('register', [AccountController::class, 'store'])->middleware('throttle:accounts')->name('store');
    });

    Route::middleware('auth:customer')->group(function () {
        Route::get('/', [AccountController::class, 'home'])->name('home');
        Route::put('password', [AccountController::class, 'updatePassword'])->middleware('throttle:10,1')->name('password');
        Route::post('logout', [AccountController::class, 'logout'])->name('logout');
    });
});
