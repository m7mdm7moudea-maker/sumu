# دليل البراند ونظام التصميم — سُمو (Sumu)

> الملف ده المرجع الوحيد لأي تصميم جديد (سكشن، صفحة، أو موقع تاني لنشاط تاني). القيم كلها مستخرجة من الكود، ولو الكود اتغيّر حدّث الملف. المصطلحات والأسماء التقنية بالإنجليزي.
> أماكن الحقيقة: `web/resources/css/app.css` (tokens)، `web/resources/css/themes/edition.css` و `noir.css`، `web/resources/js/themes/*`، `web/resources/js/content/*`.

---

## 1. جوهر البراند والنبرة

**مين العميلة:** ست مصرية، بتتسوّق من **الموبايل** (تقريبًا الكل)، جاية من لينكات فيسبوك/إنستجرام جوه **متصفح التطبيق** (webview ممكن يكون قديم). يعني: خفة تحميل، تصميم وتجربة على **375px الأول**، مفيش مكتبات تقيلة.

**الإحساس:** فخامة هادية، حشمة، حرفة (ورشة، خامات). بنفسجي ملكي + ذهبي، ورق دافي، خطوط رفيعة ذهبية. مش براق ولا صاخب.

**النبرة (لغة تسوّق راقية بالعامية المصرية):**

| نستخدم | ممنوع |
|---|---|
| تسوّقي، اكتشفي، شوفي الموديل، اطلبي، اختاري لونك | أي كلمة **لعب / لعبة / game / play** — حتى لو التصميم مستوحى من لعبة |
| مخاطبة المؤنث دايمًا (العميلة) | أسلوب إعلاني صارخ، علامات تعجب كتير، إيموجي في النصوص |
| جُمل قصيرة، فعل أمر لطيف | فقرات طويلة على الموبايل |

- **ممنوع** استخدام صور منتجات سُمو كمثال سلبي.
- **عربي RTL هو الأساس** (`dir="rtl"`)، والإنجليزي LTR نسخة كاملة (`?lang=en` + cookie). كل تصميم لازم يشتغل في الاتجاهين: استخدم خصائص منطقية (`ms-`, `me-`, `start-`, `end-`, `ps-`, `pe-`) بدل `left/right`، و`rtl:`/`ltr:` للأيقونات (مثال: `ArrowLeft` فيها `ltr:rotate-180`).
- **الأرقام والفلوس:** أرقام لاتينية (0-9) دايمًا مش هندية، من `money()` في `resources/js/lib/store.ts`:
  `new Intl.NumberFormat('ar-EG-u-nu-latn')` + ` ج.م` → مثال: `360 ج.م`. الفلوس **أعداد صحيحة بالجنيه** (EGP) ومفيش كسور. الأسعار الأصلية بتتحسب من السيرفر.
- أرقام الفصول/الأكواد في التصميمات: `direction: ltr; unicode-bidi: isolate` (classes: `.noir-num`, `.ed-num`).
- النصوص الثابتة العربي هي المفتاح، والإنجليزي في `lang/en.json` و`lang/themes/*.en.json`، وبنتأكد بـ `node tools/check-i18n.js` (لازم 0 missing).
- **مفيش عنصر "مش متحكم فيه":** أي نص/صورة/لينك ظاهر لازم يتعدّل من الداشبورد (انظر قسم 8).

---

## 2. اللوجو

كلها في `web/public/media/` (المصادر والأدوات في `tools/logo.js`, `lockup.js`, `og.js`).

| الملف | الـ slot (`BRAND_SLOTS`) | الاستخدام |
|---|---|---|
| `logo-gold.png` | `logo` | الهيدر على **خلفية فاتحة** (الذهبي الخطّي + SUMU) |
| `logo-white.png` | `logo_white` | الهيدر **فوق الصور أو الخلفية الغامقة** (الهيدر الشفاف فوق الـ hero) |
| `logo-lockup-gold.png` | `lockup` | النسخة **الرأسية** (stacked): القايمة الجانبية (على الفاتح) والفوتر |
| `logo-lockup-white.png` | `lockup_white` | الرأسية البيضاء: الفوتر الغامق |
| `logo-mark.png` | — | العلامة لوحدها (الاستخدام في الأنيميشن/القناع) |
| `favicon-32.png` / `favicon.ico` / `apple-touch-icon.png` / `icon-512.png` | `favicon` | أيقونات المتصفح والـ PWA |
| `og.jpg` | `og` | صورة المشاركة على واتساب/فيسبوك (يفضل 1200×630) |

