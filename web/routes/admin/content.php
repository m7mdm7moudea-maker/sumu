<?php

use App\Http\Controllers\Admin\ContentController;
use Illuminate\Support\Facades\Route;

// Site content: the dashboard hub + endpoints shared with the storefront visual editor
Route::middleware('can:content.manage')->prefix('content')->name('content.')->group(function () {
    Route::get('/', [ContentController::class, 'index'])->name('index');
    Route::post('media', [ContentController::class, 'upload'])->middleware('throttle:60,1')->name('upload');
    Route::put('{page}/{theme}', [ContentController::class, 'saveDraft'])->name('draft');
    Route::post('{page}/{theme}/publish', [ContentController::class, 'publish'])->name('publish');
    Route::post('{page}/{theme}/discard', [ContentController::class, 'discard'])->name('discard');
    Route::post('{page}/{theme}/revert', [ContentController::class, 'revert'])->name('revert');
    Route::post('{page}/{theme}/copy', [ContentController::class, 'copyFrom'])->name('copy');
});
