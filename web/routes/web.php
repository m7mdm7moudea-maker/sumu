<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\SearchController;
use App\Http\Controllers\Store\CheckoutController;
use App\Http\Controllers\Store\StoreController;
use App\Http\Controllers\Store\StorePageController;
use App\Http\Controllers\Store\TrackingController;
use Illuminate\Support\Facades\Route;

// Storefront
Route::get('/', [StoreController::class, 'home'])->name('home');
Route::get('/offers', [StoreController::class, 'offers'])->name('offers');
Route::get('/c/{category:slug}', [StoreController::class, 'category'])->name('category');
Route::get('/p/{product:slug}', [StoreController::class, 'product'])->name('product');
Route::get('/page/{slug}', [StorePageController::class, 'show'])->name('store.page');

// Checkout
Route::get('/checkout', [CheckoutController::class, 'show'])->name('checkout');
Route::get('/bag', [CheckoutController::class, 'bag'])->middleware('throttle:60,1')->name('bag');
Route::post('/checkout', [CheckoutController::class, 'store'])->middleware('throttle:orders')->name('checkout.store');
Route::get('/order/{order}/thanks', [CheckoutController::class, 'thanks'])->middleware('signed')->name('order.thanks');
Route::get('/t/{order}', [TrackingController::class, 'show'])->middleware('signed')->whereNumber('order')->name('order.track');

// Admin dashboard (phase 2). Each area lives in routes/admin/<area>.php and guards itself with `can:` permissions.
Route::middleware(['auth', \App\Http\Middleware\EnsureUserIsActive::class])->group(function () {
    Route::redirect('dashboard', '/admin')->name('dashboard');

    Route::prefix('admin')->name('admin.')->group(function () {
        // dashboard home (widgets by permission; catalogue-only staff are sent to products)
        Route::get('/', DashboardController::class)->name('home');
        Route::get('search', SearchController::class)->middleware('throttle:120,1')->name('search');

        require __DIR__.'/admin/orders.php';
        require __DIR__.'/admin/customers.php';
        require __DIR__.'/admin/products.php';
        require __DIR__.'/admin/users.php';
        require __DIR__.'/admin/settings.php';
        require __DIR__.'/admin/content.php';
        require __DIR__.'/admin/pages.php';
        require __DIR__.'/admin/reviews.php';
    });
});

require __DIR__.'/account.php';
require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
