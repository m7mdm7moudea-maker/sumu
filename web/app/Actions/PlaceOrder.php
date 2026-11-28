<?php

namespace App\Actions;

use App\Models\Customer;
use App\Models\Governorate;
use App\Models\Order;
use App\Models\ProductVariant;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Creates an order from validated checkout data. Prices, costs and shipping are always
 * read from the database, never trusted from the client.
 */
class PlaceOrder
{
    public function handle(array $data, ?UploadedFile $receipt = null, ?string $ip = null): Order
    {
        // Merge duplicate lines of the same variant.
        $lines = collect($data['items'])->groupBy('variant_id')
            ->map(fn ($g, $id) => ['variant_id' => (int) $id, 'qty' => (int) $g->sum('qty')]);

        $variants = ProductVariant::with('product')->whereIn('id', $lines->keys())->get()->keyBy('id');

        foreach ($lines as $line) {
            $v = $variants[$line['variant_id']] ?? null;
            if (! $v || ! $v->isAvailable() || ! $v->product->is_active) {
                throw ValidationException::withMessages(['items' => __('في منتج في الشنطة مبقاش متاح، شيليه وكمّلي.')]);
            }
            if ($v->priceOnRequest()) {
                throw ValidationException::withMessages(['items' => __('المنتج ده سعره عند الطلب — اسألي عنه على واتساب')]);
            }
            if ($v->stock !== null && $line['qty'] > $v->stock) {
                throw ValidationException::withMessages(['items' => __('متبقي :stock بس من :product (:color).', ['stock' => $v->stock, 'product' => \App\Support\Localized::get($v->product, 'name'), 'color' => \App\Support\Localized::get($v, 'color')])]);
            }
        }

        $governorate = Governorate::findOrFail($data['governorate_id']);
        $receiptPath = $receipt?->store('receipts', 'local'); // private disk, admin-only

        return DB::transaction(function () use ($data, $lines, $variants, $governorate, $receiptPath, $ip) {
            $customer = Customer::firstOrNew(['phone' => $data['phone']]);
            $customer->fill([
                'name' => $data['name'],
                'phone_alt' => $data['phone_alt'] ?? $customer->phone_alt,
                'governorate_id' => $governorate->id,
                'address' => $data['address'],
            ])->save();

            $subtotal = $lines->sum(fn ($l) => $variants[$l['variant_id']]->price * $l['qty']);

            $order = Order::create([
                'invoice_no' => Order::nextInvoiceNo(),
                'customer_id' => $customer->id,
                'source' => 'website',
                'status' => 'new',
                'customer_name' => $data['name'],
                'phone' => $data['phone'],
                'phone_alt' => $data['phone_alt'] ?? null,
                'governorate_id' => $governorate->id,
                'address' => $data['address'],
                'notes' => $data['notes'] ?? null,
                'subtotal' => $subtotal,
                'discount' => 0,
                'shipping_fee' => $governorate->shipping_fee,
                'total' => $subtotal + $governorate->shipping_fee,
                'payment_method' => $data['payment_method'],
                'deposit_receipt' => $receiptPath,
                'ip' => $ip,
            ]);

            foreach ($lines as $line) {
                $v = $variants[$line['variant_id']];
                $order->items()->create([
                    'product_variant_id' => $v->id,
                    'sku' => $v->sku,
                    'product_name' => $v->product->name,
                    'color' => $v->color,
                    'qty' => $line['qty'],
                    'unit_price' => $v->price,
                    'unit_cost' => $v->cost,
                ]);
                if ($v->stock !== null) {
                    $v->decrement('stock', $line['qty']);
                }
            }

            $order->statusLogs()->create(['to_status' => 'new', 'note' => 'طلب من الموقع']);

            return $order;
        });
    }
}
