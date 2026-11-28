<?php

namespace App\Support\WhatsApp;

use App\Models\Order;
use App\Models\Setting;
use Illuminate\Support\Facades\URL;

/**
 * Ready WhatsApp messages. One template per order status + account messages. The owner edits them from
 * Settings → رسائل واتساب (stored as the `whatsapp_templates` setting); empty = the default below.
 * Placeholders: {name} {invoice} {total} {due} {link} {store} {company} {password} {code}
 */
class MessageTemplates
{
    public const PLACEHOLDERS = ['name', 'invoice', 'total', 'due', 'link', 'store', 'company', 'password', 'code'];

    /** @return array<string, string> key => default text */
    public static function defaults(): array
    {
        return [
            'new' => "أهلاً {name} 🌸\nوصلنا طلبك رقم {invoice} من سُمو، وهنتواصل معاكي لتأكيده قريب.\nتقدري تتابعي طلبك من هنا: {link}",
            'contacted' => "أهلاً {name} 🌸\nبخصوص طلبك رقم {invoice} من سُمو — محتاجين نأكد معاكي التفاصيل. ردّي علينا هنا لما تفضي.",
            'confirmed' => "أهلاً {name} 🌸\nتم تأكيد طلبك رقم {invoice} ✅\nالإجمالي {total} ج.م، وهيتجهّز ويتشحن في أقرب وقت.\nمتابعة الطلب: {link}",
            'shipped' => "أهلاً {name} 🌸\nطلبك رقم {invoice} اتشحن 🚚 {company}\nالمطلوب عند الاستلام: {due} ج.م\nمتابعة الطلب: {link}",
            'delivered' => "أهلاً {name} 🌸\nنتمنى طلبك رقم {invoice} يكون عجبك 🤍\nيسعدنا نشوف صورتك بيه أو نسمع رأيك.",
            'collected' => "أهلاً {name} 🌸\nشكرًا لثقتك في سُمو 🤍 طلبك رقم {invoice} اكتمل.\nمستنيينك في طلبك الجاي: {store}",
            'cancelled' => "أهلاً {name}\nتم إلغاء طلبك رقم {invoice}. لو ده حصل بالغلط أو حابة تطلبي تاني، ردّي علينا هنا وهنساعدك.",
            'returned' => "أهلاً {name}\nطلبك رقم {invoice} رجع لشركة الشحن. لو حابة نعيد إرساله أو نغيّر حاجة، ردّي علينا هنا.",
            'return_received' => "أهلاً {name}\nالمرتجع الخاص بطلبك رقم {invoice} وصلنا. لو محتاجة أي حاجة إحنا موجودين.",
            'account_password' => "أهلاً {name} 🌸\nدي كلمة سر مؤقتة لحسابك في سُمو: {password}\nادخلي بيها من هنا وغيّريها بعد الدخول: {link}",
            'account_verify' => "أهلاً {name} 🌸\nكود تأكيد رقمك في سُمو: {code}\nلو مطلبتيش الكود ده تجاهلي الرسالة.",
        ];
    }

    /** @return array<string, string> labels for the settings screen */
    public static function labels(): array
    {
        return Order::STATUSES + [
            'account_password' => 'كلمة سر مؤقتة للحساب',
            'account_verify' => 'كود تأكيد الرقم',
        ];
    }

    /** @return array<string, string> current text for every key (saved value or default) */
    public static function all(): array
    {
        $saved = (array) Setting::get('whatsapp_templates', []);

        return collect(self::defaults())->map(fn ($text, $key) => filled($saved[$key] ?? null) ? (string) $saved[$key] : $text)->all();
    }

    public static function render(string $key, array $vars): string
    {
        $text = self::all()[$key] ?? '';
        $replace = [];
        foreach (self::PLACEHOLDERS as $p) {
            $replace['{'.$p.'}'] = (string) ($vars[$p] ?? '');
        }
        // tidy lines left empty by a missing value (e.g. no shipping company)
        $text = strtr($text, $replace);

        return trim(preg_replace("/[ \t]+\n/u", "\n", $text));
    }

    /** Message for an order in its current (or given) status. */
    public static function forOrder(Order $order, ?string $status = null): string
    {
        $status ??= $order->status;

        return self::render($status, [
            'name' => $order->customer_name,
            'invoice' => $order->invoice_no,
            'total' => number_format($order->total),
            'due' => number_format(max(0, $order->total - $order->deposit)),
            'company' => $order->shipping_company ? 'مع '.$order->shipping_company : '',
            'link' => self::trackingUrl($order),
            'store' => url('/'),
        ]);
    }

    /** Permanent signed link to the public tracking page (no login needed, cannot be guessed). */
    public static function trackingUrl(Order $order): string
    {
        return URL::signedRoute('order.track', ['order' => $order->id]);
    }
}
