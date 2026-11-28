import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Lightbox } from './lightbox';

/** Customer review screenshots bundled in public/media (review-1..6-800.webp). */
export const REVIEW_NUMBERS = [1, 2, 3, 4, 5, 6];
const reviewUrl = (n: number) => `/media/review-${n}-800.webp`;

/**
 * A review screenshot that opens all reviews full-screen (starting at this one) when tapped,
 * so customers can zoom into the messages. Used by every theme.
 */
export function ReviewShot({ n, className, imgClassName }: { n: number; className?: string; imgClassName?: string }) {
    const { t } = useI18n();
    const [open, setOpen] = useState<number | null>(null);
    return (
        <>
            <button type="button" onClick={() => setOpen(REVIEW_NUMBERS.indexOf(n))} className={cn('block cursor-zoom-in', className)} aria-label={t('تكبير الصورة')}>
                <img src={reviewUrl(n)} alt={t('رأي عميلة من سمو')} loading="lazy" decoding="async" className={cn('w-full', imgClassName)} />
            </button>
            <Lightbox images={REVIEW_NUMBERS.map((x) => ({ url: reviewUrl(x), alt: t('رأي عميلة من سمو') }))} index={open} onClose={() => setOpen(null)} />
        </>
    );
}
