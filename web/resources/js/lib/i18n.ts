import { usePage } from '@inertiajs/react';

/**
 * Translation helper. UI strings are written in Arabic and used as the key;
 * lang/en.json maps them to English. Missing keys fall back to the Arabic text.
 * Placeholders use Laravel's ":name" syntax: t('متبقي :count قطع', { count: 3 }).
 */
export type Locale = 'ar' | 'en';

interface I18nProps {
    locale: Locale;
    translations: Record<string, string>;
    [key: string]: unknown;
}

export function useI18n() {
    const { locale, translations } = usePage<I18nProps>().props;

    const t = (key: string, params?: Record<string, string | number>) => {
        let s = (locale === 'en' && translations?.[key]) || key;
        if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`:${k}`, String(v));
        return s;
    };

    const isRtl = locale === 'ar';
    const nf = new Intl.NumberFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-EG');
    const money = (n: number) => (locale === 'ar' ? `${nf.format(n)} ج.م` : `EGP ${nf.format(n)}`);

    /** URL of the current page in the other language. */
    const switchUrl = () => {
        const url = new URL(window.location.href);
        url.searchParams.set('lang', locale === 'ar' ? 'en' : 'ar');
        return url.pathname + url.search;
    };

    return { t, locale, isRtl, money, switchUrl };
}
