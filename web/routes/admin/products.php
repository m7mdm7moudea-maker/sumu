<?php

use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('products', [ProductController::class, 'index'])->middleware('can:products.view')->name('products.index');
Route::get('categories', [CategoryController::class, 'index'])->middleware('can:products.view')->name('categories.index');
Route::get('products/create', [ProductController::class, 'create'])->middleware('can:products.manage')->name('products.create');
Route::get('products/{product}/edit', [ProductController::class, 'edit'])->middleware('can:products.view')->name('products.edit');
Route::middleware('can:products.manage')->group(function () {
    Route::post('products', [ProductController::class, 'store'])->name('products.store');
    Route::patch('products/code-mode', [ProductController::class, 'updateCodeMode'])->name('products.code-mode');
    Route::patch('products/bulk-visibility', [ProductController::class, 'bulkVisibility'])->name('products.bulk-visibility');
    Route::put('products/{product}', [ProductController::class, 'update'])->name('products.update');
    Route::post('products/{product}/variants', [ProductController::class, 'storeVariant'])->name('products.variants.store');
    Route::delete('product-variants/{variant}', [ProductController::class, 'destroyVariant'])->name('products.variants.destroy');
    Route::post('products/{product}/images', [ProductController::class, 'storeImages'])->name('products.images.store');
    Route::patch('products/{product}/images/order', [ProductController::class, 'reorderImages'])->name('products.images.order');
    Route::patch('product-images/{image}', [ProductController::class, 'updateImage'])->name('products.images.update');
    Route::patch('product-images/{image}/active', [ProductController::class, 'toggleImage'])->name('products.images.active');
    Route::patch('categories/{category}/active', [CategoryController::class, 'toggle'])->name('categories.active');
    Route::post('product-images/{image}/replace', [ProductController::class, 'replaceImage'])->name('products.images.replace');
    Route::delete('product-images/{image}', [ProductController::class, 'destroyImage'])->name('products.images.destroy');
    Route::patch('product-images/{image}/restore', [ProductController::class, 'restoreImage'])->whereNumber('image')->name('products.images.restore');

    Route::post('categories', [CategoryController::class, 'store'])->name('categories.store');
    // POST + _method=put so the uploaded image survives multipart parsing
    Route::match(['put', 'post'], 'categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');
});
