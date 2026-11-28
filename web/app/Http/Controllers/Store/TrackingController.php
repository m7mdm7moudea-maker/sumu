<?php

namespace App\Http\Controllers\Store;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Support\Localized;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Public order-tracking page, reached from the WhatsApp link (permanent signed URL — no login, not guessable).
 * Exposes only what the customer already knows: never cost/profit, IP, internal notes, staff names or the full phone.
 */
class TrackingController extends Controller
{
    public function show(Request $request, Order $order): Response
    {
        $order->load(['items.variant.product', 'governorate']);

        // first time each status was reached (from the log), oldest first
        $reached = [];
        foreach ($order->statusLogs()->reorder('id')->get(['from_status', 'to_status', 'created_at']) as $log) {
            if ($log->from_status !== $log->to_status) {
                $reached[$log->to_status] ??= $log->created_at->toIso8601String();
            }
        }

        return Inertia::render('store/track', [
            'order' => [
                'invoice_no' => $order->invoice_no,
                'name' => $order->customer_name,
                'phone' => self::maskPhone($order->phone),
                'governorate' => Localized::get($order->governorate, 'name'),
                'status' => $order->status,
                'created_at' => $order->created_at->toIso8601String(),
                'reached' => (object) $reached,
                'shipping_company' => $order->shipping_company,
                'payment_method' => $order->payment_method,
                'subtotal' => $order->subtotal,
                'discount' => $order->discount,
                'shipping_fee' => $order->shipping_fee,
                'total' => $order->total,
                'deposit' => $order->deposit,
                'due' => max(0, $order->total - $order->deposit),
                'items' => $order->items->map(fn ($i) => [
                    // order items keep an Arabic snapshot; show the live English name when browsing in English
                    'product_name' => $i->variant ? Localized::get($i->variant->product, 'name') : $i->product_name,
                    'color' => $i->variant ? Localized::get($i->variant, 'color') : $i->color,
                    'qty' => $i->qty,
                    'unit_price' => $i->unit_price,
                ])->values(),
            ],
            'meta' => ['title' => __('متابعة الطلب').' | '.__('سُمو')],
        ])->toResponse($request)->withHeaders(['X-Robots-Tag' => 'noindex, nofollow, noarchive']);
    }

    /** 01012345678 → 010****5678 */
    public static function maskPhone(string $phone): string
    {
        $digits = preg_replace('/\D/', '', $phone);

        return strlen($digits) >= 8 ? substr($digits, 0, 3).str_repeat('*', strlen($digits) - 7).substr($digits, -4) : '****';
    }
}
