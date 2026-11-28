<?php

use App\Http\Controllers\Store\CheckoutController;
use App\Http\Controllers\Store\StoreController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Storefront
Route::get('/', [StoreController::class, 'home'])->name('home');
Route::get('/offers', [StoreController::class, 'offers'])->name('offers');
Route::get('/c/{category:slug}', [StoreController::class, 'category'])->name('category');
Route::get('/p/{product:slug}', [StoreController::class, 'product'])->name('product');

// Checkout
Route::get('/checkout', [CheckoutController::class, 'show'])->name('checkout');
Route::get('/bag', [CheckoutController::class, 'bag'])->middleware('throttle:60,1')->name('bag');
Route::post('/checkout', [CheckoutController::class, 'store'])->middleware('throttle:orders')->name('checkout.store');
Route::get('/order/{order}/thanks', [CheckoutController::class, 'thanks'])->middleware('signed')->name('order.thanks');

// Admin (temporary until the phase-2 dashboard)
Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