**القواعد:**
- اللوجو في الكود دايمًا من مكوّن واحد `Logo` في `resources/js/layouts/store-layout.tsx` (بياخد `light` و`variant: inline | stacked`)، والمسارات من `store.logos` — **ممنوع** كتابة مسار اللوجو يدوي في أي سكشن.
- **ميتكررش في أول شاشة:** لو الـ hero أو الغلاف (cover) فيه علامة كبيرة، الهيدر بيخبّي لوجوه لحد ما تعدّي الغلاف (انظر `edition.css`: "the header logo waits…"). الهيدر بدون لوجو + لوجو كبير في الـ hero = تمام. لوجوين = غلط.
- مساحة الراحة حوالين اللوجو: على الأقل ارتفاع حرف الـ S من كل ناحية؛ مفيش نص أو خط يلمس اللوجو. الهيدر `h-9`، الرأسي `h-24` إلى `h-28`.
- ممنوع تلوين/إمالة/تمطيط اللوجو. نسختين بس: ذهبي (فاتح) وأبيض (غامق).
- **تبديل اللوجو** بدون كود: الداشبورد → الإعدادات → تاب **هوية ونصوص المتجر** → 6 خانات رفع (`brand_images`) وزرار إعادة للافتراضي. الملف المرفوع بيتخزن في `storage/brand/`، و`StoreSettings::brandUrl($slot)` بيرجّع الأحدث. موقع تاني = نفس الخانات بلوجوهه.

---

## 3. الألوان (Tokens)

### 3.1 الباليت الأساسية — `@theme` في `app.css`

الاستخدام في Tailwind: `bg-plum-700`, `text-gold-500`, `border-gold-300`… إلخ.

| Token | Hex | الاستخدام |
|---|---|---|
| `plum-950` | `#1A0820` | أعمق بنفسجي: خلفيات غامقة، نص فوق ذهبي |
| `plum-900` | `#2A0E31` | العناوين على الفاتح، زرار ثانوي غامق |
| `plum-800` | `#3A1544` | أسطح غامقة |
| `plum-700` | `#4B1D56` | **اللون الأساسي** (primary): الأزرار، اللينكات، الأسعار |
| `plum-600` | `#62296F` | hover للأزرار |
| `plum-500` | `#7D4489` | focus ring، تفاصيل |
| `plum-300` | `#C4A9CB` | حدود/نصوص ناعمة على غامق |
| `plum-100` | `#F2E9F3` | خلفية خفيفة/ضغطة (active) |
| `plum-50` | `#F9F4F8` | أفتح سطح بنفسجي |
| `gold-700` | `#8A6A2A` | **نص ذهبي على فاتح** (تباين مقبول) |
| `gold-600` | `#A98538` | عناوين صغيرة (eyebrow) على فاتح |
| `gold-500` | `#C9A45C` | **الذهبي الأساسي**: خطوط، أيقونات، focus outline |
| `gold-400` | `#D9BC7E` | بداية تدرّج الذهبي |
| `gold-300` | `#E8D3A6` | نص ذهبي على غامق، تدرّج |
| `gold-100` | `#F6EEDC` | خلفية دافية خفيفة |
| `ivory` | `#FBF8F3` | الخلفية الفاتحة الأساسية (`bg-ivory`) |
| `cream` | `#F5EFE6` | سطح تاني دافي (`bg-cream`) خلف الصور |
| `ink` | `#1F1622` | نص عام |

**أدوات التدرّج والنقش** (`@layer utilities`): `.text-gold-gradient` (نص: `#E8D3A6→#C9A45C→#F1DFB4→#B8914A`) للكلمة المميزة في العناوين، `.bg-gold-gradient` (`#D9BC7E→#C9A45C→#B08A45`) للـ badges، `.bg-pattern` (نقط ذهبية 18px)، `.pb-safe` (safe-area)، `.no-scrollbar`.

