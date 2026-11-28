<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Support\WhatsApp\MessageTemplates;
use App\Support\WhatsApp\WhatsAppSender;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * The team's side of customer accounts. A customer who forgot her password (or wants an account made for her)
 * messages/calls from her own number; the team sets a temporary password here and sends it to that same number.
 */
class CustomerAccountController extends Controller
{
    /** No 0/O/1/l/I so it can be read over the phone. */
    private const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

    public function temporaryPassword(Request $request, Customer $customer, WhatsAppSender $whatsapp): RedirectResponse
    {
        $password = '';
        for ($i = 0; $i < 8; $i++) {
            $password .= self::ALPHABET[random_int(0, strlen(self::ALPHABET) - 1)];
        }

        DB::transaction(function () use ($customer, $password) {
            $customer->forceFill([
                'password' => $password,
                'password_is_temporary' => true,
                'registered_at' => $customer->registered_at ?? now(),
                'remember_token' => null, // signs out every device that used the old password
            ])->save();
        });

        $message = MessageTemplates::render('account_password', [
            'name' => $customer->name,
            'password' => $password,
            'link' => route('account.login'),
            'store' => url('/'),
        ]);
        $sent = $whatsapp->send($customer->phone, $message);

        return back()
            ->with('success', $sent ? 'اتبعتت كلمة السر المؤقتة على واتساب العميلة.' : 'اتعملت كلمة سر مؤقتة. ابعتيها للعميلة على نفس رقمها من الزرار.')
            ->with('account_message', $sent ? null : [
                'password' => $password,
                'url' => $whatsapp->link($customer->phone, $message),
                'message' => $message,
            ]);
    }

    public function verification(Request $request, Customer $customer): RedirectResponse
    {
        $verified = $request->boolean('verified');
        $customer->forceFill([
            'phone_verified_at' => $verified ? ($customer->phone_verified_at ?? now()) : null,
            'verify_code' => $verified ? null : $customer->verify_code,
        ])->save();

        return back()->with('success', $verified ? 'تم تأكيد رقم العميلة — طلباتها القديمة ظهرت في حسابها.' : 'اتلغى تأكيد الرقم.');
    }
}
