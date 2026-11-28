import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Logo, useAccountLink, WhatsAppIcon } from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { waLink } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ChevronLeft, Facebook, Instagram, Menu, ShoppingBag, UserRound } from 'lucide-react';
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
    const account = useAccountLink();
    const shop = [...store.categories.map((c) => ({ href: route('category', c.slug), name: c.name })), { href: route('offers'), name: t('العروض والقطع الخاصة') }];
    const iconBtn = 'grid size-11 place-items-center rounded-[4px] text-[var(--nx-ink)] transition active:bg-[var(--nx-press)] hover:text-[var(--nx-gold-soft)]';
    const social = 'grid size-11 place-items-center rounded-[4px] border border-[var(--nx-gold)]/40 text-[var(--nx-gold-soft)]';

    return (
        <header
            className={cn(
                'top-0 z-40 transition-[background-color,backdrop-filter,border-color] duration-300',
                !solid && 'noir-night',
                overlay ? 'fixed inset-x-0' : 'sticky',
                solid ? 'border-b border-[var(--nx-line)] bg-[var(--nx-bg)]/90 backdrop-blur-xl' : 'border-b border-transparent bg-gradient-to-b from-[#1A0A21]/60 to-transparent',
            )}
        >
            <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-3">
                <div className="justify-self-start">
                    <Sheet>
                        <SheetTrigger className={iconBtn} aria-label={t('القائمة')}>
                            <Menu className="size-6" strokeWidth={1.5} />
                        </SheetTrigger>
                        <SheetContent side={isRtl ? 'right' : 'left'} className="flex w-[86%] max-w-sm flex-col gap-0 border-0 bg-[var(--nx-bg)] p-0 text-[var(--nx-ink)]">
                            <SheetTitle className="sr-only">{t('القائمة')}</SheetTitle>
                            <div className="noir-grain noir-night flex flex-col items-center bg-[#1A0A21] px-6 pt-10 pb-7">
                                <Logo variant="stacked" className="h-24" />
                                <p className="font-ruqaa text-gold-gradient mt-3 text-2xl">{store.tagline}</p>
                            </div>
                            <div className="noir-hairline" />
                            <nav className="flex flex-col px-3 py-4">
                                {[{ href: route('home'), name: t('الرئيسية') }, ...shop, account].map((l) => (
                                    <Link key={l.href} href={l.href} className="font-display flex items-center justify-between border-b border-[var(--nx-rule)] px-4 py-4 text-[18px] text-[var(--nx-ink)] transition active:bg-[var(--nx-press)]">
                                        {l.name}
                                        <ChevronLeft className="size-4 text-[var(--nx-gold)] ltr:rotate-180" />
                                    </Link>
                                ))}
                            </nav>
                            <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--nx-line)] p-5">
                                <a href={switchUrl()} hrefLang={locale === 'ar' ? 'en' : 'ar'} className="grid h-11 place-items-center rounded-[4px] border border-[var(--nx-gold)]/50 px-4 text-[13px] font-semibold text-[var(--nx-gold-soft)]">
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
                    <Link href={account.href} className={iconBtn} aria-label={account.name}>
                        <UserRound className="size-6" strokeWidth={1.5} />
                    </Link>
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
