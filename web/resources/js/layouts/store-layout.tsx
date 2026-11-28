import { installImageFallback } from '@/lib/image-fallback';
import { useMode } from '@/lib/mode';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useI18n } from '@/lib/i18n';
import { bagCount, useBag, waLink } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { StoreShared } from '@/types/store';
import { Link, usePage } from '@inertiajs/react';
import { ChevronLeft, Clock, Facebook, Globe, Instagram, Mail, MapPin, Menu, Moon, Phone, ShoppingBag, Sun, UserRound } from 'lucide-react';
import { BackToTop } from '@/components/store/back-to-top';
import { ThemeSwitcher } from '@/components/store/theme-switcher';
import { useTheme } from '@/themes';
import { type ReactNode, useEffect, useState } from 'react';

/**
 * Brand logo, identical in both languages (the brand's own mark + "SUMU" wordmark).
 * - inline: horizontal mark + wordmark for the header
 * - stacked: the official vertical lockup image for the footer / menu
 */
export function Logo({ className, light, variant = 'inline' }: { className?: string; light?: boolean; variant?: 'inline' | 'stacked' }) {
    const { logos } = usePage<{ store: StoreShared }>().props.store;
    if (variant === 'stacked') {
        return <img src={light ? logos.lockup_white : logos.lockup} alt="SUMU" className={cn('h-28 w-auto', className)} />;
    }
    return (
        <span className={cn('inline-flex items-center gap-2', className)} dir="ltr">
            <img src={light ? logos.header_white : logos.header} alt="" className="h-9 w-auto" />
            <span className={cn('font-brand pt-1 text-[19px] font-semibold tracking-[0.32em]', light ? 'text-white' : 'text-gold-600')}>SUMU</span>
        </span>
    );
}

export function WhatsAppIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.250-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.570.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.44-9.43a9.4 9.4 0 0 1 9.43 9.44c0 5.2-4.24 9.43-9.44 9.43zm8.03-17.46A11.3 11.3 0 0 0 12.05.7C5.79.7.7 5.79.7 12.04c0 2 .52 3.950 1.52 5.67L.6 23.6l6.04-1.58a11.3 11.3 0 0 0 5.4 1.38h.01c6.25 0 11.34-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02z" />
        </svg>
    );
}

const ANNOUNCE_MS = 4200;

/**
 * Announcement bar (text from the dashboard; empty list = bar is off).
 * One calm message at a time that cross-fades to the next, with a row of dots where the current
 * one lights up in gold and two twinkling stars framing the text. No sideways scrolling.
 * Tap = next message. Stays exactly 33px tall (the overlay header is offset by that).
 */
export function Announcement() {
    const items = usePage<{ store: StoreShared }>().props.store.announcement;
    const [active, setActive] = useState(0);
    const count = items.length;

    useEffect(() => {
        if (count < 2) return;
        const id = window.setInterval(() => {
            if (document.visibilityState === 'visible') setActive((i) => (i + 1) % count);
        }, ANNOUNCE_MS);
        return () => window.clearInterval(id);
    }, [count, active]); // `active` restarts the timer after a tap

    if (!count) return null;
    const current = active % count;

    return (
        <div
            className="announce bg-plum-950 text-gold-300 relative flex h-[33px] cursor-default items-center justify-center overflow-hidden px-10 text-[12px] font-medium select-none"
            aria-label={items.join(' · ')}
            role="note"
            onClick={() => count > 1 && setActive((i) => (i + 1) % count)}
        >
            <span className="announce-star text-gold-500 me-3 text-[10px]" aria-hidden>
                ✦
            </span>
            <span className="relative grid min-w-0 flex-none place-items-center" aria-hidden>
                {items.map((m, i) => (
                    <span
                        key={i}
                        className={cn(
                            'col-start-1 row-start-1 truncate whitespace-nowrap transition-[opacity,transform,filter] duration-700 ease-out motion-reduce:transition-none',
                            i === current ? 'opacity-100 blur-0' : 'pointer-events-none translate-y-1.5 opacity-0 blur-[2px]',
                        )}
                    >
                        {m}
                    </span>
                ))}
            </span>
            <span className="announce-star text-gold-500 ms-3 text-[10px] [animation-delay:1.2s]" aria-hidden>
                ✦
            </span>
            {count > 1 && (
                <span className="absolute end-3 flex items-center gap-1" aria-hidden>
                    {items.map((_, i) => (
                        <span
                            key={i}
                            className={cn(
                                'size-[5px] rounded-full transition-all duration-700 motion-reduce:transition-none',
                                i === current ? 'bg-gold-300 shadow-[0_0_6px_1px_rgb(232_201_130/0.75)]' : 'bg-gold-500/25',
                            )}
                        />
                    ))}
                </span>
            )}
        </div>
    );
}

