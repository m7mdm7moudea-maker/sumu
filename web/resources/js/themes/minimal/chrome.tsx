import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { LanguageSwitch, WhatsAppIcon } from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { waLink } from '@/lib/store';
import { Link } from '@inertiajs/react';
import { Facebook, Globe, Instagram, Menu, Phone, ShoppingBag } from 'lucide-react';
import type { ChromeProps } from '../types';

function Wordmark() {
    return (
        <span className="inline-flex items-center gap-2.5" dir="ltr">
            <img src="/media/logo-gold.png" alt="" className="h-8 w-auto [filter:brightness(0)_opacity(.75)]" />
            <span lang="en" className="font-brand text-plum-900 pt-1 text-[17px] font-medium tracking-[0.34em]">
                SUMU
            </span>
        </span>
    );
}

export function MinimalHeader({ store, bagCount }: ChromeProps) {
    const { t, isRtl } = useI18n();
    const nav = [
        { href: route('home'), name: t('الرئيسية') },
        ...store.categories.map((c) => ({ href: route('category', c.slug), name: c.name })),
        { href: route('offers'), name: t('العروض والقطع الخاصة') },
    ];
    const iconBtn = 'grid size-11 place-items-center rounded-full text-plum-900 transition active:bg-plum-100';
    const social = 'grid size-10 place-items-center rounded-full ring-1 ring-plum-300';

    return (
        <header className="bg-background border-border sticky top-0 z-40 border-b">
            <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-2 sm:px-4">
                <div className="flex items-center justify-self-start">
                    <Sheet>
                        <SheetTrigger className={iconBtn} aria-label={t('القائمة')}>
                            <Menu className="size-[22px]" strokeWidth={1.25} />
                        </SheetTrigger>
                        <SheetContent side={isRtl ? 'right' : 'left'} className="bg-background flex w-[84%] max-w-sm flex-col gap-0 border-0 p-0">
                            <SheetTitle className="sr-only">{t('القائمة')}</SheetTitle>
                            <div className="flex flex-col items-center px-6 pt-12 pb-8">
                                <img src="/media/logo-lockup-gold.png" alt="SUMU" className="h-24 w-auto" />
                                <p className="text-plum-600 mt-4 text-[15px] font-light">{store.tagline}</p>
                            </div>
                            <nav className="border-border flex flex-col border-t px-6 py-3">
                                {nav.map((l) => (
                                    <Link key={l.href} href={l.href} className="border-border text-plum-900 border-b py-4 text-[16px] font-light last:border-0">
                                        {l.name}
                                    </Link>
                                ))}
                            </nav>
                            <div className="border-border mt-auto flex items-center justify-between gap-3 border-t p-5">
                                <LanguageSwitch className="h-10 px-4" />
                                <div className="text-plum-700 flex gap-2">
                                    {store.whatsapp && (
                                        <a href={waLink(store.whatsapp, t('السلام عليكم، عندي استفسار'))} className={social} aria-label="WhatsApp">
                                            <WhatsAppIcon className="size-[18px]" />
                                        </a>
                                    )}
                                    {store.facebook && (
                                        <a href={store.facebook} className={social} aria-label="Facebook">
                                            <Facebook className="size-[18px]" strokeWidth={1.4} />
                                        </a>
                                    )}
                                    {store.instagram && (
                                        <a href={store.instagram} className={social} aria-label="Instagram">
                                            <Instagram className="size-[18px]" strokeWidth={1.4} />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>

                <Link href={route('home')} aria-label={t('سُمو - الرئيسية')} className="rounded-sm">
                    <Wordmark />
                </Link>

                <div className="flex items-center gap-0.5 justify-self-end">
                    <Link href={route('checkout')} className={`${iconBtn} relative`} aria-label={t('الشنطة (:count)', { count: bagCount })}>
                        <ShoppingBag className="size-[22px]" strokeWidth={1.25} />
                        {bagCount > 0 && (
                            <span className="bg-plum-900 text-ivory absolute end-1 top-1.5 grid min-w-4 place-items-center rounded-full px-1 text-[10px] leading-4">{bagCount}</span>
                        )}
                    </Link>
                </div>
            </div>
        </header>
    );
}

export function MinimalFooter({ store }: ChromeProps) {
    const { t, isRtl } = useI18n();
    const shop = [...store.categories.map((c) => ({ href: route('category', c.slug), name: c.name })), { href: route('offers'), name: t('العروض والقطع الخاصة') }];
    const help = [
        { href: route('checkout'), name: t('الشنطة') },
        ...(store.whatsapp ? [{ href: waLink(store.whatsapp, t('السلام عليكم، عندي استفسار')), name: t('تواصلي معانا') }] : []),
    ];
    const linkCls = 'text-plum-700 hover:text-plum-950 inline-block py-1 text-[14px] font-light transition';
    const social = 'grid size-10 place-items-center rounded-full ring-1 ring-plum-300';

    return (
        <footer className="bg-cream border-border text-plum-700 mt-24 border-t">
            <div className="mx-auto max-w-4xl px-6 pt-14 pb-8">
                <div className="flex flex-col items-center text-center">
                    <img src="/media/logo-lockup-gold.png" alt="SUMU" className="h-24 w-auto" loading="lazy" />
                    <p className="text-plum-600 mt-5 max-w-xs text-[13.5px] leading-relaxed font-light">{t('خمارات ونقابات وكل ما يخص الزي الشرعي، بخامات مريحة وتصميمات راقية.')}</p>
                </div>

                <div className="mx-auto mt-12 grid max-w-md grid-cols-2 gap-8 text-start">
                    <div>
                        <h3 className="text-gold-600 font-sans text-[12px] font-normal">{t('تسوّقي')}</h3>
                        <ul className="mt-3 space-y-1.5">
                            {shop.map((l) => (
                                <li key={l.href}>
                                    <Link href={l.href} className={linkCls}>
                                        {l.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-gold-600 font-sans text-[12px] font-normal">{t('مساعدة')}</h3>
                        <ul className="mt-3 space-y-1.5">
                            {help.map((l) => (
                                <li key={l.href}>
                                    <a href={l.href} className={linkCls}>
                                        {l.name}
                                    </a>
                                </li>
                            ))}
                            {store.phone && (
                                <li>
                                    <a href={`tel:${store.phone}`} className={`${linkCls} inline-flex items-center gap-2`} dir="ltr">
                                        <Phone className="text-gold-500 size-3.5" strokeWidth={1.4} /> {store.phone}
                                    </a>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                <div className="text-plum-700 mt-12 flex items-center justify-center gap-3">
                    {store.facebook && (
                        <a href={store.facebook} className={social} aria-label="Facebook">
                            <Facebook className="size-4" strokeWidth={1.4} />
                        </a>
                    )}
                    {store.instagram && (
                        <a href={store.instagram} className={social} aria-label="Instagram">
                            <Instagram className="size-4" strokeWidth={1.4} />
                        </a>
                    )}
                </div>
                <div className="mt-6 flex justify-center">
                    <a
                        href={typeof window === 'undefined' ? '#' : new URL(window.location.href).pathname + '?lang=' + (isRtl ? 'en' : 'ar')}
                        hrefLang={isRtl ? 'en' : 'ar'}
                        className="text-plum-700 hover:text-plum-950 inline-flex items-center gap-1.5 py-2 text-[13px] font-light"
                    >
                        <Globe className="size-4" strokeWidth={1.4} /> {isRtl ? 'English' : 'العربية'}
                    </a>
                </div>
                <p className="border-plum-300/60 text-plum-500 mt-8 border-t pt-6 text-center text-[11px] font-light">
                    © {new Date().getFullYear()} SUMU · {t('كل الحقوق محفوظة')}
                </p>
            </div>
        </footer>
    );
}
