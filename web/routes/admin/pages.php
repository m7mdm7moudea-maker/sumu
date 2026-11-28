<?php

use App\Http\Controllers\Admin\StorePageController;
use Illuminate\Support\Facades\Route;

Route::middleware('can:content.manage')->prefix('pages')->name('pages.')->group(function () {
    Route::get('/', [StorePageController::class, 'index'])->name('index');
    Route::get('create', [StorePageController::class, 'create'])->name('create');
    Route::post('/', [StorePageController::class, 'store'])->name('store');
    Route::get('{page}/edit', [StorePageController::class, 'edit'])->whereNumber('page')->name('edit');
    Route::put('{page}', [StorePageController::class, 'update'])->whereNumber('page')->name('update');
    Route::patch('{page}/publish', [StorePageController::class, 'toggle'])->whereNumber('page')->name('toggle');
    Route::delete('{page}', [StorePageController::class, 'destroy'])->whereNumber('page')->name('destroy');
});
