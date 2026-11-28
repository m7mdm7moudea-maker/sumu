<?php

use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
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

// Admin (temporary until the phase-2 dashboard)
Route::middleware(['auth'])->group(function () {
    Route::redirect('dashboard', '/admin/orders')->name('dashboard');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::redirect('/', '/admin/orders');

        Route::get('orders', [OrderController::class, 'index'])->name('orders.index');
        Route::get('orders/{order}', [OrderController::class, 'show'])->name('orders.show');
        Route::patch('orders/{order}/status', [OrderController::class, 'updateStatus'])->name('orders.status');
        Route::get('orders/{order}/receipt', [OrderController::class, 'receipt'])->name('orders.receipt');

        Route::get('products', [AdminProductController::class, 'index'])->name('products.index');
        Route::get('products/{product}/edit', [AdminProductController::class, 'edit'])->name('products.edit');
        Route::put('products/{product}', [AdminProductController::class, 'update'])->name('products.update');
        Route::post('products/{product}/images', [AdminProductController::class, 'storeImages'])->name('products.images.store');
        Route::patch('product-images/{image}', [AdminProductController::class, 'updateImage'])->name('products.images.update');
        Route::delete('product-images/{image}', [AdminProductController::class, 'destroyImage'])->name('products.images.destroy');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
