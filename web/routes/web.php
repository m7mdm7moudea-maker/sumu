<?php

use App\Http\Controllers\Store\CheckoutController;
use App\Http\Controllers\Store\StoreController;
use Illuminate\Support\Facades\Route;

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

// Admin dashboard (phase 2). Each area lives in routes/admin/<area>.php and guards itself with `can:` permissions.
Route::middleware(['auth'])->group(function () {
    Route::redirect('dashboard', '/admin')->name('dashboard');

    Route::prefix('admin')->name('admin.')->group(function () {
        // first page the user is allowed to see
        Route::get('/', fn () => redirect()->route(auth()->user()->can('orders.view') ? 'admin.orders.index' : 'admin.products.index'))->name('home');

        require __DIR__.'/admin/orders.php';
        require __DIR__.'/admin/products.php';
        require __DIR__.'/admin/users.php';
        require __DIR__.'/admin/settings.php';
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