### 3.2 Tokens الدلالية (shadcn) — الوضع الفاتح `:root`

| Token | Hex | Token | Hex |
|---|---|---|---|
| `--background` | `#FBF8F3` | `--muted-foreground` | `#6F6472` |
| `--foreground` | `#1F1622` | `--accent` | `#F3EAD3` |
| `--card` / `--popover` | `#FFFFFF` | `--destructive` | `#C0362C` |
| `--primary` | `#4B1D56` | `--border` | `#EADFE6` |
| `--primary-foreground` | `#FFFFFF` | `--input` | `#E2D5DE` |
| `--secondary` | `#F1E8F2` | `--ring` | `#7A4585` |
| `--muted` | `#F4EEF0` | `--radius` | `0.875rem` |

الوضع الغامق العام `.dark` في `app.css` رمادي محايد (للداشبورد/أساس shadcn). **متجر الوضع الغامق** بياخد ألوان الثيم (قسم 3.4) مش دي.

### 3.3 Edition — `themes/edition.css` (متغيرات `--ed-*`)

| Token | فاتح | غامق (`data-mode=dark`) | الاستخدام |
|---|---|---|---|
| `--ed-ink` | `#170a1b` | `#f5f1e8` | نص |
| `--ed-paper` | `#f3ece1` | `#2a1334` | خلفية الورق (الفصول الفاتحة) |
| `--ed-paper-2` | `#e9dfcf` | `#331a3f` | ورق تاني/أسطح |
| `--ed-camel` | `#b9895a` | `#d2a373` | kickers (12px، تباين ≥ 4.5:1 في الغامق) |
| `--ed-gold` | `#c9a45c` | `#d4b16a` | ذهبي |
| `--ed-line` | `rgb(201 164 92/.35)` | `rgb(212 177 106/.4)` | خطوط رفيعة |
| `--ed-deep` | `#170a1b` | `#12061a` | **ثابت لا يتقلب**: نص فوق الذهبي + قاعدة الفصول الليلية |
| `--ed-night` / `--ed-night-top` | `#1f0d25` / `#2c1234` | — / `#1f0d27` | فصول الليل (`.ed-night`) |
| `--ed-card` | `#ffffff` | `#3b1d47` | إطارات بولارويد (الألوان، الآراء) |
| `--ed-chip` / `--ed-chip-ink` | `#170a1b` / `#f5efe6` | `#c9a45c` / `#1a0a21` | الشريحة النشطة |
| `--ed-grain-*` | hi `rgb(255 255 255/.55)`، warm `rgb(185 137 90/.12)`، line `rgb(23 10 27/.018)` | `rgb(150 90 170/.16)`، `rgb(201 164 92/.07)`، `rgb(245 241 232/.022)` | حبيبات الورق |

الصفحات المشتركة تحت Edition: `--background: var(--ed-paper)`, `--card: #fbf7f0` (غامق `#36193f`), `--border: #e2d6c4` (غامق `#4a2b56`), `--input: #dccdb6` (غامق `#5a3668`), `--radius: 0.5rem`.

**قاعدة تباين من التعليقات:** النص الخافت على الورق الغامق لازم يفضل ≥ 4.5:1 → `text-[var(--ed-ink)]/40` و`/50` بيتحوّلوا لـ 62% و66% في الغامق. لا تستخدم شفافية أقل من كده على نص.

### 3.4 Noir (ليلي) — `themes/noir.css` (متغيرات `--nx-*`)

| Token | غامق (افتراضي) | فاتح (`data-mode=light`) | الاستخدام |
|---|---|---|---|
| `--nx-bg` | `#1A0A21` | `#FBF8F3` | خلفية الصفحة |
| `--nx-surface` | `#24102C` | `#F5EFE6` | كروت |
| `--nx-band` | `#0F0F10` | `#F3ECE0` | شرايط (marquee) |
| `--nx-ink` | `#F5F1E8` | `#2A0E31` | نص |
| `--nx-ink-soft` | `#C9C4BA` | `#4A3351` | نص تاني |
| `--nx-muted` | `#BCAAC2` | `#6B5470` | نص خافت |
| `--nx-gold` | `#C9A45C` | `#B08A45` | خطوط/أيقونات |
| `--nx-gold-text` | `#C9A45C` | `#8A6A2A` | **نص** ذهبي (يغمّق على الفاتح للتباين) |
| `--nx-gold-soft` | `#E8D3A6` | `#7A5C20` | |
| `--nx-price` | `#D9BC7E` | `#8A6A2A` | الأسعار |
| `--nx-line` / `-mid` / `-faint` | `rgb(201 164 92/.2 /.3 /.14)` | `rgb(138 106 42/.28 /.36 /.2)` | خطوط |

