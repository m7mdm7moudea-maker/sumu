<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    /** Invoice numbers continue after the last one in the Excel sheet (165). */
    public const FIRST_INVOICE_NO = 166;

    public const STATUSES = [
        'new' => 'طلب جديد',
        'contacted' => 'تم التواصل',
        'confirmed' => 'تم التأكيد',
        'cancelled' => 'ملغي',
        'shipped' => 'تم الشحن',
        'delivered' => 'تم الاستلام',
        'returned' => 'مرتجع لشركة الشحن',
        'collected' => 'تم التحصيل',
        'return_received' => 'المرتجع وصل المخزن',
    ];

    protected $guarded = [];

    public static function nextInvoiceNo(): int
    {
        return max(self::FIRST_INVOICE_NO, (int) self::max('invoice_no') + 1);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function governorate(): BelongsTo
    {
        return $this->belongsTo(Governorate::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function statusLogs(): HasMany
    {
        return $this->hasMany(OrderStatusLog::class)->latest();
    }
}
