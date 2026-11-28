import { useI18n } from '@/lib/i18n';
import { SmartLink } from '@/content/helpers';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

export function Eyebrow({ children, light }: { children: ReactNode; light?: boolean }) {
    return (
        <span className={`inline-flex items-center gap-2 text-[12px] font-semibold tracking-wide ${light ? 'text-gold-300' : 'text-gold-600'}`}>
            <span className="h-px w-6 bg-current opacity-60" />
            {children}
        </span>
    );
}

export function Head2({ eyebrow, title, href, linkText, center }: { eyebrow?: string; title?: string; href?: string; linkText?: string; center?: boolean }) {
    const { t } = useI18n();
    if (!eyebrow && !title) return null;
    return (
        <div className={`mb-6 flex items-end gap-4 ${center ? 'justify-center text-center' : 'justify-between'}`}>
            <div>
                {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
                {title && <h2 className="font-display mt-2 text-[28px] leading-tight font-bold text-plum-900">{title}</h2>}
            </div>
            {href && (
                <SmartLink
                    href={href}
                    className="focus-visible:outline-gold-500 inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-plum-700 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                    {linkText ?? t('عرض الكل')} <ArrowLeft className="size-4 ltr:rotate-180" />
                </SmartLink>
            )}
        </div>
    );
}

export const headFields = [
    { kind: 'text', key: 'eyebrow', label: 'العنوان الصغير' },
    { kind: 'text', key: 'title', label: 'العنوان' },
] as const;

export const btnPrimary =
    'focus-visible:outline-gold-500 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-plum-900 px-7 text-[15px] font-bold text-gold-300 transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2';