وضع الصفحات المشتركة الغامق (Noir، أو أي ثيم في dark): `--background #1A0A21`, `--foreground #F5F1E8`, `--card #24102C`, `--primary #C9A45C` (`--primary-foreground #1A0A21`), `--secondary/--muted/--accent #2E1638`, `--border #3F2249`, `--input #4E2D5A`, `--destructive #EF7B73`, `--muted-foreground #BCAAC2`. وبيعيد تعريف `plum-700→gold` و`plum-900/950→ivory` (يعني نفس كلاسات `bg-plum-700 text-white` بتبقى ذهبي بنص بنفسجي غامق تلقائيًا).

**قواعد من التعليقات:**
- النص الذهبي على الفاتح = `gold-700` أو `--nx-gold-text` (مش `gold-500`).
- أي حاجة فوق صورة + الفوتر + الـ hero + الـ marquee + الهيدر وهو عايم فوق الـ hero ملفوفة في `.noir-night` اللي بتثبّت قيم الليل (نص فاتح على بنفسجي غامق) في الوضعين.
- Placeholder في الغامق `#9E8AA6`، autofill بيتصلّح بـ inset shadow (راجع `noir.css`).
- `.editor-ui` (لوحة المحرر المرئي) دايمًا فاتحة محايدة مهما كان الثيم (`app.css`).

---

## 4. الخطوط

تحميل واحد من Google Fonts في `web/resources/views/app.blade.php` (preconnect + `display=swap`):

| الخط | الأوزان | Class / Token | الاستخدام |
|---|---|---|---|
| **IBM Plex Sans Arabic** | 300–700 | `font-sans` (الافتراضي للـ body) | نص عادي، أزرار، فورم، الأدمن |
| **El Messiri** | 500/600/700 | `font-display` (+ `h1,h2,h3` تلقائيًا) | العناوين |
| **Aref Ruqaa** | 400/700 | `font-ruqaa` | **لمسات الرقعة**: عنوان hero، كلمة مميزة، أرقام فصول (باعتدال) |
| **Cinzel** | 400/500/600 | `font-brand` | كلمة SUMU وأرقام/كابسات لاتينية (Noir: `.noir-brand`, `.noir-num`) |
| **Cormorant Garamond** | 500/600/700 + italic 500 | تلقائي في `:lang(en)` | عناوين الإنجليزي (بدل El Messiri)؛ `font-ruqaa` في الإنجليزي بقى italic Cormorant |

**مقاسات شايعة في الكود:** عنوان hero `text-[40px]`→`md:text-[60px]` ruqaa؛ عنوان سكشن `text-[28px] font-bold font-display`؛ عنوان كارت `text-[17px] font-semibold`؛ نص فقرة `text-[15px]` (16 على md) و`leading-relaxed`؛ زرار `text-[15px]`–`[17px] font-semibold/bold`؛ سعر `text-[15px] font-bold`؛ **eyebrow/kicker** `text-[12px] font-semibold tracking-wide` مع خط `h-px w-6` قبله؛ badges `text-[11px] font-bold`. الأقل حجم نص = 11px، وللنص الأساسي مش أقل من 14px. حقول الإدخال `text-base` (16px) علشان iOS ميعملش zoom.
في الإنجليزي: `letter-spacing: -0.01em` للعناوين، وللكابسات (`.noir-caps`) `0.22em` uppercase. **ممنوع** letter-spacing على العربي (بيكسر الاتصال).

---

## 5. الزخارف (Motifs)

