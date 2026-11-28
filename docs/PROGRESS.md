# التقدم — المرحلة 1 (الموقع)

> أي حد بيكمّل: اقرأ `CLAUDE.md` وبعدين ابدأ من **الخطوة الجاية**.

## الخطوة الجاية
1. مراجعة شغل الـ agents اللي اشتغلوا بالتوازي (أدمن مؤقت في `/admin` + اختبارات في `web/tests/Feature/Store`) — `git log` يوضح لو اتعمل commit.
2. تشغيل `php artisan test` والتأكد إن كله أخضر.
3. مراجعة التصميم على 375px لكل صفحة (الرئيسية، القسم، المنتج، الشنطة، الشكر، الأدمن).
4. استلام من البراند: اللوجو، صور المنتجات الأصلية، أسعار الشحن، أرقام إنستاباي/فودافون كاش، الدومين، Pixel ID → حطهم في `web/.env` (STORE_*, FB_PIXEL_ID) وارفع الصور من الأدمن.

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
- [~] أدمن مؤقت: الطلبات + المنتجات والصور (agent شغال)
- [~] اختبارات Feature (agent شغال)
- [ ] صورة OG افتراضية `web/public/images/og-default.jpg` + favicon بلوجو البراند
- [ ] تجربة الرفع على استضافة مشتركة (build + رفع + .env production)

## قرارات أثناء التنفيذ
- **شنطة بدل فورم منتج واحد**: 13 من 18 أوردر في الإكسيل فيها أكتر من منتج/لون.
- لحد ما توصل صور المنتجات: رسم SVG أنيق بلون كل variant (`components/store/product-visual.tsx`).
- الأسعار بأرقام لاتيني (360 ج.م) لوضوح أكتر.
- أسعار الشحن لغير (القاهرة 70، الجيزة 65، إسكندرية 80، البحيرة 75) **مؤقتة** لحد ما البراند يأكد.

## ملاحظات من الإكسيل
- عمود "قيمة الأوردر" بيجمع التكلفة مش السعر — منحسبهاش كده.
- آخر فاتورة 165 → الموقع بيبدأ من 166.
- المنتجات: خمار مدور KHM-R (19 لون، 360)، خمار مثلث KHM-T (11 لون، 300)، فستان قطعتين DRS-2S (6 ألوان، 750). السعر = التكلفة + الربح.
