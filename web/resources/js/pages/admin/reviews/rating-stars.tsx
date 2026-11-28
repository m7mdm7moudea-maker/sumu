import { cn } from '@/lib/utils';
import { Star } from 'lucide-react';

/** Read-only stars for lists. */
export function RatingStars({ value, size = 'md', className }: { value: number; size?: 'sm' | 'md'; className?: string }) {
    return (
        <span className={cn('inline-flex gap-0.5', className)} role="img" aria-label={`${value} من 5`}>
            {[1, 2, 3, 4, 5].map((i) => (
                <Star
                    key={i}
                    aria-hidden
                    className={cn(size === 'sm' ? 'size-3.5' : 'size-5', i <= value ? 'fill-gold-400 text-gold-400' : 'text-muted-foreground/40')}
                />
            ))}
        </span>
    );
}

/** Tappable 1–5 stars (44px targets). Tapping the current value clears it. */
export function RatingPicker({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
    return (
        <div className="flex gap-1" role="radiogroup" aria-label="التقييم">
            {[1, 2, 3, 4, 5].map((i) => (
                <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={value === i}
                    aria-label={`${i} من 5`}
                    onClick={() => onChange(value === i ? null : i)}
                    className="focus-visible:ring-ring grid size-11 place-items-center rounded-lg focus-visible:ring-2 focus-visible:outline-hidden"
                >
                    <Star
                        className={cn('size-7 transition', value !== null && i <= value ? 'fill-gold-400 text-gold-400' : 'text-muted-foreground/40')}
                    />
                </button>
            ))}
        </div>
    );
}