| الزخرفة | الشكل | التنفيذ |
|---|---|---|
| **قوس المحراب المدبّب** (pointed/keel arch) | خطين ذهبيين رفيعين بيترسموا (`stroke-dashoffset`) في صندوق 400×640 | `themes/edition/cover.tsx` + `.ed-arch`, `.ed-cover`, `.ed-glow` في `edition.css` |
| **نجمة الخاتم الثمانية** | شبكة (lattice) خافتة جدًا كنسيج قماش، pattern `ed-khatam` 56×56 | `StarLattice()` في `cover.tsx` (مقنّعة بـ mask) |
| **خطوط ذهبية رفيعة** (hairlines) | `1px` بتدرّج شفاف→ذهبي→شفاف | `.noir-hairline`، `--ed-line`، `--nx-line*`، وحد `h-px w-6` في Eyebrow |
| **حبيبات الورق** | CSS خالص بلا صورة (radial + repeating-linear) | `.ed-paper` (edition)، `.noir-grain` + `.noir-vignette` (noir)، `.bg-pattern` (royal) |
| **لمسة الرقعة** | `font-ruqaa` للكلمة المميزة بس | عناوين `Highlight` (`[كلمة]` بين أقواس) |
| **حبر يعلو على الحرير** | علامة اللوجو بتتملي ذهب من تحت لفوق + لمعة واحدة | `.ed-mark`, `.ed-mark-ink` |

**قواعد:** استخدمي زخرفة واحدة في كل شاشة وبشفافية عالية؛ ممنوع **مربعات Scrabble**، ممنوع زخارف إسلامية عامة جاهزة أو clipart، ممنوع أي رمز يوحي بلعب. الزخرفة دايمًا `aria-hidden` و`pointer-events-none`.

---

## 6. المكوّنات والأنماط

### أزرار
- **الأساسي** `primaryBtn` (`components/store/form.tsx`): `bg-plum-700 rounded-full py-4 text-[17px] font-semibold text-white shadow-lg shadow-plum-900/20 active:scale-[0.98] disabled:opacity-50`. في Noir بيتحوّل لذهبي بنص غامق تلقائيًا (لازم تستخدمي `bg-plum-700 text-white` علشان التحويل يشتغل).
- **الثانوي** (library): `min-h-12 rounded-full bg-plum-900 px-7 text-[15px] font-bold text-gold-300 active:scale-95`.
- **القواعد:** عرض بقدر المحتوى (`inline-flex px-7`) مش ممطوط على الشاشة كلها إلا زرار الدفع/الإرسال الرئيسي في الفورم؛ أقل ارتفاع تاتش **44px** (`min-h-11`/`h-11`+)؛ `active:scale-95/.98` على الموبايل؛ **hover على الكمبيوتر** (`md:hover:` أو `@media (hover:hover)`) مش بس active؛ focus ظاهر: `focus-visible:outline-2 outline-offset-2 outline-gold-500`.
- **واتساب:** الأخضر الرسمي `#25D366` (hover `#1fb957`) بنص أبيض — زرار عايم `size-14` أسفل الشاشة (`start` عكس اتجاه الكتابة: `rtl:left-4 ltr:right-4`) بظل `rgba(37,211,102,.6)`. ده اللون الوحيد خارج الباليت وبيستخدم لواتساب بس.

### كروت وشارات
- **كارت المنتج** (`components/store/product-card.tsx`): صورة `aspect-[4/5] rounded-[22px] bg-cream`، العنوان `font-display text-[17px]`، السعر `text-[15px] font-bold text-plum-700`، السعر قبل الخصم `line-through`، دواير الألوان `size-4 rounded-full ring-2 ring-ivory` (+`+N`). كل ثيم عنده نسخته (`themes/noir/product-card.tsx`)، والباقي يستعمل الافتراضي.
- **Badge العرض:** `bg-gold-gradient text-plum-950 rounded-full px-3 py-1 text-[11px] font-bold` أعلى `start`. **Badge اللون/النوع:** `bg-white/85 backdrop-blur text-plum-900`. "نفدت": طبقة `bg-ivory/70 backdrop-blur-[2px]`.
- **منتج "السعر عند الطلب":** مبيتباعش من الشنطة أبدًا؛ زرار "اسألي على واتساب" برسالة جاهزة (`askPriceMessage`)، وتسمية السعر في سطر واحد.
- **Chips/الفلاتر:** `h-10 rounded-full px-4 text-[14px] font-medium`، النشط بلون primary.
- **الراديوس:** Royal `--radius 0.875rem` (كروت 22–28px)، Edition `0.5rem`، Noir `0.25rem` (وكلاسات `rounded-2xl/3xl/xl` بتتقلّص لـ 6px).

