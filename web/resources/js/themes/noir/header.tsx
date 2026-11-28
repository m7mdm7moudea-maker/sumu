import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Logo, WhatsAppIcon } from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { waLink } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ChevronLeft, Facebook, Instagram, Menu, ShoppingBag } from 'lucide-react';
import type { ChromeProps } from '../types';

function Wordmark() {
    return (
        <span className="inline-flex items-center gap-2.5" dir="ltr">
            <img src="/media/logo-gold.png" alt="" className="h-8 w-auto" />
            <span className="font-brand text-gold-gradient pt-0.5 text-[18px] font-semibold tracking-[0.34em]">SUMU</span>
        </span>
    );
}

export default function NoirHeader({ store, overlay, scrolled, bagCount }: ChromeProps) {
    const { t, isRtl, locale, switchUrl } = useI18n();
    const solid = !overlay || scrolled;
    const shop = [...store.categories.map((c) => ({ href: route('category', c.slug), name: c.name })), { href: route('offers'), name: t('العروض والقطع الخاصة') }];
    const iconBtn = 'grid size-11 place-items-center rounded-[4px] text-[#F5F1E8] transition active:bg-white/10 hover:text-[#E8D3A6]';
    const social = 'grid size-11 place-items-center rounded-[4px] border border-[#C9A45C]/40 text-[#E8D3A6]';

    return (
        <header
            className={cn(
                'top-0 z-40 transition-[background-color,backdrop-filter,border-color] duration-300',
                overlay ? 'fixed inset-x-0' : 'sticky',
                solid ? 'border-b border-[rgb(201_164_92/0.2)] bg-[#1A0A21]/90 backdrop-blur-xl' : 'border-b border-transparent bg-gradient-to-b from-[#1A0A21]/60 to-transparent',
            )}
        >
            <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-3">
                <div className="justify-self-start">
                    <Sheet>
                        <SheetTrigger className={iconBtn} aria-label={t('القائمة')}>
                            <Menu className="size-6" strokeWidth={1.5} />
                        </SheetTrigger>
                        <SheetContent side={isRtl ? 'right' : 'left'} className="flex w-[86%] max-w-sm flex-col gap-0 border-0 bg-[#1A0A21] p-0 text-[#F5F1E8]">
                            <SheetTitle className="sr-only">{t('القائمة')}</SheetTitle>
                            <div className="noir-grain flex flex-col items-center px-6 pt-10 pb-7">
                                <Logo variant="stacked" className="h-24" />
                                <p className="font-ruqaa text-gold-gradient mt-3 text-2xl">{store.tagline}</p>
                            </div>
                            <div className="noir-hairline" />
                            <nav className="flex flex-col px-3 py-4">
                                {[{ href: route('home'), name: t('الرئيسية') }, ...shop].map((l) => (
                                    <Link key={l.href} href={l.href} className="font-display flex items-center justify-between border-b border-white/5 px-4 py-4 text-[18px] text-[#F5F1E8] transition active:bg-white/5">
                                        {l.name}
                                        <ChevronLeft className="size-4 text-[#C9A45C] ltr:rotate-180" />
                                    </Link>
                                ))}
                            </nav>
                            <div className="mt-auto flex items-center justify-between gap-3 border-t border-[rgb(201_164_92/0.2)] p-5">
                                <a href={switchUrl()} hrefLang={locale === 'ar' ? 'en' : 'ar'} className="grid h-11 place-items-center rounded-[4px] border border-[#C9A45C]/50 px-4 text-[13px] font-semibold text-[#E8D3A6]">
                                    {locale === 'ar' ? 'English' : 'العربية'}
                                </a>
                                <div className="flex gap-2">
                                    {store.whatsapp && (
                                        <a href={waLink(store.whatsapp, t('السلام عليكم، عندي استفسار'))} className={social} aria-label="WhatsApp">
                                            <WhatsAppIcon className="size-5" />
                                        </a>
                                    )}
                                    {store.facebook && (
                                        <a href={store.facebook} className={social} aria-label="Facebook">
                                            <Facebook className="size-5" />
                                        </a>
                                    )}
                                    {store.instagram && (
                                        <a href={store.instagram} className={social} aria-label="Instagram">
                                            <Instagram className="size-5" />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>

                <Link href={route('home')} aria-label={t('سُمو - الرئيسية')} className="justify-self-center">
                    <Wordmark />
                </Link>

                <div className="flex items-center gap-1 justify-self-end">
                    <Link href={route('checkout')} className={cn(iconBtn, 'relative')} aria-label={t('الشنطة (:count)', { count: bagCount })}>
                        <ShoppingBag className="size-6" strokeWidth={1.5} />
                        {bagCount > 0 && (
                            <span className="bg-gold-gradient absolute top-1 end-0.5 grid min-w-5 place-items-center rounded-full px-1 text-[11px] leading-5 font-bold text-[#1A0A21]">{bagCount}</span>
                        )}
                    </Link>
                </div>
            </div>
        </header>
    );
}
