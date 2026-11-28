import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { bagCount, useBag, waLink } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { StoreShared } from '@/types/store';
import { Link, usePage } from '@inertiajs/react';
import { ChevronLeft, Facebook, Instagram, Menu, Phone, ShoppingBag } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';

export function Logo({ className, light, compact }: { className?: string; light?: boolean; compact?: boolean }) {
    return (
        <span className={cn('inline-flex items-center gap-2', className)}>
            <img src={light ? '/media/logo-white.png' : '/media/logo-gold.png'} alt="" className={cn(compact ? 'h-8' : 'h-10', 'w-auto')} />
            <span className="flex flex-col leading-none">
                <span className={cn('font-ruqaa font-bold', compact ? 'text-[22px]' : 'text-[26px]', light ? 'text-white' : 'text-plum-900')}>سُمو</span>
                <span className={cn('mt-1 text-[8.5px] font-medium tracking-[0.42em]', light ? 'text-gold-300' : 'text-gold-600')}>SUMU HIJAB</span>
            </span>
        </span>
    );
}

export function WhatsAppIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.44-9.43a9.4 9.4 0 0 1 9.43 9.44c0 5.2-4.24 9.43-9.44 9.43zm8.03-17.46A11.3 11.3 0 0 0 12.05.7C5.79.7.7 5.79.7 12.04c0 2 .52 3.95 1.52 5.67L.6 23.6l6.04-1.58a11.3 11.3 0 0 0 5.4 1.38h.01c6.25 0 11.34-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02z" />
        </svg>
    );
}

const MARQUEE = ['الدفع عند الاستلام', 'شحن لكل محافظات مصر', 'خامات مختارة بعناية', 'تأكيد الطلب على واتساب'];

