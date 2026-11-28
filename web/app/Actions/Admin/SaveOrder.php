<?php

namespace App\Actions\Admin;

use App\Models\Customer;
use App\Models\Governorate;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Creates / edits / deletes an order from the admin. The client only sends variant ids and quantities:
 * prices and costs always come from the database (new lines) or from the order's own snapshot (existing lines).
 */
class SaveOrder
{
    public function create(array $data, int $userId): Order
    {
        return DB::transaction(function () use ($data, $userId) {
            $governorate = Governorate::findOrFail($data['governorate_id']);
            $customer = $this->syncCustomer($data, $governorate);

            $order = Order::create([
                'invoice_no' => Order::nextInvoiceNo(),
                'customer_id' => $customer->id,
                'source' => $data['source'],
                'status' => 'new',
                'customer_name' => $data['name'],
                'phone' => $data['phone'],
                'phone_alt' => $data['phone_alt'] ?? null,
                'governorate_id' => $governorate->id,
                'address' => $data['address'],
                'notes' => $data['notes'] ?? null,
                'payment_method' => $data['payment_method'],
                'shipping_company' => $data['shipping_company'] ?? null,
                'subtotal' => 0,
                'total' => 0,
            ]);

            $this->syncItems($order, $data['items']);
            $this->applyTotals($order, $data, $governorate);

            $order->statusLogs()->create([
                'user_id' => $userId,
                'to_status' => 'new',
                'note' => 'طلب يدوي ('.($data['source'] === 'phone' ? 'تليفون' : 'ماسنجر').')',
            ]);

            return $order;
        });
    }

    public function update(Order $order, array $data, int $userId): Order
    {
        return DB::transaction(function () use ($order, $data, $userId) {
            $order->load('items');
            $before = $this->snapshot($order);

            $governorate = Governorate::findOrFail($data['governorate_id']);
            $customer = $this->syncCustomer($data, $governorate);

            $order->fill([
                'customer_id' => $customer->id,
                'customer_name' => $data['name'],
                'phone' => $data['phone'],
                'phone_alt' => $data['phone_alt'] ?? null,
                'governorate_id' => $governorate->id,
                'address' => $data['address'],
                'notes' => $data['notes'] ?? null,
                'payment_method' => $data['payment_method'],
                'shipping_company' => $data['shipping_company'] ?? null,
            ]);

            $this->syncItems($order, $data['items']);
            $this->applyTotals($order, $data, $governorate);
            $order->load('items');

            $changes = $this->diff($before, $this->snapshot($order));
            $order->statusLogs()->create([
                'user_id' => $userId,
                'from_status' => $order->status,
                'to_status' => $order->status,
                'note' => Str::limit('تعديل الطلب'.($changes ? ': '.implode('، ', $changes) : ''), 250, '…'),
            ]);

            return $order;
        });
    }

    /** Deletes the order and puts the stock back for variants that track it. */
    public function delete(Order $order): void
    {
        DB::transaction(function () use ($order) {
            foreach ($order->items()->with('variant')->get() as $item) {
                if ($item->variant && $item->variant->stock !== null) {
                    $item->variant->increment('stock', $item->qty);
                }
            }
            $receipt = $order->deposit_receipt;
            $order->delete(); // items + logs cascade
            if ($receipt) {
                Storage::disk('local')->delete($receipt);
            }
        });
    }

    private function syncCustomer(array $data, Governorate $governorate): Customer
    {
        $customer = Customer::firstOrNew(['phone' => $data['phone']]);
        $customer->fill([
            'name' => $data['name'],
            'phone_alt' => $data['phone_alt'] ?? $customer->phone_alt,
            'governorate_id' => $governorate->id,
            'address' => $data['address'],
        ])->save();

        return $customer;
    }

