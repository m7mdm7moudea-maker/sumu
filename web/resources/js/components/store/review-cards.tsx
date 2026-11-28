import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { Quote, Star } from 'lucide-react';
import type { CSSProperties } from 'react';

/** A customer review as the storefront receives it (App\Models\Review::card, already localized). */
export interface ReviewData {
    id: number;
    kind: 'screenshot' | 'text';
    image: string | null;
    name: string | null;
    city: string | null;
    body: string | null;
    rating: number | null;
    product: { slug: string; name: string } | null;
}

/** Which design the card is dressed in; `plain` uses neutral tokens (product page, library sections). */
export type ReviewLook = 'royal' | 'edition' | 'noir' | 'plain';

/** The "pick images by hand" lists of the old sections, as screenshot reviews. */
export const manualShots = (images: { image: string }[]): ReviewData[] =>
    images
        .filter((x) => x.image)
        .map((x, i) => ({ id: -(i + 1), kind: 'screenshot', image: x.image, name: null, city: null, body: null, rating: null, product: null }));

const STAR_ON: Record<ReviewLook, string> = {
    royal: 'fill-gold-400 text-gold-400',
    plain: 'fill-gold-400 text-gold-400',
    edition: 'fill-[var(--ed-gold)] text-[var(--ed-gold)]',
    noir: 'fill-[var(--nx-gold)] text-[var(--nx-gold)]',
};
const STAR_OFF: Record<ReviewLook, string> = {
    royal: 'text-gold-300/50',
    plain: 'text-gold-300/50',
    edition: 'text-[var(--ed-line)]',
    noir: 'text-[var(--nx-line-mid)]',
};

export function Stars({ rating, look = 'royal', className }: { rating: number; look?: ReviewLook; className?: string }) {
    const { t } = useI18n();
    const r = Math.min(5, Math.max(1, Math.round(rating)));
    return (
        <div className={cn('flex gap-0.5', className)} role="img" aria-label={t('تقييم :n من 5', { n: r })}>
            {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} aria-hidden className={cn('size-4', n <= r ? STAR_ON[look] : STAR_OFF[look])} />
            ))}
        </div>
    );
}

const LOOK = {
    royal: {
        card: 'rounded-[22px] bg-white p-5 shadow-[0_20px_40px_-26px_rgba(42,14,49,.45)] ring-1 ring-gold-300/30',
        inner: '',
        quote: 'text-gold-300',
        body: 'text-plum-900',
        avatar: 'bg-plum-900 text-gold-300 font-display',
        name: 'text-plum-900',
        city: 'text-plum-700/70',
        foot: 'border-gold-300/40',
        link: 'text-plum-700',
    },
    edition: {
        card: 'rounded-2xl bg-[var(--ed-card)] p-6 shadow-[0_25px_50px_-25px_rgba(23,10,27,.55)]',
        inner: '',
        quote: 'text-[var(--ed-gold)]',
        body: 'font-display text-[var(--ed-ink)]',
        avatar: 'bg-[var(--ed-chip)] text-[var(--ed-paper)] font-display',
        name: 'text-[var(--ed-ink)]',
        city: 'text-[var(--ed-camel)]',
        foot: 'border-[var(--ed-line)]',
        link: 'text-[var(--ed-camel)]',
    },
    noir: {
        // gold hairline frame around a dark plum card, like the screenshots' frame
        card: 'rounded-[4px] border border-[var(--nx-gold)]/50 p-1.5',
        inner: 'rounded-[2px] border border-[var(--nx-line)] bg-[var(--nx-surface)] p-5',
        quote: 'text-[var(--nx-gold)]',
        body: 'text-[var(--nx-ink-soft)]',
        avatar: 'border border-[var(--nx-gold)]/60 text-[var(--nx-gold-text)] font-display',
        name: 'text-[var(--nx-ink)]',
        city: 'text-[var(--nx-muted)]',
        foot: 'border-[var(--nx-line)]',
        link: 'text-[var(--nx-gold-text)]',
    },
    plain: {
        card: 'rounded-[22px] bg-card p-5 ring-1 ring-black/8',
        inner: '',
        quote: 'text-gold-300',
        body: 'text-plum-900',
        avatar: 'bg-plum-900 text-gold-300 font-display',
        name: 'text-plum-900',
        city: 'text-muted-foreground',
        foot: 'border-black/8',
        link: 'text-plum-700',
    },
} as const;

/** A written review as an elegant quote card in the given design. The parent decides its width. */
export function TextReviewCard({
    review: r,
    look,
    className,
    style,
}: {
    review: ReviewData;
    look: ReviewLook;
    className?: string;
    style?: CSSProperties;
}) {
    const { t } = useI18n();
    const s = LOOK[look];
    const name = r.name?.trim() ?? '';
    return (
        <figure className={cn('flex flex-col', s.card, className)} style={style}>
            <div className={cn('flex flex-1 flex-col', s.inner)}>
                <div className="flex items-start justify-between gap-3">
                    {r.rating ? <Stars rating={r.rating} look={look} /> : <span />}
                    <Quote aria-hidden className={cn('size-7 shrink-0 -scale-x-100 opacity-70', s.quote)} />
                </div>
                <blockquote className={cn('mt-3 flex-1 text-[15px] leading-loose whitespace-pre-line', s.body)}>{r.body}</blockquote>
                <figcaption className={cn('mt-4 border-t pt-4', s.foot)}>
                    <div className="flex items-center gap-3">
                        {r.image ? (
                            <img src={r.image} alt="" loading="lazy" decoding="async" className="size-10 shrink-0 rounded-full object-cover" />
                        ) : (
                            <span aria-hidden className={cn('grid size-10 shrink-0 place-items-center rounded-full text-lg', s.avatar)}>
                                {name.charAt(0)}
                            </span>
                        )}
                        <span className="min-w-0 text-sm">
                            <span className={cn('block truncate font-semibold', s.name)}>{name}</span>
                            {r.city && <span className={cn('block truncate text-[12px]', s.city)}>{r.city}</span>}
                        </span>
                    </div>
                    {r.product && (
                        <Link
                            href={route('product', r.product.slug)}
                            className={cn('mt-3 inline-block text-[12px] font-semibold underline-offset-4 hover:underline', s.link)}
                        >
                            {t('عن :product', { product: r.product.name })}
                        </Link>
                    )}
                </figcaption>
            </div>
        </figure>
    );
}

/* ── shared by the designs' reviews sections (and the library testimonials) ── */

export type ReviewSource = 'dashboard' | 'manual';

/** Dashboard reviews or the section's own hand-picked images, as one list of reviews. */
export function pickReviews(source: ReviewSource | undefined, manual: ReviewData[], fromDashboard: ReviewData[] | undefined): ReviewData[] {
    return source === 'manual' ? manual : (fromDashboard ?? []);
}
