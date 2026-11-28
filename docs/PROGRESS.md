# التقدم — المرحلة 1 (الموقع)

> أي حد بيكمّل: اقرأ `CLAUDE.md` وبعدين ابدأ من **الخطوة الجاية**.

## الخطوة الجاية
0. **تصميمات بديلة للعرض على العميل** (agents شغالين بالتوازي): `editorial` (مستوحى من thebemagugu.com)، `minimal` (هادي فاتح)، `noir` (أسود وذهبي). كل تصميم في `web/resources/js/themes/<name>/` + `web/resources/css/themes/<name>.css` + `web/lang/themes/<name>.en.json`. التبديل: `?theme=royal|editorial|minimal|noir` أو زرار "التصميم" العائم (يتقفل بـ STORE_THEME_SWITCHER=false). بعد ما يخلصوا: مراجعة كل تصميم على 375px بالعربي والإنجليزي + الاختبارات + commit.
1. تأكيد من صاحب البراند: ربط الصور بالمنتجات (الخمار الطبقات = مدور؟ صور الستوديو = مثلث؟) + صور الفستان القطعتين + أسعار الشحن + أرقام الدفع + Pixel ID + الدومين.

## الصور
- الصور الأصلية من فيسبوك في `photos/fb` (خارج git، 86 صورة) + `urls.json`.
- `tools/build-media.js` بيحوّل الصور المختارة لـ WebP (1000/500) في `web/public/media` ويكتب `web/database/data/media.json` (ربط صورة ← منتج/لون). `tools/logo.js` بيطلّع اللوجو الشفاف والأيقونات. التشغيل محتاج `npm i sharp` في فولدر منفصل.
- `MediaSeeder` بيربط الصور بالـ variants.

## تشغيل محلي
- من جذر المشروع: preview باسم `sumu` في `.claude/launch.json` (Laravel على 8000 + Vite).
- أو يدوي داخل `web/`: `php artisan serve` و `npm run dev`.
- الداتا: `php artisan migrate:fresh --seed` (بيقرأ `database/data/catalog.json`). أدمن تجريبي: admin@sumu.test / password (من ADMIN_EMAIL/ADMIN_PASSWORD).
- تحديث المنتجات من الإكسيل: `php artisan import:items "../Customer Data - Ver. 1.9.xlsx"`.

## Checklist
- [x] تحليل الإكسيل والـ PDF وصفحة الفيسبوك، واعتماد الخطة
- [x] إنشاء المشروع + git + RTL + خط عربي (El Messiri + IBM Plex Sans Arabic) + ألوان البراند
- [x] المايجريشن (categories, products, product_variants, product_images, governorates, customers, orders, order_items, order_status_logs, users.role)
- [x] أمر `import:items` + سيدر المحافظات (27) + catalog.json
- [x] الصفحة الرئيسية (هيرو + أقسام + عروض + كل المنتجات + خطوات الطلب)
- [x] صفحة القسم (فلتر لون) + صفحة العروض
- [x] صفحة المنتج + وسوم OG من السيرفر + بار ثابت "أضيفي للشنطة"
- [x] شنطة (localStorage) + صفحة إتمام الطلب + حساب الشحن + العربون/الإيصال
- [x] صفحة الشكر + زرار واتساب برسالة جاهزة
- [x] Facebook Pixel (PageView/ViewContent/AddToCart/InitiateCheckout/Lead) + rate limit (5/10د) + honeypot
- [x] قفل التسجيل العام للأدمن
- [x] أدمن مؤقت `/admin`: الطلبات (فلتر حالة، بحث، اتصال/واتساب، تغيير حالة + سجل، الإيصال) + المنتجات (تعديل، ألوان، مخزون، صور)
- [x] اختبارات Feature (54 اختبار ناجح — `php artisan test`)
- [x] لوجو شفاف (ذهبي/أبيض) + favicon + apple-touch-icon من لوجو البراند
- [x] إعادة تصميم المتجر بالصور الحقيقية (هيرو، أقسام stories، اختيارات، ألوان، الخامة، lookbook، آراء العملاء)
- [ ] صورة OG `web/public/media/og.jpg`
- [x] اللغتين: عربي RTL افتراضي + إنجليزي LTR (`?lang=en` + cookie، `lang/en.json` بمفتاح عربي، أعمدة *_en، hreflang، اختبارات LocaleTest). فحص المفاتيح: `node tools/check-i18n.js`
- [x] لوجو موحّد (الرسمة + SUMU) في الهيدر، واللوجو الرسمي الكامل في الفوتر
- [x] فحص responsive على 375/768/1280 (مفيش overflow) + هيرو مقسوم على الكمبيوتر
- [x] عارض صور بملء الشاشة (سحب + zoom + عدّاد) في صفحة المنتج، وصور الـ lookbook بتفتح المنتج باللون (`?c=<اسم اللون>`)
- [x] بنية التصميمات: `themes/types.ts` (العقد)، `themes/index.ts` (السجل)، `SetTheme` middleware، `ThemeSwitcher`
- [ ] الأدمن لسه عربي بس (مرحلة 2: يترجم مع نظام الصلاحيات)
- [ ] تجربة الرفع على استضافة مشتركة (build + رفع + .env production)

## المرحلة 2 (بعد الموقع) — ملاحظات مسبقة
- نظام صلاحيات تفصيلي (أدوار + permissions) بدل `users.role`: مثلاً "إدخال بيانات"، "متابعة الطلبات"، "رؤية التكلفة والأرباح"، "إدارة المنتجات"، "إدارة المستخدمين". انظر DECISIONS.md.

## قرارات أثناء التنفيذ
- **شنطة بدل فورم منتج واحد**: 13 من 18 أوردر في الإكسيل فيها أكتر من منتج/لون.
- لحد ما توصل صور المنتجات: رسم SVG أنيق بلون كل variant (`components/store/product-visual.tsx`).
- الأسعار بأرقام لاتيني (360 ج.م) لوضوح أكتر.
- أسعار الشحن لغير (القاهرة 70، الجيزة 65، إسكندرية 80، البحيرة 75) **مؤقتة** لحد ما البراند يأكد.

## ملاحظات من الإكسيل
- عمود "قيمة الأوردر" بيجمع التكلفة مش السعر — منحسبهاش كده.
- آخر فاتورة 165 → الموقع بيبدأ من 166.
- المنتجات: خمار مدور KHM-R (19 لون، 360)، خمار مثلث KHM-T (11 لون، 300)، فستان قطعتين DRS-2S (6 ألوان، 750). السعر = التكلفة + الربح.
