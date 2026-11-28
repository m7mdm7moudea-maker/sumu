<?php

use App\Http\Controllers\Admin\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('products', [ProductController::class, 'index'])->middleware('can:products.view')->name('products.index');
Route::get('products/{product}/edit', [ProductController::class, 'edit'])->middleware('can:products.view')->name('products.edit');
Route::middleware('can:products.manage')->group(function () {
    Route::patch('products/bulk-visibility', [ProductController::class, 'bulkVisibility'])->name('products.bulk-visibility');
    Route::put('products/{product}',[ProductController::class, 'update'])->name('products.update');
    Route::post('products/{product}/images', [ProductController::class, 'storeImages'])->name('products.images.store');
    Route::patch('product-images/{image}', [ProductController::class, 'updateImage'])->name('products.images.update');
    Route::delete('product-images/{image}', [ProductController::class, 'destroyImage'])->name('products.images.destroy');
});
