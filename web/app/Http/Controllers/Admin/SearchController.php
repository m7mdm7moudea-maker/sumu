<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Header search across orders, customers and products — each group only for staff allowed to see it. */
class SearchController extends Controller
{
    private const LIMIT = 5;

    public function __invoke(Request $request): JsonResponse
    {
        $q = mb_substr(trim((string) $request->query('q', '')), 0, 60);
        $user = $request->user();
        $groups = ['orders' => [], 'customers' => [], 'products' => []];

        if (mb_strlen($q) < 2 && ! ctype_digit($q)) {
            return response()->json($groups);
        }

        $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $q).'%';

        if ($user->can('orders.view')) {
            $groups['orders'] = Order::query()
                ->where(fn ($w) => $w->where('invoice_no', 'like', $like)->orWhere('customer_name', 'like', $like)
                    ->orWhere('phone', 'like', $like)->orWhere('phone_alt', 'like', $like))
                ->orderByRaw('invoice_no = ? desc', [ctype_digit($q) ? (int) $q : 0])
                ->latest('id')->limit(self::LIMIT)
                ->get(['id', 'invoice_no', 'customer_name', 'status', 'total'])
                ->map(fn (Order $o) => ['id' => $o->id, 'title' => "#{$o->invoice_no} · {$o->customer_name}", 'status' => $o->status, 'status_label' => Order::STATUSES[$o->status] ?? $o->status, 'total' => $o->total, 'url' => route('admin.orders.show', $o->id, false)]);
        }

        if ($user->can('customers.view')) {
            $groups['customers'] = Customer::query()
                ->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('phone', 'like', $like)->orWhere('phone_alt', 'like', $like))
                ->withCount('orders')->latest('id')->limit(self::LIMIT)->get(['id', 'name', 'phone'])
                ->map(fn (Customer $c) => ['id' => $c->id, 'title' => $c->name, 'subtitle' => $c->phone, 'orders_count' => $c->orders_count, 'url' => route('admin.customers.show', $c->id, false)]);
        }

        if ($user->can('products.view')) {
            $groups['products'] = Product::query()
                ->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('name_en', 'like', $like)->orWhere('code', 'like', $like)
                    ->orWhereHas('variants', fn ($v) => $v->where('sku', 'like', $like)->orWhere('color', 'like', $like)))
                ->orderBy('sort')->limit(self::LIMIT)->get(['id', 'name', 'code', 'price'])
                ->map(fn (Product $p) => ['id' => $p->id, 'title' => $p->name, 'subtitle' => $p->code, 'total' => $p->price, 'url' => route('admin.products.edit', $p->id, false)]);
        }

        return response()->json($groups);
    }
}
