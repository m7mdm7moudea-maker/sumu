<?php

use App\Http\Controllers\Admin\OrderController;
use Illuminate\Support\Facades\Route;

// Orders — every route is guarded by a permission from App\Support\Permissions.
Route::get('orders', [OrderController::class, 'index'])->middleware('can:orders.view')->name('orders.index');
Route::get('orders/{order}', [OrderController::class, 'show'])->middleware('can:orders.view')->name('orders.show');
Route::patch('orders/{order}/status', [OrderController::class, 'updateStatus'])->middleware('can:orders.status')->name('orders.status');
Route::get('orders/{order}/receipt', [OrderController::class, 'receipt'])->middleware('can:orders.view')->name('orders.receipt');
