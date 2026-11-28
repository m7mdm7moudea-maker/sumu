<?php

namespace App\Http\Controllers\Store;

use App\Http\Controllers\Controller;
use App\Http\Requests\Account\CustomerLoginRequest;
use App\Http\Requests\Account\CustomerPasswordRequest;
use App\Http\Requests\Account\CustomerRegisterRequest;
use App\Models\Customer;
use App\Models\Order;
use App\Support\Localized;
use App\Support\WhatsApp\MessageTemplates;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Storefront customer accounts: phone + password (guard "customer").
 * Forgotten password / number confirmation happen over WhatsApp from the customer's own number:
 * the team then sets a temporary password or marks the number as confirmed from the dashboard.
 */
class AccountController extends Controller
{
    /** What the customer sees for each order status (kept short and friendly). */
    public const CUSTOMER_STATUS = [
        'new' => 'استلمنا طلبك',
        'contacted' => 'بنأكد معاكي',
        'confirmed' => 'اتأكد',
        'shipped' => 'في الطريق',
        'delivered' => 'اتسلّم',
        'collected' => 'اتسلّم',
        'cancelled' => 'اتلغى',
        'returned' => 'مرتجع',
        'return_received' => 'مرتجع',
    ];

    public function login(): Response
    {
        return $this->authPage('login');
    }

    public function register(): Response
    {
        return $this->authPage('register');
    }

    public function forgot(): Response
    {
        return $this->authPage('forgot');
    }

    public function authenticate(CustomerLoginRequest $request): RedirectResponse
    {
        $customer = $request->authenticate();
        $request->session()->regenerate();
        $customer->forceFill(['last_login_at' => now()])->save();

        return $customer->password_is_temporary
            ? redirect()->route('account.home')->with('success', __('دخلتي بكلمة سر مؤقتة — اختاري كلمة سر جديدة.'))
            : redirect()->intended(route('account.home'));
    }

    public function store(CustomerRegisterRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $customer = DB::transaction(function () use ($data) {
            $customer = Customer::lockForUpdate()->firstOrNew(['phone' => $data['phone']]);
            if ($customer->hasAccount()) {
                throw ValidationException::withMessages([
                    'phone' => __('الرقم ده عليه حساب بالفعل. سجّلي دخول، ولو نسيتي كلمة السر كلّمينا من نفس الرقم.'),
                ]);
            }
            // an existing guest keeps her saved address; the account simply starts on the same row (old orders link by phone)
            $customer->fill(['name' => $customer->exists ? $customer->name : $data['name']]);
            $customer->forceFill([
                'password' => $data['password'],
                'password_is_temporary' => false,
                'registered_at' => now(),
                'last_login_at' => now(),
            ])->save();
            $customer->ensureVerifyCode();

            return $customer;
        });

        Auth::guard('customer')->login($customer, true);
        $request->session()->regenerate();

        return redirect()->route('account.home')->with('success', __('أهلاً بيكي في سُمو! حسابك جاهز.'));
    }

    public function home(Request $request): Response
    {
        /** @var Customer $customer */
        $customer = $request->user('customer');
        $orders = $customer->visibleOrders()->with(['items.variant.product.images', 'statusLogs'])->latest('id')->limit(50)->get();
        $hidden = $customer->isVerified() ? 0 : $customer->orders()->count() - $orders->count();

        return Inertia::render('store/account/index', [
            'customer' => [
                'name' => $customer->name,
                'phone' => $customer->phone,
                'verified' => $customer->isVerified(),
                'verify_code' => $customer->isVerified() ? null : $customer->ensureVerifyCode(),
                'temporary_password' => $customer->password_is_temporary,
            ],
            'hidden_orders' => max(0, $hidden),
            'orders' => $orders->map(fn (Order $o) => [
                'id' => $o->id,
                'invoice_no' => $o->invoice_no,
                'created_at' => $o->created_at->toIso8601String(),
                'status' => $o->status,
                'status_label' => __(self::CUSTOMER_STATUS[$o->status] ?? $o->status),
                'total' => $o->total,
                'track_url' => MessageTemplates::trackingUrl($o),
                // first time each status was reached (edit logs have from = to and are skipped)
                'reached' => (object) $o->statusLogs->sortBy('id')->filter(fn ($l) => $l->from_status !== $l->to_status)
                    ->unique('to_status')->mapWithKeys(fn ($l) => [$l->to_status => $l->created_at->toIso8601String()])->all(),
                'items' => $o->items->map(fn ($i) => [
                    'variant_id' => $i->product_variant_id,
                    'product_name' => $i->variant ? Localized::get($i->variant->product, 'name') : $i->product_name,
                    'color' => $i->variant ? Localized::get($i->variant, 'color') : $i->color,
                    'qty' => $i->qty,
                    'image' => $i->variant ? ($i->variant->product->images->firstWhere('product_variant_id', $i->variant->id) ?? $i->variant->product->images->first())?->url : null,
                    // re-order only what can still be bought
                    'available' => (bool) ($i->variant && $i->variant->isAvailable() && $i->variant->product->is_active),
                ]),
            ]),
            'meta' => ['title' => __('حسابي').' | '.__('سُمو'), 'robots' => 'noindex'],
        ]);
    }

    public function updatePassword(CustomerPasswordRequest $request): RedirectResponse
    {
        $request->user('customer')->forceFill([
            'password' => $request->validated('password'),
            'password_is_temporary' => false,
        ])->save();
        $request->session()->regenerate();

        return back()->with('success', __('تم تغيير كلمة السر.'));
    }

    public function logout(Request $request): RedirectResponse
    {
        // only the customer guard: an admin browsing the store in the same browser stays signed in to the dashboard
        Auth::guard('customer')->logout();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }

    private function authPage(string $mode): Response
    {
        return Inertia::render('store/account/auth', [
            'mode' => $mode,
            'meta' => ['title' => __($mode === 'register' ? 'حساب جديد' : ($mode === 'forgot' ? 'نسيتي كلمة السر؟' : 'تسجيل الدخول')).' | '.__('سُمو'), 'robots' => 'noindex'],
        ]);
    }
}
