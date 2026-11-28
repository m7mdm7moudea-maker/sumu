<?php

namespace App\Actions\Admin;

use App\Models\Order;

/** Risk signals shown to staff: customers who often return, and duplicate orders from one phone. */
class CustomerInsights
{
    public const RETURN_STATUSES = ['returned', 'return_received'];

    public const RISKY_RETURNS = 2;

    public const DUPLICATE_DAYS = 3;

    public static function returnsCount(int $customerId): int
    {
        return Order::where('customer_id', $customerId)->whereIn('status', self::RETURN_STATUSES)->count();
    }

    public static function isRisky(int $returns): bool
    {
        return $returns >= self::RISKY_RETURNS;
    }

    /** Other live orders from the same phone within 3 days (before or after) of this order. */
    public static function duplicates(Order $order)
    {
        return Order::query()
            ->where('phone', $order->phone)
            ->where('id', '!=', $order->id)
            ->where('status', '!=', 'cancelled')
            ->whereBetween('created_at', [$order->created_at->copy()->subDays(self::DUPLICATE_DAYS), $order->created_at->copy()->addDays(self::DUPLICATE_DAYS)])
            ->orderByDesc('id')
            ->get(['id', 'invoice_no', 'status', 'created_at']);
    }
}
