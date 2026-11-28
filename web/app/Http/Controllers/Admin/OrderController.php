<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Admin\CustomerInsights;
use App\Actions\Admin\SaveOrder;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Orders\BulkDiscountRequest;
use App\Http\Requests\Admin\Orders\BulkStatusRequest;
use App\Http\Requests\Admin\Orders\ItemStatusRequest;
use App\Http\Requests\Admin\Orders\StoreOrderRequest;
use App\Http\Requests\Admin\Orders\UpdateOrderRequest;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Http\Requests\PlaceOrderRequest;
use App\Models\Customer;
use App\Models\Governorate;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusLog;
use App\Models\ProductVariant;
use App\Models\User;
use App\Support\StoreSettings;
use App\Support\TableSort;
use App\Support\WhatsApp\MessageTemplates;
use App\Support\WhatsApp\WhatsAppSender;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class OrderController extends Controller
{
    private const SOURCES = ['website' => 'الموقع', 'messenger' => 'ماسنجر', 'phone' => 'تليفون'];

    /** Quick filters mapped to a status (the two questions the brand asked every day in Excel). */
    private const FLAGS = ['unpaid' => 'delivered', 'return_pending' => 'returned'];

    // ───────────────────────── list / export ─────────────────────────

    public function index(Request $request): Response
    {
        $filters = $this->filters($request);
        $canCosts = $request->user()->can('finance.costs');

        $query = $this->query($filters)->with(['governorate:id,name', 'items']);
        $sort = TableSort::apply($query, $request, [
            'created_at' => 'created_at',
            'invoice_no' => 'invoice_no',
            'total' => 'total',
            'customer_name' => 'customer_name',
        ], 'created_at', 'desc');

        $orders = $query
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Order $o) => [
                'id' => $o->id,
                'invoice_no' => $o->invoice_no,
                'customer_name' => $o->customer_name,
                'phone' => $o->phone,
                'governorate' => $o->governorate?->name,
                'total' => $o->total,
                'remaining' => $o->total - $o->deposit,
                'status' => $o->status,
                'source' => $o->source,
                'shipping_company' => $o->shipping_company,
                'items_count' => $o->items->sum('qty'),
                'profit' => $canCosts ? $this->profit($o) : null,
                'created_at' => $o->created_at->toIso8601String(),
            ]);

        // counts respect every filter except the status itself
        $counts = $this->query($filters, withStatus: false)->selectRaw('status, count(*) as c')->groupBy('status')->pluck('c', 'status');

        return Inertia::render('admin/orders/index', [
            'orders' => $orders,
            'filters' => $filters,
            'sort' => $sort,
            'statuses' => Order::STATUSES,
            'sources' => self::SOURCES,
            'counts' => $counts,
            'governorates' => Governorate::orderBy('sort')->orderBy('name')->get(['id', 'name']),
            'companies' => $this->companies(),
            'show_costs' => $canCosts,
            // set by bulkStatus: [{id, invoice_no, name, url}] — one wa.me button per changed order
            'whatsapp_queue' => $request->session()->get('whatsapp_queue', []),
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $filters = $this->filters($request);
        $canCosts = $request->user()->can('finance.costs');

        $headers = ['رقم الفاتورة', 'التاريخ', 'الاسم', 'التليفون', 'تليفون إضافي', 'المحافظة', 'العنوان', 'المصدر', 'الحالة', 'المنتجات',
            'المجموع', 'الخصم', 'الشحن', 'الإجمالي', 'العربون', 'المطلوب عند الاستلام', 'طريقة الدفع', 'شركة الشحن', 'ملاحظات'];
        if ($canCosts) {
            array_push($headers, 'التكلفة', 'الربح');
        }

        return response()->streamDownload(function () use ($filters, $headers, $canCosts) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // UTF-8 BOM so Excel reads Arabic
            fputcsv($out, $headers);
            $this->query($filters)->with(['governorate:id,name', 'items'])->latest('id')->chunk(200, function ($chunk) use ($out, $canCosts) {
                foreach ($chunk as $o) {
                    $row = [
                        $o->invoice_no,
                        $o->created_at->setTimezone('Africa/Cairo')->format('Y-m-d H:i'),
                        $o->customer_name,
                        $o->phone,
                        $o->phone_alt,
                        $o->governorate?->name,
                        $o->address,
                        self::SOURCES[$o->source] ?? $o->source,
                        Order::STATUSES[$o->status] ?? $o->status,
                        $o->items->map(fn ($i) => "{$i->product_name} - {$i->color} [{$i->sku}] ×{$i->qty}")->implode(' + '),
                        $o->subtotal,
                        $o->discount,
                        $o->shipping_fee,
                        $o->total,
                        $o->deposit,
                        $o->total - $o->deposit,
                        $o->payment_method === 'deposit' ? 'عربون' : 'عند الاستلام',
                        $o->shipping_company,
                        $o->notes,
                    ];
                    if ($canCosts) {
                        $row[] = $o->items->sum(fn ($i) => $i->unit_cost * $i->qty);
                        $row[] = $this->profit($o);
                    }
                    fputcsv($out, array_map([$this, 'csvSafe'], $row));
                }
            });
            fclose($out);
        }, 'orders-'.now('Africa/Cairo')->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    // ───────────────────────── create / edit ─────────────────────────

    public function create(): Response
    {
        return Inertia::render('admin/orders/create', $this->formProps());
    }

    public function store(StoreOrderRequest $request, SaveOrder $save)
    {
        $order = $save->create($request->validated(), $request->user()->id);

        return redirect()->route('admin.orders.show', $order)->with('success', "تم إنشاء الطلب #{$order->invoice_no}.");
    }

    public function edit(Order $order): Response
    {
        $order->load('items');

        return Inertia::render('admin/orders/edit', [
            ...$this->formProps($order),
            'order' => [
                'id' => $order->id,
                'invoice_no' => $order->invoice_no,
                'name' => $order->customer_name,
                'phone' => $order->phone,
                'phone_alt' => $order->phone_alt ?? '',
                'governorate_id' => $order->governorate_id,
                'address' => $order->address,
                'notes' => $order->notes ?? '',
                'payment_method' => $order->payment_method,
                'discount' => $order->discount,
                'discount_reason' => $order->discount_reason ?? '',
                'deposit' => $order->deposit,
                'shipping_fee' => $order->shipping_fee,
                'shipping_company' => $order->shipping_company ?? '',
                'items' => $order->items->map(fn ($i) => [
                    'id' => $i->id,
                    'variant_id' => $i->product_variant_id,
                    'qty' => $i->qty,
                    'label' => "{$i->product_name} — {$i->color}",
                    'unit_price' => $i->unit_price, // display only; the server keeps the snapshot
                ]),
            ],
            'companies' => $this->companies(),
        ]);
    }

    public function update(UpdateOrderRequest $request, Order $order, SaveOrder $save)
    {
        $save->update($order, $request->validated(), $request->user()->id);

        return redirect()->route('admin.orders.show', $order)->with('success', 'تم حفظ التعديلات.');
    }

    public function destroy(Order $order, SaveOrder $save)
    {
        $save->delete($order);

        return redirect()->route('admin.orders.index')->with('success', "تم حذف الطلب #{$order->invoice_no}.");
    }

    /** Autofill for the manual-entry form: existing customer by phone. */
    public function lookupCustomer(Request $request): JsonResponse
    {
        $phone = PlaceOrderRequest::normalizePhone((string) $request->query('phone'));
        $customer = $phone ? Customer::where('phone', $phone)->first() : null;
        if (! $customer) {
            return response()->json(['customer' => null]);
        }
        $returns = CustomerInsights::returnsCount($customer->id);

        return response()->json(['customer' => [
            'id' => $customer->id,
            'name' => $customer->name,
            'phone_alt' => $customer->phone_alt,
            'governorate_id' => $customer->governorate_id,
            'address' => $customer->address,
            'notes' => $customer->notes,
            'orders_count' => $customer->orders()->count(),
            'returns_count' => $returns,
            'risky' => CustomerInsights::isRisky($returns),
        ]]);
    }

    // ───────────────────────── show / status ─────────────────────────

    public function show(Request $request, Order $order, WhatsAppSender $whatsapp): Response
    {
        $order->load(['items', 'governorate:id,name']);
        $logs = $order->statusLogs()->reorder('id', 'desc')->get();
        $canCosts = $request->user()->can('finance.costs');

        $userNames = User::whereIn('id', $logs->pluck('user_id')->filter())->pluck('name', 'id');

        // first time each status was reached (logs are newest-first)
        $reached = [];
        foreach ($logs->reverse() as $l) {
            if ($l->from_status !== $l->to_status) {
                $reached[$l->to_status] ??= $l->created_at->toIso8601String();
            }
        }

        $returns = $order->customer_id ? CustomerInsights::returnsCount($order->customer_id) : 0;
        $duplicates = CustomerInsights::duplicates($order);
        $returnedValue = $order->items->whereIn('status', ['returned', 'return_received'])->sum(fn ($i) => $i->unit_price * $i->qty);

        return Inertia::render('admin/orders/show', [
            'order' => [
                'id' => $order->id,
                'invoice_no' => $order->invoice_no,
                'status' => $order->status,
                'source' => $order->source,
                'customer_id' => $order->customer_id,
                'customer_name' => $order->customer_name,
                'phone' => $order->phone,
                'phone_alt' => $order->phone_alt,
                'governorate' => $order->governorate?->name,
                'address' => $order->address,
                'notes' => $order->notes,
                'subtotal' => $order->subtotal,
                'discount' => $order->discount,
                'discount_reason' => $order->discount_reason,
                'shipping_fee' => $order->shipping_fee,
                'total' => $order->total,
                'payment_method' => $order->payment_method,
                'deposit' => $order->deposit,
                'remaining' => $order->total - $order->deposit,
                'returned_value' => $returnedValue,
                'shipping_company' => $order->shipping_company,
                'has_receipt' => (bool) $order->deposit_receipt,
                'created_at' => $order->created_at->toIso8601String(),
                'reached' => (object) $reached,
                'cost' => $canCosts ? $order->items->sum(fn ($i) => $i->unit_cost * $i->qty) : null,
                'profit' => $canCosts ? $this->profit($order) : null,
                'items' => $order->items->map(fn ($i) => [
                    'id' => $i->id,
                    'sku' => $i->sku,
                    'product_name' => $i->product_name,
                    'color' => $i->color,
                    'qty' => $i->qty,
                    'unit_price' => $i->unit_price,
                    'unit_cost' => $canCosts ? $i->unit_cost : null,
                    'status' => $i->status,
                ]),
                'logs' => $logs->map(fn ($l) => [
                    'id' => $l->id,
                    'from_status' => $l->from_status,
                    'to_status' => $l->to_status,
                    'note' => $l->note,
                    'user' => $userNames[$l->user_id] ?? null,
                    'created_at' => $l->created_at->toIso8601String(),
                ]),
            ],
            'warnings' => [
                'duplicates' => $duplicates->map(fn ($d) => ['id' => $d->id, 'invoice_no' => $d->invoice_no, 'status' => $d->status, 'created_at' => $d->created_at->toIso8601String()]),
                'returns_count' => $returns,
                'risky' => CustomerInsights::isRisky($returns),
            ],
            // ready message for the order's CURRENT status (the button is always available, also right after a status change)
            'whatsapp' => [
                ...$this->whatsappFor($order, $whatsapp),
                'tracking_url' => MessageTemplates::trackingUrl($order),
            ],
            'statuses' => Order::STATUSES,
            'item_statuses' => ItemStatusRequest::STATUSES,
            'sources' => self::SOURCES,
        ]);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order, WhatsAppSender $whatsapp)
    {
        $data = $request->validated();
        $changed = $this->changeStatus($order, $data['status'], ($data['note'] ?? null) ?: null, $request->user()->id);

        // with a Business-API driver the message goes out by itself; with the link driver the page shows the button
        $sent = $changed && $whatsapp->sendsAutomatically() && $whatsapp->send($order->phone, MessageTemplates::forOrder($order));

        return back()->with('success', $sent ? 'تم تحديث الطلب وبعتنا رسالة واتساب للعميلة.' : 'تم تحديث الطلب.');
    }

    public function bulkStatus(BulkStatusRequest $request, WhatsAppSender $whatsapp)
    {
        $data = $request->validated();
        $note = ($data['note'] ?? null) ?: null;
        $queue = []; // orders whose message still needs a tap (no automatic sending)
        $sent = 0;

        DB::transaction(function () use ($data, $note, $request, $whatsapp, &$queue, &$sent) {
            Order::whereIn('id', $data['ids'])->orderBy('id')->each(function (Order $o) use ($data, $note, $request, $whatsapp, &$queue, &$sent) {
                if (! $this->changeStatus($o, $data['status'], $note, $request->user()->id)) {
                    return;
                }
                if ($whatsapp->sendsAutomatically() && $whatsapp->send($o->phone, MessageTemplates::forOrder($o))) {
                    $sent++;

                    return;
                }
                $queue[] = ['id' => $o->id, 'invoice_no' => $o->invoice_no, 'name' => $o->customer_name, ...$this->whatsappFor($o, $whatsapp)];
            });
        });

        $message = 'تم تحديث '.count($data['ids']).' طلب إلى «'.Order::STATUSES[$data['status']].'».'.($sent ? " وبعتنا $sent رسالة واتساب." : '');

        return back()->with('success', $message)->with('whatsapp_queue', $queue);
    }

    public function bulkDiscount(BulkDiscountRequest $request, SaveOrder $save)
    {
        $data = $request->validated();
        $result = $save->applyDiscountToMany($data['ids'], $data['type'], (int) $data['value'], $data['reason'] ?? null, $request->user()->id);

        $message = "تم تطبيق الخصم على {$result['applied']} طلب.";
        if ($result['skipped'] > 0) {
            $message .= " اتخطّينا {$result['skipped']} طلب (متحصّل أو ملغي أو مرتجع وصل المخزن).";
        }

        return back()->with('success', $message);
    }

    public function updateItemStatus(ItemStatusRequest $request, Order $order, OrderItem $item)
    {
        abort_unless($item->order_id === $order->id, 404);
        $status = $request->validated()['status'] ?? null;
        $item->update(['status' => $status]);

        $order->statusLogs()->create([
            'user_id' => $request->user()->id,
            'from_status' => $order->status,
            'to_status' => $order->status,
            'note' => "{$item->product_name} ({$item->color}): ".($status ? ItemStatusRequest::STATUSES[$status] : 'بدون حالة خاصة'),
        ]);

        return back()->with('success', 'تم تحديث حالة القطعة.');
    }

    public function receipt(Order $order): StreamedResponse
    {
        $disk = Storage::disk('local');
        abort_unless($order->deposit_receipt && $disk->exists($order->deposit_receipt), 404);

        return $disk->response($order->deposit_receipt);
    }

    // ───────────────────────── invoices ─────────────────────────

    public function invoice(Order $order): Response
    {
        return $this->renderInvoices(new Collection([$order]));
    }

    public function bulkInvoice(Request $request): Response
    {
        $ids = collect(explode(',', (string) $request->query('ids')))->map(fn ($i) => (int) $i)->filter()->unique()->take(200);
        abort_if($ids->isEmpty(), 404);

        return $this->renderInvoices(Order::whereIn('id', $ids)->orderBy('invoice_no')->get());
    }

    private function renderInvoices(Collection $orders): Response
    {
        $orders->load(['items', 'governorate:id,name']);

        return Inertia::render('admin/orders/invoice', [
            'brand' => ['name' => StoreSettings::text('name'), 'phone' => StoreSettings::get('phone')],
            'orders' => $orders->map(fn (Order $o) => [
                'id' => $o->id,
                'invoice_no' => $o->invoice_no,
                'created_at' => $o->created_at->toIso8601String(),
                'customer_name' => $o->customer_name,
                'phone' => $o->phone,
                'phone_alt' => $o->phone_alt,
                'governorate' => $o->governorate?->name,
                'address' => $o->address,
                'notes' => $o->notes,
                'subtotal' => $o->subtotal,
                'discount' => $o->discount,
                'discount_reason' => $o->discount_reason,
                'shipping_fee' => $o->shipping_fee,
                'total' => $o->total,
                'deposit' => $o->deposit,
                'cod_amount' => $o->total - $o->deposit,
                'payment_method' => $o->payment_method,
                'items' => $o->items->map(fn ($i) => ['id' => $i->id, 'product_name' => $i->product_name, 'color' => $i->color, 'sku' => $i->sku, 'qty' => $i->qty, 'unit_price' => $i->unit_price])->values(),
            ])->values(),
        ]);
    }

    // ───────────────────────── helpers ─────────────────────────

    /** @return bool true when the status actually changed */
    private function changeStatus(Order $order, string $status, ?string $note, int $userId): bool
    {
        $changed = $status !== $order->status;
        if ($changed || $note) {
            OrderStatusLog::create([
                'order_id' => $order->id,
                'user_id' => $userId,
                'from_status' => $order->status,
                'to_status' => $status,
                'note' => $note,
            ]);
        }
        if ($changed) {
            $order->update(['status' => $status]);
        }

        return $changed;
    }

    /** @return array{url: string, message: string} the order's ready WhatsApp message (current status) and its wa.me button */
    private function whatsappFor(Order $order, WhatsAppSender $whatsapp): array
    {
        $message = MessageTemplates::forOrder($order);

        return ['url' => $whatsapp->link($order->phone, $message), 'message' => $message];
    }

    private function formProps(?Order $order = null): array
    {
        return [
            'governorates' => Governorate::where('is_active', true)->orWhere('id', $order?->governorate_id)->orderBy('sort')->orderBy('name')->get(['id', 'name', 'shipping_fee']),
            'variants' => ProductVariant::with('product:id,name')->where('is_active', true)
                ->when($order, fn ($q) => $q->orWhereIn('id', $order->items->pluck('product_variant_id')->filter()))
                ->get()
                ->sortBy(fn ($v) => $v->product->name.'|'.$v->color)->values()
                ->map(fn ($v) => ['id' => $v->id, 'label' => "{$v->product->name} — {$v->color}", 'sku' => $v->sku, 'price' => $v->price, 'stock' => $v->stock]),
        ];
    }

    /** @return list<string> */
    private function companies(): array
    {
        return Order::whereNotNull('shipping_company')->where('shipping_company', '!=', '')->distinct()->orderBy('shipping_company')->pluck('shipping_company')->all();
    }

    private function filters(Request $request): array
    {
        $flag = (string) $request->query('flag', '');
        $status = (string) $request->query('status', 'new');
        $status = ($status === 'all' || isset(Order::STATUSES[$status])) ? $status : 'new';
        $source = (string) $request->query('source', '');
        $date = fn (string $key) => preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $request->query($key)) ? (string) $request->query($key) : '';

        return [
            'status' => isset(self::FLAGS[$flag]) ? self::FLAGS[$flag] : $status,
            'flag' => isset(self::FLAGS[$flag]) ? $flag : '',
            'q' => trim((string) $request->query('q', '')),
            'governorate_id' => (int) $request->query('governorate_id') ?: '',
            'company' => trim((string) $request->query('company', '')),
            'source' => isset(self::SOURCES[$source]) ? $source : '',
            'from' => $date('from'),
            'to' => $date('to'),
        ];
    }

    private function query(array $f, bool $withStatus = true): Builder
    {
        return Order::query()
            ->when($withStatus && $f['status'] !== 'all', fn ($q) => $q->where('status', $f['status']))
            ->when($f['governorate_id'], fn ($q, $g) => $q->where('governorate_id', $g))
            ->when($f['company'] !== '', fn ($q) => $q->where('shipping_company', $f['company']))
            ->when($f['source'] !== '', fn ($q) => $q->where('source', $f['source']))
            ->when($f['from'] !== '', fn ($q) => $q->whereDate('created_at', '>=', $f['from']))
            ->when($f['to'] !== '', fn ($q) => $q->whereDate('created_at', '<=', $f['to']))
            ->when($f['q'] !== '', function ($q) use ($f) {
                $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $f['q']).'%';
                $q->where(fn ($w) => $w
                    ->where('phone', 'like', $like)
                    ->orWhere('phone_alt', 'like', $like)
                    ->orWhere('customer_name', 'like', $like)
                    ->orWhere('invoice_no', 'like', $like));
            });
    }

    /** Profit = (price − cost) × qty − discount; shipping is a pass-through. */
    private function profit(Order $o): int
    {
        return (int) $o->items->sum(fn ($i) => ($i->unit_price - $i->unit_cost) * $i->qty) - $o->discount;
    }

    /** Neutralise spreadsheet formulas in exported text. */
    private function csvSafe(mixed $v): mixed
    {
        return is_string($v) && $v !== '' && str_contains('=+-@', $v[0]) ? "'".$v : $v;
    }
}
