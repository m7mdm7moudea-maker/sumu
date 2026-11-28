<?php

namespace App\Http\Controllers\Store;

use App\Actions\PlaceOrder;
use App\Http\Controllers\Controller;
use App\Http\Requests\PlaceOrderRequest;
use App\Models\Governorate;
use App\Models\Order;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('store/checkout', [
            'governorates' => Governorate::where('is_active', true)->orderBy('sort')->get(['id', 'name', 'shipping_fee']),
            'payment' => [
                'instapay' => config('store.instapay'),
                'vodafone_cash' => config('store.vodafone_cash'),
            ],
            'meta' => ['title' => 'إتمام الطلب | سُمو'],
        ]);
    }

    /** Fresh price/availability for the variants held in the client-side bag. */
    public function bag(Request $request): JsonResponse
    {
        $ids = collect(explode(',', (string) $request->query('ids')))
            ->map(fn ($id) => (int) $id)->filter()->unique()->take(30);

        $variants = ProductVariant::with(['product.images'])->whereIn('id', $ids)->get()->map(fn (ProductVariant $v) => [
            ...CatalogPresenter::variant($v),
            'available' => $v->isAvailable() && $v->product->is_active,
            'product_name' => $v->product->name,
            'product_slug' => $v->product->slug,
            'image' => $v->product->images->firstWhere('product_variant_id', $v->id)?->url
                ?? $v->product->images->first()?->url,
        ]);

        return response()->json($variants);
    }

    public function store(PlaceOrderRequest $request, PlaceOrder $placeOrder): RedirectResponse
    {
        $order = $placeOrder->handle($request->validated(), $request->file('deposit_receipt'), $request->ip());

        return redirect()->to(URL::temporarySignedRoute('order.thanks', now()->addDay(), ['order' => $order->invoice_no]));
    }

    public function thanks(int $order): Response
    {
        $order = Order::with(['items', 'governorate'])->where('invoice_no', $order)->firstOrFail();

        return Inertia::render('store/thanks', [
            'order' => [
                'invoice_no' => $order->invoice_no,
                'name' => $order->customer_name,
                'subtotal' => $order->subtotal,
                'shipping_fee' => $order->shipping_fee,
                'total' => $order->total,
                'payment_method' => $order->payment_method,
                'governorate' => $order->governorate?->name,
                'items' => $order->items->map->only(['product_name', 'color', 'qty', 'unit_price']),
            ],
            'meta' => ['title' => 'تم استلام طلبك | سُمو'],
        ]);
    }
}