/** Light / dark toggle (sun ↔ moon). Remembers the visitor's choice; until then follows her phone. */
export function ModeToggle({ light, className }: { light?: boolean; className?: string }) {
    const { t } = useI18n();
    const { mode, toggle } = useMode();
    const dark = mode === 'dark';
    return (
        <button
            type="button"
            onClick={toggle}
            aria-pressed={dark}
            aria-label={dark ? t('الوضع الفاتح') : t('الوضع الغامق')}
            title={dark ? t('الوضع الفاتح') : t('الوضع الغامق')}
            className={cn(
                'inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[14px] font-medium transition',
                light ? 'text-white ring-1 ring-white/35 active:bg-white/15' : 'text-plum-800 ring-1 ring-plum-300/70 active:bg-plum-100',
                className,
            )}
        >
            {dark ? <Sun className="size-4 opacity-80" /> : <Moon className="size-4 opacity-80" />}
            {dark ? t('فاتح') : t('غامق')}
        </button>
    );
}

/** Full-page link (not an Inertia visit) because <html lang/dir> are rendered by the server. */
export function LanguageSwitch({ light, className }: { light?: boolean; className?: string }) {
    const { locale, switchUrl } = useI18n();
    return (
        <a
            href={typeof window === 'undefined' ? '#' : switchUrl()}
            hrefLang={locale === 'ar' ? 'en' : 'ar'}
            className={cn(
                'inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[14px] font-medium transition',
                light ? 'text-white ring-1 ring-white/35 active:bg-white/15' : 'text-plum-800 ring-1 ring-plum-300/70 active:bg-plum-100',
                className,
            )}
        >
            <Globe className="size-4 opacity-80" />
            {locale === 'ar' ? 'English' : 'العربية'}
        </a>
    );
}

/** Account entry for headers/menus: "حسابي" when signed in, otherwise the login page. */
export function useAccountLink(): { href: string; name: string; signedIn: boolean } {
    const { customer } = usePage<{ customer: { name: string } | null }>().props;
    const { t } = useI18n();
    return customer ? { href: route('account.home'), name: t('حسابي'), signedIn: true } : { href: route('account.login'), name: t('تسجيل الدخول'), signedIn: false };
}

