import { Logo } from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { waLink } from '@/lib/store';
import { Link } from '@inertiajs/react';
import { Clock, Facebook, Globe, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import type { ChromeProps } from '../types';

export default function NoirFooter({ store }: ChromeProps) {
    const { t, locale, switchUrl } = useI18n();
    const shop = [...store.categories.map((c) => ({ href: route('category', c.slug), name: c.name })), { href: route('offers'), name: t('العروض والقطع الخاصة') }];
    const help = [
        { href: route('checkout'), name: t('الشنطة') },
        ...(store.whatsapp ? [{ href: waLink(store.whatsapp, t('السلام عليكم، عندي استفسار')), name: t('تواصلي معانا') }] : []),
        ...store.pages.map((p) => ({ href: route('store.page', p.slug), name: p.title })),
    ];
    const linkCls = 'text-[#C9C4BA] transition hover:text-[#E8D3A6] focus-visible:text-[#E8D3A6]';
    const chip = 'grid size-10 place-items-center rounded-[4px] border border-[#C9A45C]/40 text-[#E8D3A6]';

    return (
        <footer className="noir-night mt-24 bg-[#1A0A21] text-[#BCAAC2]">
            <div className="noir-hairline" />
            <div className="mx-auto max-w-4xl px-6 pt-14 pb-8">
                <div className="flex flex-col items-center text-center">
                    <Logo variant="stacked" className="h-32" />
                    <p className="font-ruqaa text-gold-gradient mt-5 text-[30px] leading-none">{store.tagline}</p>
                    <p className="mt-4 max-w-xs text-sm leading-relaxed">{store.footer.blurb}</p>
                </div>

                <div className="noir-hairline my-10" />

                <div className="mx-auto grid max-w-md grid-cols-2 gap-8 text-start">
                    <div>
                        <h3 className="noir-caps font-sans text-[12px] font-semibold text-[#C9A45C]">{t('تسوّقي')}</h3>
                        <ul className="mt-4 space-y-3 text-sm">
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
                        <h3 className="noir-caps font-sans text-[12px] font-semibold text-[#C9A45C]">{t('مساعدة')}</h3>
                        <ul className="mt-4 space-y-3 text-sm">
                            {help.map((l) => (
                                <li key={l.href}>
                                    <a href={l.href} className={linkCls}>
                                        {l.name}
                                    </a>
                                </li>
                            ))}
                            {store.phone && (
                                <li>
                                    <a href={`tel:${store.phone}`} className={`inline-flex items-center gap-2 ${linkCls}`} dir="ltr">
                                        <Phone className="size-3.5 text-[#C9A45C]" /> {store.phone}
                                    </a>
                                </li>
                            )}
                            {store.footer.email && (
                                <li>
                                    <a href={`mailto:${store.footer.email}`} className={`inline-flex items-center gap-2 ${linkCls}`} dir="ltr">
                                        <Mail className="size-3.5 text-[#C9A45C]" /> {store.footer.email}
                                    </a>
                                </li>
                            )}
                            {store.footer.address && (
                                <li className="flex items-start gap-2">
                                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#C9A45C]" /> <span>{store.footer.address}</span>
                                </li>
                            )}
                            {store.footer.hours && (
                                <li className="flex items-start gap-2">
                                    <Clock className="mt-0.5 size-3.5 shrink-0 text-[#C9A45C]" /> <span>{store.footer.hours}</span>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                <div className="mt-12 flex flex-col-reverse items-center gap-5 border-t border-[rgb(201_164_92/0.2)] pt-6 sm:flex-row sm:justify-between">
                    <p className="text-[11px] text-[#9E8AA6]">
                        © {new Date().getFullYear()} SUMU · {store.footer.copyright}
                    </p>
                    <div className="flex items-center gap-2">
                        <a
                            href={typeof window === 'undefined' ? '#' : switchUrl()}
                            hrefLang={locale === 'ar' ? 'en' : 'ar'}
                            className="inline-flex h-10 items-center gap-1.5 rounded-[4px] border border-[#C9A45C]/40 px-4 text-[13px] text-[#E8D3A6]"
                        >
                            <Globe className="size-4" /> {locale === 'ar' ? 'English' : 'العربية'}
                        </a>
                        {store.facebook && (
                            <a href={store.facebook} className={chip} aria-label="Facebook">
                                <Facebook className="size-4" />
                            </a>
                        )}
                        {store.instagram && (
                            <a href={store.instagram} className={chip} aria-label="Instagram">
                                <Instagram className="size-4" />
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </footer>
    );
}
