# التقدم — المرحلة 1 (الموقع)

> أي حد بيكمّل: اقرأ `CLAUDE.md` وبعدين ابدأ من **الخطوة الجاية**.

## الخطوة الجاية
تجهيز الـ RTL والخط العربي وألوان البراند في `web/resources/css/app.css` و `app.blade.php`، وبعدها layout المتجر (هيدر + فوتر + زرار واتساب ثابت) مصمم للموبايل أولاً.

الداتا: `php artisan migrate:fresh --seed` بيحمّل المنتجات من `database/data/catalog.json` (اتولّد من الإكسيل بـ `php artisan import:items "../Customer Data - Ver. 1.9.xlsx"`). أدمن تجريبي: admin@sumu.test من ADMIN_EMAIL/ADMIN_PASSWORD في .env.

## Checklist
- [x] تحليل الإكسيل والـ PDF وصفحة الفيسبوك، واعتماد الخطة
- [~] إنشاء المشروع + git (تم) + RTL + خط عربي + ألوان البراند
- [x] المايجريشن (categories, products, product_variants, product_images, governorates, customers, orders, order_items, order_status_logs)
- [x] أمر `import:items` يستورد الـ 36 منتج من الإكسيل + سيدر المحافظات
- [ ] الصفحة الرئيسية
- [ ] صفحة القسم (فلتر لون)
- [ ] صفحة المنتج + وسوم OG
- [ ] فورم الطلب + حساب الشحن + العربون/الإيصال
- [ ] صفحة التأكيد + واتساب
- [ ] Facebook Pixel + rate limit + honeypot
- [ ] أدمن مؤقت: الطلبات الجديدة + المنتجات والصور
- [ ] اختبارات Feature

## ملاحظات من الإكسيل
- عمود "قيمة الأوردر" بيجمع التكلفة مش السعر — منحسبهاش كده.
- آخر فاتورة 165 → الموقع يبدأ من 166.
- المنتجات: خمار مدور KHM-R (19 لون، 360)، خمار مثلث KHM-T (11 لون، 300)، فستان قطعتين DRS-2S (6 ألوان، 750). السعر = التكلفة + الربح (أعمدة E+F=G).