### حقول الفورم — `components/store/form.tsx`
- `Field` (label `text-sm font-semibold` + الخطأ `text-destructive text-sm` أو hint `text-xs muted`)، `inputCls(err)` (`h-13 rounded-2xl px-4 text-base ring-1 ring-black/10 focus:ring-2 focus:ring-plum-500`)، `PasswordInput` (إظهار/إخفاء، `dir=ltr`، من غير حقل تأكيد). استخدميهم دايمًا بدل ما تكتبي حقول جديدة. الرقم/الإيميل `dir="ltr" text-start`.

### Lightbox — `components/store/lightbox.tsx`
**كل صورة تفتح full-screen:** سحب يمين/شمال (scroll-snap)، pinch zoom، أسهم + Esc، عدّاد، قفل سكرول. بياخد `images: {url, alt, caption, href, cta}[]`, `index`, `onClose`. أي سكشن فيه صور (معرض، ألوان، آراء) لازم يوصّلها بيه.

### الحركة (Motion)
- CSS خفيف فقط: `transform/opacity/clip-path`، مفيش مكتبات أنيميشن. keyframes الجاهزة: `--animate-rise` (0.9s)، `--animate-marquee` (28s)، `ed-reveal` (IntersectionObserver يضيف `.is-in`)، `ed-unveil` (clip-path).
- `@media (prefers-reduced-motion: reduce)` بيصفّر الـ animation/transition في `app.css` — أي أنيميشن جديد لازم يتحمّل ده (لا تعتمدي على animation لإظهار المحتوى).
- Edition: لوب `requestAnimationFrame` واحد للسكرول (`use-scroll-var.ts`)، شريط تقدم القراءة الذهبي أعلى الشاشة.
- fallback للـ webviews القديمة (بدون `svh`) موجود في `edition.css` — اختبري أي `min-h-svh` جديد.
- **قبل أي صور/فيديو/أنيميشن تقيلة اسألي صاحب المشروع الأول.** الصور webp بأحجام 500/1000 (منتجات) و700/1400 (غلاف/أقسام) والرفع من المحرر 500/1000/1600 (`imgAttrs()` بيطلّع srcset).

---

## 7. التصميمات التلاتة

الاختيار بـ `?theme=` أو من الداشبورد (الافتراضي **edition**). ملفات الثيم: `resources/js/themes/<name>/` (+ `types.ts` للعقد، `index.ts` للتسجيل `THEMES`) وCSS في `resources/css/themes/`.

| | **royal (ملكي)** | **edition (إصدار) — الافتراضي** | **noir (ليلي)** |
|---|---|---|---|
| الشخصية | دافي، مرح راقٍ، بنفسجي فاتح | مجلة تحريرية/رحلة فصول مترقّمة (Shopify Editions + Max Mara) | ليل فخم، ذهب على بنفسجي غامق |
| الأساس | ivory/cream + plum + gold | ورق `#f3ece1` + ليل `#170a1b` + ذهبي/جملي | `#1A0A21` + ذهبي، (فاتح اختياري) |
| الراديوس | كبير (22–28px) | 8px | 4–6px |
| الأقسام (`type`) | `royal.hero, categories, products, colors, fabric, offers, lookbook, reviews, steps` | `edition.cover, nav, collection, colors, fabric, looks, reviews, end` | `noir.hero, marquee, products, colors, fabric, offers, lookbook, reviews, steps` |
| بصمته | hero صورة + دواير أقسام | غلاف بقوس مرسوم + لوجو بيتملى ذهب، فصول ورق/ليل بالتناوب، مروحة ألوان بولارويد، شريط فصول | marquee ذهبي، hairlines، grain + vignette |
| الملفات | `themes/royal/{index,sections}.tsx` | `themes/edition/{index,cover,sections,use-scroll-var}` + `edition.css` | `themes/noir/{index,sections,header,footer,product-card}` + `noir.css` |

