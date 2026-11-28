<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Admin\CustomerInsights;
use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    public function index(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));

        $customers = Customer::query()
            ->withCount([
                'orders',
                'orders as returns_count' => fn ($o) => $o->whereIn('status', CustomerInsights::RETURN_STATUSES),
            ])
            ->when($q !== '', function ($query) use ($q) {
                $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $q).'%';
                $query->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('phone', 'like', $like)->orWhere('phone_alt', 'like', $like));
            })
            ->latest('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Customer $c) => [
                'id' => $c->id,
                'name' => $c->name,
                'phone' => $c->phone,
                'orders_count' => $c->orders_count,
                'returns_count' => $c->returns_count,
                'risky' => CustomerInsights::isRisky($c->returns_count),
            ]);

        return Inertia::render('admin/customers/index', ['customers' => $customers, 'filters' => ['q' => $q]]);
    }

    public function show(Request $request, Customer $customer): Response
    {
        $customer->load('governorate:id,name');
        $orders = $customer->orders()->latest('id')->get();

        $returns = $orders->whereIn('status', CustomerInsights::RETURN_STATUSES)->count();
        // money that actually came in: collected orders in full + deposits already paid on orders still in progress
        $closed = ['collected', 'cancelled', ...CustomerInsights::RETURN_STATUSES];
        $spent = $orders->where('status', 'collected')->sum('total')
            + $orders->whereNotIn('status', $closed)->sum('deposit');

        return Inertia::render('admin/customers/show', [
            'customer' => [
                'id' => $customer->id,
                'name' => $customer->name,
                'phone' => $customer->phone,
                'phone_alt' => $customer->phone_alt,
                'governorate' => $customer->governorate?->name,
                'address' => $customer->address,
                'notes' => $customer->notes ?? '',
                'created_at' => $customer->created_at->toIso8601String(),
            ],
            'stats' => [
                'orders_count' => $orders->count(),
                'returns_count' => $returns,
                'spent' => (int) $spent,
                'risky' => CustomerInsights::isRisky($returns),
            ],
            'orders' => $orders->map(fn (Order $o) => [
                'id' => $o->id,
                'invoice_no' => $o->invoice_no,
                'status' => $o->status,
                'total' => $o->total,
                'created_at' => $o->created_at->toIso8601String(),
            ]),
            'statuses' => Order::STATUSES,
        ]);
    }

    public function updateNotes(Request $request, Customer $customer)
    {
        $data = $request->validate(['notes' => ['nullable', 'string', 'max:2000']], ['notes.max' => 'الملاحظات طويلة جدًا.']);
        $customer->update(['notes' => ($data['notes'] ?? null) ?: null]);

        return back()->with('success', 'تم حفظ الملاحظات.');
    }
}