function Announcement() {
    const items = [...MARQUEE, ...MARQUEE];
    return (
        <div className="bg-plum-950 text-gold-300 overflow-hidden py-2 text-[12px] font-medium" aria-label={MARQUEE.join(' · ')}>
            <div className="animate-marquee flex w-max gap-10 whitespace-nowrap" aria-hidden>
                {[...items, ...items].map((t, i) => (
                    <span key={i} className="flex items-center gap-10">
                        {t}
                        <span className="text-gold-500/60">✦</span>
                    </span>
                ))}
            </div>
        </div>
    );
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
    const count = bagCount(useBag());
    const [scrolled, setScrolled] = useState(!overlayHeader);

    useEffect(() => {
        if (window.fbq) window.fbq('track', 'PageView');
    }, []);

    useEffect(() => {
        if (!overlayHeader) return;
        const onScroll = () => setScrolled(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [overlayHeader]);

    const light = overlayHeader && !scrolled;
    const nav = [
        { href: route('home'), name: 'الرئيسية' },
        ...store.categories.map((c) => ({ href: route('category', c.slug), name: c.name })),
        { href: route('offers'), name: 'العروض والقطع الخاصة' },
    ];

    return (
        <div className="bg-background flex min-h-dvh flex-col">
            <Announcement />

            <header
                className={cn(
                    'top-0 z-40 transition-colors duration-300',
                    overlayHeader ? 'fixed inset-x-0 mt-[33px]' : 'sticky',
                    scrolled && 'bg-ivory/90 mt-0 border-b border-black/5 shadow-[0_1px_20px_-12px_rgba(42,14,49,.35)] backdrop-blur-xl',
                )}
            >
                <div className="mx-auto grid h-16 max-w-6xl grid-cols-[44px_1fr_44px] items-center px-3">
                    <Sheet>
                        <SheetTrigger
                            className={cn('grid size-11 place-items-center rounded-full transition', light ? 'text-white active:bg-white/15' : 'text-plum-900 active:bg-plum-100')}
                            aria-label="القائمة"
                        >
                            <Menu className="size-6" strokeWidth={1.6} />
                        </SheetTrigger>
                        <SheetContent side="right" className="bg-ivory flex w-[86%] max-w-sm flex-col gap-0 border-0 p-0">
                            <SheetTitle className="sr-only">القائمة</SheetTitle>
                            <div className="relative overflow-hidden">
                                <img src="/media/hero-alt-700.webp" alt="" className="h-48 w-full object-cover object-top" />
                                <div className="from-plum-950/90 via-plum-900/40 absolute inset-0 bg-gradient-to-t to-transparent" />
                                <div className="absolute inset-x-0 bottom-4 flex flex-col items-center">
                                    <Logo light />
                                    <p className="font-ruqaa text-gold-300 mt-1 text-lg">{store.tagline}</p>
                                </div>
                            </div>
                            <nav className="flex flex-col px-3 py-4">
                                {nav.map((l) => (
                                    <Link
                                        key={l.href}
                                        href={l.href}
                                        className="flex items-center justify-between rounded-xl px-4 py-3.5 text-[17px] font-medium text-plum-900 active:bg-plum-100"
                                    >
                                        {l.name}
                                        <ChevronLeft className="text-gold-500 size-4" />
                                    </Link>
                                ))}
                            </nav>
                            <div className="mt-auto flex items-center justify-center gap-3 border-t border-black/5 p-6">
                                {store.whatsapp && (
                                    <a href={waLink(store.whatsapp, 'السلام عليكم، عندي استفسار')} className="grid size-11 place-items-center rounded-full bg-[#25D366] text-white" aria-label="واتساب">
                                        <WhatsAppIcon className="size-5" />
                                    </a>
                                )}
                                {store.facebook && (
                                    <a href={store.facebook} className="bg-plum-100 grid size-11 place-items-center rounded-full text-plum-700" aria-label="فيسبوك">
                                        <Facebook className="size-5" />
                                    </a>
                                )}
                                {store.instagram && (
                                    <a href={store.instagram} className="bg-plum-100 grid size-11 place-items-center rounded-full text-plum-700" aria-label="إنستجرام">
                                        <Instagram className="size-5" />
                                    </a>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>

                    <Link href={route('home')} className="justify-self-center" aria-label="سمو - الرئيسية">
                        <Logo light={light} compact />
                    </Link>

                    <Link
                        href={route('checkout')}
                        className={cn('relative grid size-11 place-items-center rounded-full transition', light ? 'text-white active:bg-white/15' : 'text-plum-900 active:bg-plum-100')}
                        aria-label={`الشنطة (${count})`}
                    >
                        <ShoppingBag className="size-6" strokeWidth={1.6} />
                        {count > 0 && (
                            <span className="bg-gold-500 ring-ivory absolute top-1 end-0.5 grid min-w-5 place-items-center rounded-full px-1 text-[11px] leading-5 font-bold text-white ring-2">
                                {count}
                            </span>
                        )}
                    </Link>
                </div>
            </header>

            <main className={cn('flex-1', className)}>{children}</main>

            <footer className="bg-plum-950 relative mt-20 overflow-hidden text-white/80">
                <img src="/media/logo-gold.png" alt="" className="pointer-events-none absolute -bottom-10 -left-10 h-72 opacity-[0.06]" />
                <div className="relative mx-auto max-w-6xl px-6 pt-14 pb-10">
                    <div className="flex flex-col items-center text-center">
                        <Logo light />
                        <p className="font-ruqaa text-gold-gradient mt-3 text-3xl">{store.tagline}</p>
                        <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/60">خمارات ونقابات وكل ما يخص الزي الشرعي، بخامات مريحة وتصميمات راقية.</p>
                    </div>

                    <nav className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                        {nav.map((l) => (
                            <Link key={l.href} href={l.href} className="text-white/70 hover:text-gold-300">
                                {l.name}
                            </Link>
                        ))}
                    </nav>

                    <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-6">
                        {store.phone ? (
                            <a href={`tel:${store.phone}`} className="inline-flex items-center gap-2 text-sm" dir="ltr">
                                <Phone className="text-gold-400 size-4" /> {store.phone}
                            </a>
                        ) : (
                            <span />
                        )}
                        <div className="flex gap-2">
                            {store.facebook && (
                                <a href={store.facebook} className="grid size-10 place-items-center rounded-full bg-white/5 text-gold-300" aria-label="فيسبوك">
                                    <Facebook className="size-4" />
                                </a>
                            )}
                            {store.instagram && (
                                <a href={store.instagram} className="grid size-10 place-items-center rounded-full bg-white/5 text-gold-300" aria-label="إنستجرام">
                                    <Instagram className="size-4" />
                                </a>
                            )}
                        </div>
                    </div>
                    <p className="mt-6 text-center text-[11px] text-white/35">© {new Date().getFullYear()} سُمو للزي الشرعي — كل الحقوق محفوظة</p>
                </div>
            </footer>

            {!hideWhatsApp && store.whatsapp && (
                <a
                    href={waLink(store.whatsapp, 'السلام عليكم، عندي استفسار')}
                    target="_blank"
                    rel="noopener"
                    aria-label="كلمينا على واتساب"
                    className="fixed bottom-5 left-4 z-30 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,.6)] transition active:scale-95"
                    style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
                >
                    <WhatsAppIcon className="size-7" />
                </a>
            )}
        </div>
    );
}
