import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { bagCount, useBag, waLink } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { StoreShared } from '@/types/store';
import { Link, usePage } from '@inertiajs/react';
import { Facebook, Instagram, Menu, Phone, ShoppingBag, Truck, Wallet, MessageCircle } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';

export function Logo({ className, light }: { className?: string; light?: boolean }) {
    return (
        <span className={cn('font-display inline-flex flex-col items-center leading-none', className)}>
            <span className={cn('text-[28px] font-bold', light ? 'text-white' : 'text-plum-700')}>سُمو</span>
            <span className="text-gold-500 mt-0.5 text-[9px] tracking-[0.35em]">SUMU HIJAB</span>
        </span>
    );
}

function WhatsAppIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.44-9.43a9.4 9.4 0 0 1 9.43 9.44c0 5.2-4.24 9.43-9.44 9.43zm8.03-17.46A11.3 11.3 0 0 0 12.05.7C5.79.7.7 5.79.7 12.04c0 2 .52 3.95 1.52 5.67L.6 23.6l6.04-1.58a11.3 11.3 0 0 0 5.4 1.38h.01c6.25 0 11.34-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02z" />
        </svg>
    );
}

export { WhatsAppIcon };

export default function StoreLayout({ children, hideWhatsApp, className }: { children: ReactNode; hideWhatsApp?: boolean; className?: string }) {
    const { store } = usePage<{ store: StoreShared }>().props;
    const count = bagCount(useBag());

    useEffect(() => {
        if (window.fbq) window.fbq('track', 'PageView');
    }, []);

    return (
        <div className="bg-background flex min-h-dvh flex-col">
            {/* announcement bar */}
            <div className="bg-plum-900 text-gold-300 py-1.5 text-center text-xs font-medium">الدفع عند الاستلام · شحن لكل محافظات مصر</div>

            <header className="bg-background/90 sticky top-0 z-40 border-b border-black/5 backdrop-blur-md">
                <div className="mx-auto grid h-16 max-w-6xl grid-cols-3 items-center px-4">
                    <Sheet>
                        <SheetTrigger className="justify-self-start -ms-2 grid size-11 place-items-center rounded-full text-plum-800 active:bg-plum-100" aria-label="القائمة">
                            <Menu className="size-6" />
                        </SheetTrigger>
                        <SheetContent side="right" className="bg-cream w-[85%] max-w-sm p-0">
                            <SheetTitle className="sr-only">القائمة</SheetTitle>
                            <div className="bg-plum-800 bg-pattern px-6 pt-10 pb-8">
                                <Logo light />
                                <p className="text-gold-300 font-display mt-3 text-center text-sm">{store.tagline}</p>
                            </div>
                            <nav className="flex flex-col p-3">
                                {[{ href: route('home'), name: 'الرئيسية' }, ...store.categories.map((c) => ({ href: route('category', c.slug), name: c.name })), { href: route('offers'), name: 'العروض والقطع الخاصة' }].map((l) => (
                                    <Link key={l.href} href={l.href} className="rounded-xl px-4 py-3.5 text-[17px] font-medium text-plum-900 active:bg-plum-100">
                                        {l.name}
                                    </Link>
                                ))}
                            </nav>
                            <div className="mt-auto flex gap-3 border-t border-black/5 p-6">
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
                        <Logo />
                    </Link>

                    <Link href={route('checkout')} className="relative -me-2 grid size-11 place-items-center justify-self-end rounded-full text-plum-800 active:bg-plum-100" aria-label={`الشنطة (${count})`}>
                        <ShoppingBag className="size-6" />
                        {count > 0 && (
                            <span className="bg-gold-500 absolute top-1 end-0.5 grid min-w-5 place-items-center rounded-full px-1 text-[11px] leading-5 font-bold text-white">{count}</span>
                        )}
                    </Link>
                </div>
            </header>

            <main className={cn('flex-1', className)}>{children}</main>

            <footer className="bg-plum-950 mt-16 text-white/80">
                <div className="mx-auto max-w-6xl px-5 py-10">
                    <div className="grid grid-cols-3 gap-3 text-center text-xs">
                        {[
                            { icon: Wallet, t: 'الدفع عند الاستلام' },
                            { icon: Truck, t: 'شحن لكل المحافظات' },
                            { icon: MessageCircle, t: 'متابعة على واتساب' },
                        ].map(({ icon: Icon, t }) => (
                            <div key={t} className="flex flex-col items-center gap-2">
                                <span className="text-gold-300 grid size-11 place-items-center rounded-full bg-white/5">
                                    <Icon className="size-5" />
                                </span>
                                {t}
                            </div>
                        ))}
                    </div>
                    <div className="mt-10 flex flex-col items-center gap-3 text-center">
                        <Logo light />
                        <p className="font-display text-gold-300">{store.tagline}</p>
                        <p className="max-w-xs text-sm text-white/60">خمارات ونقابات وكل ما يخص الزي الشرعي، بخامات مريحة وتصميمات راقية.</p>
                        {store.phone && (
                            <a href={`tel:${store.phone}`} className="mt-2 inline-flex items-center gap-2 text-sm" dir="ltr">
                                <Phone className="size-4" /> {store.phone}
                            </a>
                        )}
                    </div>
                    <p className="mt-8 text-center text-[11px] text-white/40">© {new Date().getFullYear()} سُمو للزي الشرعي</p>
                </div>
            </footer>

            {!hideWhatsApp && store.whatsapp && (
                <a
                    href={waLink(store.whatsapp, 'السلام عليكم، عندي استفسار')}
                    target="_blank"
                    rel="noopener"
                    aria-label="كلمينا على واتساب"
                    className="fixed bottom-5 left-4 z-30 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition active:scale-95"
                    style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
                >
                    <WhatsAppIcon className="size-7" />
                </a>
            )}
        </div>
    );
}
