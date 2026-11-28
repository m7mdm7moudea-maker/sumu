<?php

namespace App\Http\Controllers\Store;

use App\Actions\PlaceOrder;
use App\Http\Controllers\Controller;
use App\Http\Requests\PlaceOrderRequest;
use App\Models\Governorate;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Support\Localized;
use App\Support\StoreSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function show(Request $request): Response
    {
        $customer = $request->user('customer');

        return Inertia::render('store/checkout', [
            'saved' => $customer?->only(['name', 'phone', 'phone_alt', 'governorate_id', 'address']),
            'governorates' => Governorate::where('is_active', true)->orderBy('sort')->get()
                ->map(fn (Governorate $g) => ['id' => $g->id, 'name' => Localized::get($g, 'name'), 'shipping_fee' => $g->shipping_fee]),
            'payment' => [
                'instapay' => StoreSettings::get('instapay'),
                'vodafone_cash' => StoreSettings::get('vodafone_cash'),
            ],
            'meta' => ['title' => __('إتمام الطلب').' | '.__('سُمو')],
        ]);
    }

    /** Fresh price/availability for the variants held in the client-side bag. */
    public function bag(Request $request): JsonResponse
    {
        $ids = collect(explode(',', (string) $request->query('ids')))
            ->map(fn ($id) => (int) $id)->filter()->unique()->take(30);

        $variants = ProductVariant::with(['product.images'])->whereIn('id', $ids)->get()->map(fn (ProductVariant $v) => [
            ...CatalogPresenter::variant($v),
            'available' => $v->isAvailable() && $v->product->is_active && ! $v->priceOnRequest(),
            'product_name' => Localized::get($v->product, 'name'),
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

    public function thanks(Request $request, int $order): Response
    {
        $order = Order::with(['items.variant.product', 'governorate', 'customer'])->where('invoice_no', $order)->firstOrFail();

        return Inertia::render('store/thanks', [
            'order' => [
                'invoice_no' => $order->invoice_no,
                'name' => $order->customer_name,
                'subtotal' => $order->subtotal,
                'shipping_fee' => $order->shipping_fee,
                'total' => $order->total,
                'payment_method' => $order->payment_method,
                'governorate' => Localized::get($order->governorate, 'name'),
                // order items keep an Arabic snapshot; show the live English name when browsing in English
                'items' => $order->items->map(fn ($i) => [
                    'product_name' => $i->variant ? Localized::get($i->variant->product, 'name') : $i->product_name,
                    'color' => $i->variant ? Localized::get($i->variant, 'color') : $i->color,
                    'qty' => $i->qty,
                    'unit_price' => $i->unit_price,
                ]),
            ],
            // offer an account right after ordering (none when already signed in)
            'account' => $request->user('customer') ? null : [
                'exists' => (bool) $order->customer?->hasAccount(),
                'phone' => $order->phone,
            ],
            'meta' => ['title' => __('تم استلام طلبك').' | '.__('سُمو'), 'robots' => 'noindex'],
        ]);
    }
}