كل ثيم بيصدّر `Theme` فيه `sections` (قائمة `SectionDef`) و`defaultLayout()` (ترتيب افتراضي)، واختياريًا `HomeShell`, `extras`, header/footer/product-card خاص. الصفحات المشتركة (منتج، شنطة، حساب…) بتتلوّن من tokens الثيم وحدها — **لا تكتبي ألوان ثابتة فيها** وإلا هتبوظ في Noir/الغامق.
جدول الـ `data-mode`: `light | dark` على `<html data-store data-theme data-mode>`؛ ثيم لازم يشتغل في الاتنين (Edition و Noir عندهم تعريف كامل، Royal بياخد dark من tokens Noir).

---

## 8. إزاي تبني سكشن جديد صح

### 8.1 تشريح `SectionDef` (`content/types.ts`)

```ts
export const myBlock: SectionDef<P> = {
  type: 'lib.myBlock',        // "<theme>.<name>" للثيم، أو "lib.<name>" للمشترك
  label: 'اسم بالعربي',       // بيظهر في المحرر
  description: 'وصف قصير',
  icon: PanelTop,             // lucide
  fields: [ … ],              // الحقول اللي المحرر بيعرضها
  defaults: () => ({ … }),    // قيم افتراضية كاملة (مرئي = له default)
  Component: ({ props, data, id }) => …,   // data = HomeProps (منتجات، أقسام، ألوان، آراء…)
};
```
أمثلة كاملة: `content/library/banner.tsx`, `text-image.tsx`, `products.tsx`, `faq.tsx`, `testimonials.tsx` (مشترك)، و`themes/*/sections.tsx` (خاص بثيم).

### 8.2 أنواع الحقول (`Field.kind`)

| kind | القيمة | ملاحظات |
|---|---|---|
| `text` | `Bi` سطر واحد ثنائي اللغة | `[كلمة]` بين أقواس = الكلمة المميزة (`Highlight`) |
| `textarea` | `Bi` فقرة | |
| `plain` | `string` | نفسها في اللغتين (أرقام، أكواد) |
| `image` | URL | `aspect?` (مثلًا `'16/9'`)؛ رفع أو اختيار |
| `link` | string | نسبي، `#anchor`, `https://`, `tel:`, `mailto:` فقط (السيرفر بيشيل غيرهم) |
| `select` | string | `options: {value,label}[]` |
| `toggle` | boolean | |
| `number` | number | `min`, `max` |
| `date` | `'YYYY-MM-DD'` أو `''` | |
| `category` | slug القسم | |
| `product` | slug المنتج | |
| `products` | `id[]` بالترتيب | `max?` |
| `productColor` | اسم لون | `productKey` = الحقل اللي فيه المنتج |
| `colors` | `variant id[]` بالترتيب | `max?` |
| `list` | `object[]` متكرر | `itemLabel`, `fields`, `max?`, `newItem()` |

كل حقل ممكن ياخد `label`, `hint`, و**`showIf: { key, value }`** (يظهر بس لما حقل تاني يساوي قيمة — مثلًا مصدر الآراء). منتقيات المنتجات/الألوان في `content/editor/pickers.tsx` وبياناتها من `data.picker` / `data.paletteAll`.

### 8.3 ثنائية اللغة
- نص = `Bi {ar, en?}` من `bi('عربي','English')`. لو `en` فاضي بيدوّر على ترجمة العربي في `lang/en.json`.
- في الـ Component: `const tr = useTr()` من `content/helpers` ثم `tr(p.title)`. للـ alt: `tr(p.imageAlt) || plain(tr(p.title))`.
- صور: `imgAttrs(url, sizes)` لـ srcset، و`media('name', 1400)` من `themes/types` للصور المبنية.
- لينكات: `SmartLink` / `linkProps` من `content/helpers`.