export default function StoreLayout({
    children,
    hideWhatsApp,
    className,
    overlayHeader,
}: {
    children: ReactNode;
    hideWhatsApp?: boolean;
    className?: string;
    /** Transparent header that sits on top of a full-bleed hero (home page). */
    overlayHeader?: boolean;
}) {
    const { store } = usePage<{ store: StoreShared }>().props;
    const { t, isRtl } = useI18n();
    const account = useAccountLink();
    const theme = useTheme();
    const count = bagCount(useBag());
    const [scrolled, setScrolled] = useState(!overlayHeader);

    useEffect(() => {
        if (window.fbq) window.fbq('track', 'PageView');
    }, []);

    // any image that fails to load becomes a theme-coloured brand frame instead of a broken icon
    useEffect(() => installImageFallback(), []);

    // theme + light/dark CSS only applies to storefront pages (kept in sync on in-app navigation to/from the admin)
    useEffect(() => {
        document.documentElement.setAttribute('data-store', '');
        return () => document.documentElement.removeAttribute('data-store');
    }, []);

    useEffect(() => {
        if (!overlayHeader) return;
        const onScroll = () => setScrolled(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [overlayHeader]);

    const light = overlayHeader && !scrolled;
    const shop = [...store.categories.map((c) => ({ href: route('category', c.slug), name: c.name })), { href: route('offers'), name: t('العروض والقطع الخاصة') }];
    const help = [
        { href: route('checkout'), name: t('الشنطة') },
        ...(store.whatsapp ? [{ href: waLink(store.whatsapp, t('السلام عليكم، عندي استفسار')), name: t('تواصلي معانا') }] : []),
        ...store.pages.map((p) => ({ href: route('store.page', p.slug), name: p.title })),
    ];
    const iconBtn = cn('grid size-11 place-items-center rounded-full transition', light ? 'text-white active:bg-white/15' : 'text-plum-900 active:bg-plum-100');

    return (
        <div className="bg-background flex min-h-dvh flex-col">
            {theme.Header ? (
                <theme.Header store={store} overlay={!!overlayHeader} scrolled={scrolled} bagCount={count} />
            ) : (
                <>
                <Announcement />
    
                <header
                    className={cn(
                        'top-0 z-40 transition-colors duration-300',
                        overlayHeader ? cn('fixed inset-x-0', store.announcement.length > 0 && 'mt-[33px]') : 'sticky',
                        scrolled && 'bg-ivory/90 mt-0 border-b border-black/5 shadow-[0_1px_20px_-12px_rgba(42,14,49,.35)] backdrop-blur-xl',
                    )}
                >
                    <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-3">
                        <div className="flex items-center gap-1 justify-self-start">
                            <Sheet>
                                <SheetTrigger className={iconBtn} aria-label={t('القائمة')}>
                                    <Menu className="size-6" strokeWidth={1.6} />
                                </SheetTrigger>
                                <SheetContent side={isRtl ? 'right' : 'left'} className="bg-ivory flex w-[86%] max-w-sm flex-col gap-0 border-0 p-0">
                                    <SheetTitle className="sr-only">{t('القائمة')}</SheetTitle>
                                    <div className="bg-plum-950 relative flex flex-col items-center overflow-hidden px-6 pt-10 pb-7">
                                        <img src="/media/hero-alt-700.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-top opacity-25" />
                                        <Logo variant="stacked" light className="relative h-24" />
                                        <p className="font-ruqaa text-gold-300 relative mt-3 text-xl">{store.tagline}</p>
                                    </div>
                                    <nav className="flex flex-col px-3 py-4">
                                        {[{ href: route('home'), name: t('الرئيسية') }, ...shop, account].map((l) => (
                                            <Link key={l.href} href={l.href} className="flex items-center justify-between rounded-xl px-4 py-3.5 text-[17px] font-medium text-plum-900 active:bg-plum-100">
                                                {l.name}
                                                <ChevronLeft className="text-gold-500 size-4 ltr:rotate-180" />
                                            </Link>
                                        ))}
                                    </nav>
                                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-black/5 p-5">
                                        <div className="flex gap-2">
                                            <LanguageSwitch className="h-11 px-4" />
                                            <ModeToggle className="h-11 px-3" />
                                        </div>
                                        <div className="flex gap-2">
                                            {store.whatsapp && (
                                                <a href={waLink(store.whatsapp, t('السلام عليكم، عندي استفسار'))} className="grid size-11 place-items-center rounded-full bg-[#25D366] text-white" aria-label="WhatsApp">
                                                    <WhatsAppIcon className="size-5" />
                                                </a>
                                            )}
                                            {store.facebook && (
                                                <a href={store.facebook} className="bg-plum-100 grid size-11 place-items-center rounded-full text-plum-700" aria-label="Facebook">
                                                    <Facebook className="size-5" />
                                                </a>
                                            )}
                                            {store.instagram && (
                                                <a href={store.instagram} className="bg-plum-100 grid size-11 place-items-center rounded-full text-plum-700" aria-label="Instagram">
                                                    <Instagram className="size-5" />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>
    
                        <Link href={route('home')} aria-label={t('سُمو - الرئيسية')}>
                            <Logo light={light} />
                        </Link>
    
                        <div className="flex items-center gap-1 justify-self-end">
                            <Link href={account.href} className={iconBtn} aria-label={account.name}>
                                <UserRound className="size-6" strokeWidth={1.6} />
                            </Link>
                            <Link href={route('checkout')} className={cn(iconBtn, 'relative')} aria-label={t('الشنطة (:count)', { count })}>
                                <ShoppingBag className="size-6" strokeWidth={1.6} />
                                {count > 0 && (
                                    <span className="bg-gold-500 ring-ivory absolute top-1 end-0.5 grid min-w-5 place-items-center rounded-full px-1 text-[11px] leading-5 font-bold text-white ring-2">
                                        {count}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </header>
                </>
            )}

            <main className={cn('flex-1', theme.mainClassName, className)}>{children}</main>

            {theme.Footer ? (
                <theme.Footer store={store} overlay={!!overlayHeader} scrolled={scrolled} bagCount={count} />
            ) : (
                <>
                {/* ───────── Footer: brand block → link columns → contact → legal ───────── */}
                <footer className="bg-plum-950 relative mt-20 overflow-hidden text-white/75">
                    <div className="via-gold-500/60 h-px bg-gradient-to-r from-transparent to-transparent" />
                    <div className="relative mx-auto max-w-6xl px-6 pt-14 pb-8">
                        <div className="md:grid md:grid-cols-[1.3fr_1fr_1fr] md:gap-12">
                            <div className="flex flex-col items-center text-center md:items-start md:text-start">
                                <Logo variant="stacked" light={false} className="h-24" />
                                <p className="font-ruqaa text-gold-gradient mt-5 text-[28px] leading-none">{store.tagline}</p>
                                <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">{store.footer.blurb}</p>
                            </div>
    
                            <div className="mt-12 grid grid-cols-2 gap-8 md:col-span-2 md:mt-0">
                                <div>
                                    <h3 className="text-gold-300 font-sans text-[13px] font-semibold tracking-wide">{t('تسوّقي')}</h3>
                                    <ul className="mt-4 space-y-3 text-sm">
                                        {shop.map((l) => (
                                            <li key={l.href}>
                                                <Link href={l.href} className="transition hover:text-white">
                                                    {l.name}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div>
                                    <h3 className="text-gold-300 font-sans text-[13px] font-semibold tracking-wide">{t('مساعدة')}</h3>
                                    <ul className="mt-4 space-y-3 text-sm">
                                        {help.map((l) => (
                                            <li key={l.href}>
                                                <a href={l.href} className="transition hover:text-white">
                                                    {l.name}
                                                </a>
                                            </li>
                                        ))}
                                        {store.phone && (
                                            <li>
                                                <a href={`tel:${store.phone}`} className="inline-flex items-center gap-2 transition hover:text-white" dir="ltr">
                                                    <Phone className="text-gold-400 size-3.5" /> {store.phone}
                                                </a>
                                            </li>
                                        )}
                                        {store.footer.email && (
                                            <li>
                                                <a href={`mailto:${store.footer.email}`} className="inline-flex items-center gap-2 transition hover:text-white" dir="ltr">
                                                    <Mail className="text-gold-400 size-3.5" /> {store.footer.email}
                                                </a>
                                            </li>
                                        )}
                                        {store.footer.address && (
                                            <li className="flex items-start gap-2">
                                                <MapPin className="text-gold-400 mt-0.5 size-3.5 shrink-0" /> <span>{store.footer.address}</span>
                                            </li>
                                        )}
                                        {store.footer.hours && (
                                            <li className="flex items-start gap-2">
                                                <Clock className="text-gold-400 mt-0.5 size-3.5 shrink-0" /> <span>{store.footer.hours}</span>
                                            </li>
                                        )}
                                    </ul>
                                </div>
                            </div>
                        </div>
    
                        <div className="mt-12 flex flex-col-reverse items-center gap-5 border-t border-white/10 pt-6 sm:flex-row sm:justify-between">
                            <p className="text-[11px] text-white/35">© {new Date().getFullYear()} SUMU · {store.footer.copyright}</p>
                            <div className="flex items-center gap-2">
                                <a href={typeof window === 'undefined' ? '#' : new URL(window.location.href).pathname + '?lang=' + (isRtl ? 'en' : 'ar')} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/5 px-4 text-[13px] text-gold-300">
                                    <Globe className="size-4" /> {isRtl ? 'English' : 'العربية'}
                                </a>
                                {store.facebook && (
                                    <a href={store.facebook} className="text-gold-300 grid size-10 place-items-center rounded-full bg-white/5" aria-label="Facebook">
                                        <Facebook className="size-4" />
                                    </a>
                                )}
                                {store.instagram && (
                                    <a href={store.instagram} className="text-gold-300 grid size-10 place-items-center rounded-full bg-white/5" aria-label="Instagram">
                                        <Instagram className="size-4" />
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </footer>
                </>
            )}

            <ThemeSwitcher />
            {theme.extras?.()}
            {/* pages that hide WhatsApp have their own fixed bottom bar (product, checkout) */}
            <BackToTop raised={hideWhatsApp} />

            {!hideWhatsApp && store.whatsapp && (
                <a
                    href={waLink(store.whatsapp, t('السلام عليكم، عندي استفسار'))}
                    target="_blank"
                    rel="noopener"
                    aria-label={t('كلمينا على واتساب')}
                    className="fixed bottom-5 z-30 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,.6)] transition active:scale-95 rtl:left-4 ltr:right-4"
                    style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
                >
                    <WhatsAppIcon className="size-7" />
                </a>
            )}
        </div>
    );
}
