<?php

namespace App\Actions\Admin;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Numbers for the dashboard home. Days and months follow Cairo time.
 * "Sales" ignore cancelled and returned orders; profit counts delivered/collected orders only
 * (same formula as the orders screen: (price − cost) × qty − discount, shipping is a pass-through).
 */
class DashboardStats
{
    public const DEAD = ['cancelled', 'returned', 'return_received'];

    public const EARNED = ['delivered', 'collected'];

    public const CHART_DAYS = 30;

    private CarbonImmutable $now;

    public function __construct(?CarbonImmutable $now = null)
    {
        $this->now = ($now ?? CarbonImmutable::now())->setTimezone('Africa/Cairo');
    }

    public function for(User $user): array
    {
        $stats = [];

        if ($user->can('orders.view')) {
            $today = $this->sales($this->now->startOfDay());
            $stats['today'] = $today;
            $stats['queue'] = [
                'new' => Order::where('status', 'new')->count(),
                'contacted' => Order::where('status', 'contacted')->count(),
                'confirmed' => Order::where('status', 'confirmed')->count(),
            ];
            $stats['held'] = [
                'count' => Order::where('status', 'delivered')->count(),
                'amount' => (int) Order::where('status', 'delivered')->sum(DB::raw('total - deposit')),
            ];
            $stats['returns_pending'] = Order::where('status', 'returned')->count();
            $stats['latest'] = Order::with('governorate:id,name')->latest('id')->limit(6)->get()
                ->map(fn (Order $o) => [
                    'id' => $o->id,
                    'invoice_no' => $o->invoice_no,
                    'customer_name' => $o->customer_name,
                    'governorate' => $o->governorate?->name,
                    'total' => $o->total,
                    'status' => $o->status,
                    'created_at' => $o->created_at->toIso8601String(),
                ]);
        }

        if ($user->can('reports.view')) {
            $stats['month'] = $this->sales($this->now->startOfMonth());
            $stats['chart'] = $this->chart();
            $stats['top'] = $this->topProducts();
        }

        if ($user->can('finance.costs')) {
            $stats['profit'] = $this->profitSince($this->now->startOfMonth());
        }

        return $stats;
    }

    /** @return array{count:int, amount:int} */
    private function sales(CarbonImmutable $from): array
    {
        $q = Order::whereNotIn('status', self::DEAD)->where('created_at', '>=', $from->utc());

        return ['count' => (clone $q)->count(), 'amount' => (int) $q->sum('total')];
    }

    private function profitSince(CarbonImmutable $from): int
    {
        $orders = Order::with('items')->whereIn('status', self::EARNED)->where('created_at', '>=', $from->utc())->get();

        return (int) $orders->sum(fn (Order $o) => $o->items->sum(fn ($i) => ($i->unit_price - $i->unit_cost) * $i->qty) - $o->discount);
    }

    /** Daily sales for the last 30 Cairo days (oldest first), grouped in PHP so it works on SQLite and MySQL alike. */
    private function chart(): array
    {
        $start = $this->now->startOfDay()->subDays(self::CHART_DAYS - 1);
        $days = [];
        for ($d = $start; $d <= $this->now; $d = $d->addDay()) {
            $days[$d->format('Y-m-d')] = ['date' => $d->format('Y-m-d'), 'count' => 0, 'amount' => 0];
        }

        Order::whereNotIn('status', self::DEAD)->where('created_at', '>=', $start->utc())
            ->get(['total', 'created_at'])
            ->each(function (Order $o) use (&$days) {
                $key = $o->created_at->setTimezone('Africa/Cairo')->format('Y-m-d');
                if (isset($days[$key])) {
                    $days[$key]['count']++;
                    $days[$key]['amount'] += $o->total;
                }
            });

        return array_values($days);
    }

    private function topProducts(): array
    {
        return OrderItem::query()
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereNotIn('orders.status', self::DEAD)
            ->where('orders.created_at', '>=', $this->now->startOfDay()->subDays(self::CHART_DAYS - 1)->utc())
            ->selectRaw('order_items.product_name as name, order_items.color as color, sum(order_items.qty) as qty, sum(order_items.qty * order_items.unit_price) as amount')
            ->groupBy('order_items.product_name', 'order_items.color')
            ->orderByDesc('qty')
            ->limit(5)
            ->get()
            ->map(fn ($r) => ['name' => $r->name, 'color' => $r->color, 'qty' => (int) $r->qty, 'amount' => (int) $r->amount])
            ->all();
    }
}
