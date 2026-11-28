import { cn } from '@/lib/utils';

export type DiscountType = 'amount' | 'percent';

/** مبلغ / نسبة % switch shared by the order form and the bulk-discount dialog. */
export function DiscountTypeToggle({ value, onChange }: { value: DiscountType; onChange: (v: DiscountType) => void }) {
    return (
        <div role="group" aria-label="نوع الخصم" className="bg-muted grid grid-cols-2 gap-1 rounded-lg p-1">
            {(
                [
                    ['amount', 'مبلغ ج.م'],
                    ['percent', 'نسبة %'],
                ] as const
            ).map(([type, label]) => (
                <button
                    key={type}
                    type="button"
                    aria-pressed={value === type}
                    onClick={() => onChange(type)}
                    className={cn('h-9 rounded-md px-3 text-sm font-medium transition', value === type ? 'bg-background shadow-xs' : 'text-muted-foreground')}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}