### 8.4 التسجيل
1. سكشن مشترك: ضيفيه في `content/library/index.ts` → مصفوفة `LIBRARY`.
2. سكشن خاص بثيم: ضيفيه في `export const <theme>Sections` في `themes/<theme>/sections.tsx`، ولو عايزاه في الترتيب الافتراضي ضيفي اسمه في `<theme>DefaultLayout`.
3. نصوص ثابتة جديدة بالعربي → أضيفي إنجليزيها في `lang/en.json` أو `lang/themes/<theme>.en.json`.
4. السكشن اللي بيرجع `null` لما مفيش محتوى (زي `banner`) أحسن من مساحة فاضية.

### 8.5 Checklist قبل ما تقولي "خلص"
- [ ] أي نص/صورة/لينك/لون/ترتيب ظاهر = **حقل** وله default (مفيش حاجة hard-coded).
- [ ] ألوان من tokens (`bg-plum-700`, `text-gold-600`, `var(--ed-*)`/`var(--nx-*)`, `bg-card`, `text-muted-foreground`) — **صفر hex** في الـ JSX إلا واتساب/gradient الذهبي الجاهز.
- [ ] شغال RTL + LTR (خصائص منطقية، أيقونات `ltr:rotate-180`) وفاتح + غامق.
- [ ] تصميم وتحقق على **375px الأول** ثم md/lg؛ بدون سكرول أفقي؛ تاتش ≥ 44px.
- [ ] كل صورة تفتح `Lightbox`، ولها `alt` ثنائي اللغة، و`loading="lazy"` تحت أول شاشة.
- [ ] النص بلغة التسوّق الراقية، مفيش "لعب/لعبة"، ولوجو مش متكرر في أول شاشة.
- [ ] الأرقام/الفلوس بـ `money()`، تباين نص ≥ 4.5:1، `prefers-reduced-motion` محترم، أنيميشن CSS خفيف بس.
- [ ] مسجّل في قائمة السكاشن + `node tools/check-i18n.js` = 0 missing + `npm run build` و`php artisan test` أخضر.
- [ ] موقع تاني/نشاط تاني: أي جدول/إعداد جديد يحسب حساب `site`/`store` (انظر HANDOFF بند 5).

---

## 9. شكل الداشبورد (الأدمن)

- **عربي فقط حاليًا** (ترجمة الأدمن للإنجليزي مؤجلة)، `dir="rtl"`، تصميم محايد احترافي مش بتاع براند المتجر: ألوان shadcn `:root` (primary بنفسجي `#4B1D56`).
- مكوّنات **shadcn/ui** من `components/ui/*` (Button, Dialog, Sheet, Select, Sidebar…) — متكتبش بديل. ألوان واتساب بس `bg-[#25D366]`.
- Layout: Sidebar بمجموعات حسب الصلاحية + header فيه سيرش عام (Ctrl+K، `components/admin/global-search.tsx`) + صفحة رئيسية widgets.
- **الجداول:** `components/admin/table/*` (`data-table`, `list-toolbar` بحث وفلاتر، `pagination`, `bulk-bar` اختيار جماعي، `use-list-query`). على **الموبايل كروت** وعلى الكمبيوتر **جدول**؛ ترتيب ومعايير بالـ query string. استخدميهم لأي قايمة جديدة.
- مكوّنات مشتركة: `field.tsx` (حقل أدمن)، `status-badge.tsx`، `order-steps.tsx`، `discount-type-toggle.tsx`.
- **المحرر المرئي** (`content/editor/*`): لوحة عايمة على المتجر لمن معاه `content.manage`، شكلها `.editor-ui` (فاتح محايد) مهما كان الثيم.
- كل صلاحية جديدة في `app/Support/Permissions.php`، والـ routes في `routes/admin/*.php` محمية بـ `can:`.

---

## 10. مرجع سريع

- ألوان: `plum-700` أساسي، `gold-500` خطوط، `gold-700` نص ذهبي على فاتح، `ivory/cream` خلفيات.
- خطوط: `font-display` عناوين، `font-ruqaa` لمسة، `font-brand` SUMU/أرقام لاتينية، `font-sans` الباقي.
- زخارف: قوس محراب، نجمة ثمانية، hairline ذهبي، حبيبات ورق. **لا** Scrabble.
- نبرة: تسوّقي/اكتشفي/شوفي. **لا** لعب/لعبة.
- أرقام: `360 ج.م` لاتيني صحيح.
