<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Models\Order;
use App\Models\OrderStatusLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $status = (string) $request->query('status', 'new');
        $status = ($status === 'all' || isset(Order::STATUSES[$status])) ? $status : 'new';
        $search = trim((string) $request->query('q', ''));

        $orders = Order::query()
            ->with('governorate:id,name')
            ->when($status !== 'all', fn ($q) => $q->where('status', $status))
            ->when($search !== '', function ($q) use ($search) {
                $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $search).'%';
                $q->where(fn ($w) => $w
                    ->where('phone', 'like', $like)
                    ->orWhere('phone_alt', 'like', $like)
                    ->orWhere('customer_name', 'like', $like)
                    ->orWhere('invoice_no', 'like', $like));
            })
            ->latest('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Order $o) => [
                'id' => $o->id,
                'invoice_no' => $o->invoice_no,
                'customer_name' => $o->customer_name,
                'phone' => $o->phone,
                'governorate' => $o->governorate?->name,
                'total' => $o->total,
                'status' => $o->status,
                'created_at' => $o->created_at->toIso8601String(),
            ]);

        $counts = Order::query()->selectRaw('status, count(*) as c')->groupBy('status')->pluck('c', 'status');

        return Inertia::render('admin/orders/index', [
            'orders' => $orders,
            'filters' => ['status' => $status, 'q' => $search],
            'statuses' => Order::STATUSES,
            'counts' => $counts,
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load(['items', 'governorate:id,name', 'statusLogs']);

        $userNames = User::whereIn('id', $order->statusLogs->pluck('user_id')->filter())->pluck('name', 'id');

        return Inertia::render('admin/orders/show', [
            'order' => [
                'id' => $order->id,
                'invoice_no' => $order->invoice_no,
                'status' => $order->status,
                'customer_name' => $order->customer_name,
                'phone' => $order->phone,
                'phone_alt' => $order->phone_alt,
                'governorate' => $order->governorate?->name,
                'address' => $order->address,
                'notes' => $order->notes,
                'subtotal' => $order->subtotal,
                'discount' => $order->discount,
                'shipping_fee' => $order->shipping_fee,
                'total' => $order->total,
                'payment_method' => $order->payment_method,
                'deposit' => $order->deposit,
                'has_receipt' => (bool) $order->deposit_receipt,
                'created_at' => $order->created_at->toIso8601String(),
                'items' => $order->items->map(fn ($i) => [
                    'id' => $i->id,
                    'sku' => $i->sku,
                    'product_name' => $i->product_name,
                    'color' => $i->color,
                    'qty' => $i->qty,
                    'unit_price' => $i->unit_price,
                ]),
                'logs' => $order->statusLogs->map(fn ($l) => [
                    'id' => $l->id,
                    'from_status' => $l->from_status,
                    'to_status' => $l->to_status,
                    'note' => $l->note,
                    'user' => $userNames[$l->user_id] ?? null,
                    'created_at' => $l->created_at->toIso8601String(),
                ]),
            ],
            'statuses' => Order::STATUSES,
        ]);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order)
    {
        $data = $request->validated();
        $note = ($data['note'] ?? null) ?: null;
        $changed = $data['status'] !== $order->status;

        if ($changed || $note) {
            OrderStatusLog::create([
                'order_id' => $order->id,
                'user_id' => $request->user()->id,
                'from_status' => $order->status,
                'to_status' => $data['status'],
                'note' => $note,
            ]);
        }
        if ($changed) {
            $order->update(['status' => $data['status']]);
        }

        return back()->with('success', 'تم تحديث الطلب.');
    }

    public function receipt(Order $order): StreamedResponse
    {
        $disk = Storage::disk('local');
        abort_unless($order->deposit_receipt && $disk->exists($order->deposit_receipt), 404);

        return $disk->response($order->deposit_receipt);
    }
}
