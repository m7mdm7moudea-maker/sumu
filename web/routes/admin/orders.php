<?php

use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\OrderController;
use Illuminate\Support\Facades\Route;

// Orders — every route is guarded by a permission from App\Support\Permissions.
Route::get('orders', [OrderController::class, 'index'])->middleware('can:orders.view')->name('orders.index');
Route::get('orders/export', [OrderController::class, 'export'])->middleware('can:orders.view')->name('orders.export');
Route::get('orders/print', [OrderController::class, 'bulkInvoice'])->middleware('can:orders.view')->name('orders.print');
Route::patch('orders/bulk-status', [OrderController::class, 'bulkStatus'])->middleware('can:orders.status')->name('orders.bulk-status');
Route::patch('orders/bulk-discount', [OrderController::class, 'bulkDiscount'])->middleware('can:orders.edit')->name('orders.bulk-discount');

Route::middleware('can:orders.create')->group(function () {
    Route::get('orders/create', [OrderController::class, 'create'])->name('orders.create');
    Route::post('orders', [OrderController::class, 'store'])->name('orders.store');
    Route::get('orders/customer-lookup', [OrderController::class, 'lookupCustomer'])->name('orders.lookup');
});

Route::middleware('can:orders.view')->group(function () {
    Route::get('orders/{order}', [OrderController::class, 'show'])->whereNumber('order')->name('orders.show');
    Route::get('orders/{order}/invoice', [OrderController::class, 'invoice'])->whereNumber('order')->name('orders.invoice');
    Route::get('orders/{order}/receipt', [OrderController::class, 'receipt'])->whereNumber('order')->name('orders.receipt');
});

Route::middleware('can:orders.edit')->group(function () {
    Route::get('orders/{order}/edit', [OrderController::class, 'edit'])->whereNumber('order')->name('orders.edit');
    Route::put('orders/{order}', [OrderController::class, 'update'])->whereNumber('order')->name('orders.update');
});

Route::middleware('can:orders.status')->group(function () {
    Route::patch('orders/{order}/status', [OrderController::class, 'updateStatus'])->whereNumber('order')->name('orders.status');
    Route::patch('orders/{order}/items/{item}/status', [OrderController::class, 'updateItemStatus'])->whereNumber(['order', 'item'])->name('orders.items.status');
});

Route::delete('orders/{order}', [OrderController::class, 'destroy'])->middleware('can:orders.delete')->whereNumber('order')->name('orders.destroy');

// Customers
Route::get('customers', [CustomerController::class, 'index'])->middleware('can:customers.view')->name('customers.index');
Route::middleware(['can:customers.view', 'can:orders.create'])->group(function () {
    Route::get('customers/create', [CustomerController::class, 'create'])->name('customers.create');
    Route::post('customers', [CustomerController::class, 'store'])->name('customers.store');
});
Route::get('customers/{customer}', [CustomerController::class, 'show'])->middleware('can:customers.view')->whereNumber('customer')->name('customers.show');
Route::put('customers/{customer}', [CustomerController::class, 'update'])->middleware('can:orders.edit')->name('customers.update');
Route::patch('customers/{customer}/notes', [CustomerController::class, 'updateNotes'])->middleware('can:customers.view')->name('customers.notes');
