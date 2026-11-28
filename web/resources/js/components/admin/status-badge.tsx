import { STATUS_STYLES } from '@/lib/admin';
import { cn } from '@/lib/utils';

export function StatusBadge({ status, label }: { status: string; label: string }) {
    return (
        <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', STATUS_STYLES[status])}>
            {label}
        </span>
    );
}
