<?php

namespace Database\Seeders;

use App\Models\StorePage;
use Illuminate\Database\Seeder;

/**
 * Three starter policy pages, UNPUBLISHED drafts for the owner to review and fill in.
 * Add-only: a page that already exists (by slug) is never touched, so edits made from the dashboard survive re-runs.
 */
class StorePagesSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->pages() as $i => $p) {
            StorePage::firstOrCreate(['slug' => $p['slug']], $p + ['sort' => $i + 1, 'is_published' => false]);
        }
    }

    private function pages(): array
    {
        return [
            [
                'slug' => 'returns',
                'title' => 'سياسة الاستبدال والاسترجاع',
                'title_en' => 'Exchange & Return Policy',
                'body' => <<<'MD'
**مسودة للمراجعة — راجعي الأرقام والشروط قبل النشر.**

## الاستبدال
- ممكن تستبدلي المنتج خلال [عدد الأيام] من تاريخ الاستلام.
- لازم المنتج يكون زي ما استلمتيه: غير مستخدم، وبالتغليف والبطاقة الأصلية.
- الاستبدال بمقاس أو لون تاني حسب المتاح عندنا.

## الاسترجاع
- لو المنتج فيه عيب تصنيع أو وصلك غير المطلوب، كلمينا على واتساب وإحنا هنحل الموضوع.
- بعد استلام المنتج وفحصه، هنرجّعلك المبلغ بالطريقة اللي نتفق عليها خلال [عدد الأيام].

## منتجات مش بتتبدل
- المنتجات اللي اتفصلت أو اتعدلت بطلب خاص.
- [أي منتجات تانية مستثناه لأسباب صحية أو غيرها]

## مصاريف الشحن
- مصاريف شحن الاستبدال أو الاسترجاع: [على مين؟ حسب سبب الاستبدال].

## إزاي تطلبي استبدال؟
كلمينا على واتساب برقم الطلب وسبب الاستبدال، وفريقنا هيرد عليكي ويحدد معاكي الخطوات.
MD,
                'body_en' => <<<'MD'
**Draft for review — check the numbers and conditions before publishing.**

## Exchanges
- You can exchange an item within [number of days] of receiving it.
- The item must be as you received it: unused, with its original packaging and tag.
- Exchanges for another size or colour are subject to availability.

## Returns
- If an item has a manufacturing defect or you received the wrong item, message us on WhatsApp and we will sort it out.
- Once we receive and inspect the item, we refund you by the method we agree on within [number of days].

## Items we cannot exchange
- Custom-made or specially altered items.
- [Any other excluded items, e.g. for hygiene reasons]

## Shipping costs
- Shipping for an exchange or return: [who pays, depending on the reason].

## How to request an exchange
Message us on WhatsApp with your order number and the reason, and our team will reply with the next steps.
MD,
            ],
            [
                'slug' => 'shipping',
                'title' => 'الشحن والتوصيل',
                'title_en' => 'Shipping & Delivery',
                'body' => <<<'MD'
**مسودة للمراجعة — راجعي مدة التوصيل والتفاصيل قبل النشر.**

## بنوصل فين؟
بنوصّل لكل محافظات مصر.

## مصاريف الشحن
مصاريف الشحن بتختلف حسب المحافظة، وبتظهر لك بالظبط في صفحة إتمام الطلب قبل ما تأكدي.

## الدفع
- الدفع عند الاستلام (كاش للمندوب).
- [لو في وسائل دفع تانية أو عربون، اكتبيها هنا]

## مدة التوصيل
- القاهرة والجيزة: [عدد الأيام]
- باقي المحافظات: [عدد الأيام]

## بعد ما تطلبي
- هنكلمك على الموبايل نأكد الطلب والعنوان.
- هتوصلك رسائل بحالة الطلب على واتساب، وتقدري تتابعيه بنفسك من صفحة المتابعة.

## استلام الطلب
- اتأكدي من الطلب مع المندوب وقت الاستلام.
- لو في أي مشكلة كلمينا على طول على واتساب.
MD,
                'body_en' => <<<'MD'
**Draft for review — check delivery times and details before publishing.**

## Where we deliver
We deliver to all governorates in Egypt.

## Shipping fees
The shipping fee depends on your governorate and is shown at checkout before you confirm your order.

## Payment
- Cash on delivery (pay the courier).
- [If other payment methods or a deposit apply, add them here]

## Delivery time
- Cairo and Giza: [number of days]
- Other governorates: [number of days]

## After you order
- We will call you to confirm your order and address.
- You will get WhatsApp updates on your order status and can follow it from the tracking page.

## Receiving your order
- Please check your order with the courier on delivery.
- If anything is wrong, message us on WhatsApp right away.
MD,
            ],
            [
                'slug' => 'privacy',
                'title' => 'سياسة الخصوصية',
                'title_en' => 'Privacy Policy',
                'body' => <<<'MD'
**مسودة للمراجعة — اقريها كويس وعدليها قبل النشر.**

## بياناتك عندنا
- بنستخدم اسمك ورقم موبايلك وعنوانك عشان نوصّل طلبك ونتواصل معاكي بخصوصه.
- لو عملتي حساب، بنحفظ بيانات الحساب عشان تتابعي طلباتك وتكرريها بسهولة.

## بنستخدمها في إيه؟
- تأكيد الطلب وتجهيزه وشحنه.
- إرسال رسائل بحالة الطلب على واتساب.
- الرد على استفساراتك.

## مبنبيعش بياناتك
بياناتك عمرها ما بتتباع ولا بتتشارك مع أي جهة تانية، غير شركة الشحن بالقدر اللازم لتوصيل طلبك بس.

## حماية البيانات
بنحافظ على بياناتك وبنحد من الوصول ليها لفريق العمل المسؤول عن الطلبات.

## حقوقك
تقدري تطلبي تعديل بياناتك أو مسح حسابك في أي وقت بالتواصل معانا على واتساب.

## تواصلي معانا
لأي سؤال عن الخصوصية: [وسيلة التواصل].
MD,
                'body_en' => <<<'MD'
**Draft for review — please read carefully and edit before publishing.**

## Your data
- We use your name, phone number and address to deliver your order and contact you about it.
- If you create an account, we keep your account details so you can track and repeat your orders easily.

## What we use it for
- Confirming, preparing and shipping your order.
- Sending order status messages on WhatsApp.
- Answering your questions.

## We never sell your data
Your data is never sold or shared with anyone else, except the shipping company, and only as much as needed to deliver your order.

## Data protection
We protect your data and limit access to the team members who handle orders.

## Your rights
You can ask us to correct your data or delete your account at any time by messaging us on WhatsApp.

## Contact us
For any privacy question: [contact method].
MD,
            ],
        ];
    }
}
