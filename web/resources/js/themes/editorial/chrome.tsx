import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useI18n } from '@/lib/i18n';
import { waLink } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { Globe } from 'lucide-react';
import type { ChromeProps } from '../types';
import { EditorialLogo } from './parts';

function Lang({ className }: { className?: string }) {
    const { locale, switchUrl } = useI18n();
    return (
        <a
            href={typeof window === 'undefined' ? '#' : switchUrl()}
            hrefLang={locale === 'ar' ? 'en' : 'ar'}
            className={cn('ed-label inline-flex items-center gap-2 px-1 py-3', className)}
        >
            <Globe className="size-3.5" strokeWidth={1.5} aria-hidden />
            {locale === 'ar' ? 'English' : 'العربية'}
        </a>
    );
}

export function EditorialHeader({ store, overlay, scrolled, bagCount }: ChromeProps) {
    const { t, isRtl } = useI18n();
    const light = overlay && !scrolled;
    const nav = [...store.categories.map((c) => ({ href: route('category', c.slug), name: c.name })), { href: route('offers'), name: t('العروض والقطع الخاصة') }];

    return (
        <header
            className={cn(
                'top-0 z-40 transition-colors duration-300',
                overlay ? 'fixed inset-x-0' : 'sticky',
                light ? 'bg-gradient-to-b from-black/30 to-transparent text-white' : 'border-b border-black/10 bg-white text-[#111]',
            )}
        >
            <div className="mx-auto grid h-14 max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-4 md:px-6">
                <div className="justify-self-start">
                    <Sheet>
                        <SheetTrigger className="-ms-2 grid size-11 place-items-center" aria-label={t('القائمة')}>
                            <svg width="22" height="12" viewBox="0 0 22 12" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
                                <path d="M0 1h22M0 11h22" />
                            </svg>
                        </SheetTrigger>
                        <SheetContent side={isRtl ? 'right' : 'left'} className="flex w-[88%] max-w-sm flex-col gap-0 border-0 bg-white p-0 text-[#111]">
                            <SheetTitle className="sr-only">{t('القائمة')}</SheetTitle>
                            <div className="px-6 pt-8 pb-6">
                                <EditorialLogo />
                            </div>
                            <nav className="flex flex-col border-t border-black/10 px-6 py-4">
                                {[{ href: route('home'), name: t('الرئيسية') }, ...nav].map((l) => (
                                    <SheetClose asChild key={l.href}>
                                        <Link href={l.href} className="ed-hl ed-menu py-3.5">
                                            {l.name}
                                        </Link>
                                    </SheetClose>
                                ))}
                            </nav>
                            <div className="mt-auto flex items-center justify-between border-t border-black/10 px-6 py-4">
                                <Lang className="-ms-1" />
                                <div className="flex gap-5">
                                    {store.whatsapp && (
                                        <a className="ed-label" href={waLink(store.whatsapp, t('السلام عليكم، عندي استفسار'))}>
                                            WhatsApp
                                        </a>
                                    )}
                                    {store.instagram && (
                                        <a className="ed-label" href={store.instagram}>
                                            Instagram
                                        </a>
                                    )}
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>

                <Link href={route('home')} aria-label={t('سُمو - الرئيسية')} className="justify-self-center">
                    <EditorialLogo light={light} />
                </Link>

                <div className="flex items-center gap-3 justify-self-end md:gap-5">
                    <Link href={route('checkout')} className="ed-label inline-block py-3" aria-label={t('الشنطة (:count)', { count: bagCount })}>
                        {t('الشنطة (:count)', { count: bagCount })}
                    </Link>
                </div>
            </div>
        </header>
    );
}

type FootLink = { href: string; name: string; external?: boolean };

function Col({ title, items }: { title: string; items: FootLink[] }) {
    return (
        <div>
            <h3 className="ed-label text-muted-foreground">{title}</h3>
            <ul className="mt-4 space-y-3">
                {items.map((l) => (
                    <li key={l.href}>
                        {l.external ? (
                            <a href={l.href} className="ed-label ed-foot">
                                {l.name}
                            </a>
                        ) : (
                            <Link href={l.href} className="ed-label ed-foot">
                                {l.name}
                            </Link>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function EditorialFooter({ store }: ChromeProps) {
    const { t } = useI18n();
    const shop: FootLink[] = [...store.categories.map((c) => ({ href: route('category', c.slug), name: c.name })), { href: route('offers'), name: t('العروض') }];
    const help: FootLink[] = [
        { href: route('checkout'), name: t('الشنطة') },
        ...(store.whatsapp ? [{ href: waLink(store.whatsapp, t('السلام عليكم، عندي استفسار')), name: t('تواصلي معانا'), external: true }] : []),
        ...(store.phone ? [{ href: `tel:${store.phone}`, name: store.phone, external: true }] : []),
    ];
    const follow: FootLink[] = [
        ...(store.instagram ? [{ href: store.instagram, name: 'Instagram', external: true }] : []),
        ...(store.facebook ? [{ href: store.facebook, name: 'Facebook', external: true }] : []),
    ];

    return (
        <footer className="relative border-t border-black/15 bg-white text-[#111]">
            <div className="mx-auto max-w-[1600px] px-4 pt-12 pb-8 md:px-6">
                <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
                    <div className="col-span-2 md:col-span-1">
                        <EditorialLogo />
                        <p className="ed-desc mt-4 max-w-xs text-black/60">{t('خمارات ونقابات وكل ما يخص الزي الشرعي، بخامات مريحة وتصميمات راقية.')}</p>
                    </div>
                    <Col title={t('تسوّقي')} items={shop} />
                    <Col title={t('مساعدة')} items={help} />
                    {follow.length > 0 && <Col title={t('تابعينا')} items={follow} />}
                </div>
                <div className="mt-12 flex flex-col-reverse items-start justify-between gap-4 border-t border-black/10 pt-5 sm:flex-row sm:items-center">
                    <p className="ed-label text-muted-foreground">
                        © {new Date().getFullYear()} SUMU · {t('كل الحقوق محفوظة')}
                    </p>
                    <Lang className="-ms-1" />
                </div>
            </div>
        </footer>
    );
}
