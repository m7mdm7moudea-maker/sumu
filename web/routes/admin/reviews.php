<?php

use App\Http\Controllers\Admin\ReviewController;
use Illuminate\Support\Facades\Route;

Route::middleware('can:content.manage')->prefix('reviews')->name('reviews.')->group(function () {
    Route::get('/', [ReviewController::class, 'index'])->name('index');
    Route::get('create', [ReviewController::class, 'create'])->name('create');
    Route::post('/', [ReviewController::class, 'store'])->name('store');
    Route::patch('bulk', [ReviewController::class, 'bulk'])->name('bulk');
    Route::get('{review}/edit', [ReviewController::class, 'edit'])->whereNumber('review')->name('edit');
    Route::put('{review}', [ReviewController::class, 'update'])->whereNumber('review')->name('update');
    Route::patch('{review}/move', [ReviewController::class, 'move'])->whereNumber('review')->name('move');
    Route::delete('{review}', [ReviewController::class, 'destroy'])->whereNumber('review')->name('destroy');
});