    /**
     * Lines: [id?, variant_id, qty]. A line keeps its price snapshot only when it is an existing
     * item of this order with the same variant; anything else is priced from the current catalog.
     */
    private function syncItems(Order $order, array $lines): void
    {
        $existing = $order->items()->get()->keyBy('id');
        $variants = ProductVariant::with('product')->whereIn('id', collect($lines)->pluck('variant_id'))->get()->keyBy('id');

        $keep = []; // item id => new qty
        $add = [];
        foreach ($lines as $line) {
            $item = isset($line['id']) ? $existing->get((int) $line['id']) : null;
            if ($item && $item->product_variant_id === (int) $line['variant_id'] && ! isset($keep[$item->id])) {
                $keep[$item->id] = (int) $line['qty'];
            } else {
                $add[] = $line;
            }
        }

        // net stock change per variant (positive = take from stock, negative = give back)
        $delta = [];
        foreach ($existing as $item) {
            if ($item->product_variant_id) {
                $delta[$item->product_variant_id] = ($delta[$item->product_variant_id] ?? 0) + (($keep[$item->id] ?? 0) - $item->qty);
            }
        }
        foreach ($add as $line) {
            $delta[$line['variant_id']] = ($delta[$line['variant_id']] ?? 0) + (int) $line['qty'];
        }

        $stocked = ProductVariant::whereIn('id', array_keys($delta))->get()->keyBy('id');
        foreach ($delta as $variantId => $change) {
            $v = $stocked[$variantId] ?? null;
            if ($v && $v->stock !== null && $change > $v->stock) {
                $p = $variants[$variantId] ?? $v->load('product');
                throw ValidationException::withMessages(['items' => "متبقي {$v->stock} بس من {$p->product->name} ({$v->color})."]);
            }
        }

        foreach ($existing as $item) {
            if (! isset($keep[$item->id])) {
                $item->delete();
            } elseif ($keep[$item->id] !== $item->qty) {
                $item->update(['qty' => $keep[$item->id]]);
            }
        }
        foreach ($add as $line) {
            $v = $variants[$line['variant_id']];
            $order->items()->create([
                'product_variant_id' => $v->id,
                'sku' => $v->sku,
                'product_name' => $v->product->name,
                'color' => $v->color,
                'qty' => (int) $line['qty'],
                'unit_price' => $v->price,
                'unit_cost' => $v->cost,
            ]);
        }

        foreach ($delta as $variantId => $change) {
            $v = $stocked[$variantId] ?? null;
            if ($v && $v->stock !== null && $change !== 0) {
                $v->decrement('stock', $change);
            }
        }
    }

    private function applyTotals(Order $order, array $data, Governorate $governorate): void
    {
        $subtotal = (int) $order->items()->get()->sum(fn (OrderItem $i) => $i->unit_price * $i->qty);
        $discount = min((int) ($data['discount'] ?? 0), $subtotal);
        $shipping = isset($data['shipping_fee']) && $data['shipping_fee'] !== '' ? (int) $data['shipping_fee'] : (int) $governorate->shipping_fee;
        $total = $subtotal - $discount + $shipping;

        $order->forceFill([
            'subtotal' => $subtotal,
            'discount' => $discount,
            'shipping_fee' => $shipping,
            'total' => $total,
            'deposit' => min((int) ($data['deposit'] ?? 0), $total),
        ])->save();
    }

    private function snapshot(Order $order): array
    {
        return [
            'بيانات العميل' => $order->customer_name.'|'.$order->phone.'|'.$order->phone_alt,
            'العنوان' => $order->governorate_id.'|'.$order->address,
            'المنتجات' => $order->items->map(fn ($i) => $i->sku.'×'.$i->qty)->sort()->implode(' '),
            'الخصم' => $order->discount,
            'الشحن' => $order->shipping_fee,
            'العربون' => $order->deposit,
            'شركة الشحن' => (string) $order->shipping_company,
            'الملاحظات' => (string) $order->notes,
            'الدفع' => $order->payment_method,
            'الإجمالي' => $order->total,
        ];
    }

    /** @return list<string> */
    private function diff(array $before, array $after): array
    {
        $out = [];
        foreach ($after as $label => $value) {
            if ($before[$label] === $value) {
                continue;
            }
            $out[] = is_int($value) ? "$label {$before[$label]}←$value" : $label;
        }

        return $out;
    }
}
