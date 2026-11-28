import { Label } from '@/components/ui/label';

export const selectCls = 'border-input bg-background focus-visible:ring-ring h-11 w-full rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-hidden';

/** Label + control + hint, the frame every editor field uses. */
export function Wrap({ id, label, hint, children }: { id?: string; label: string; hint?: string; children: React.ReactNode }) {
    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id} className="text-[13px]">
                {label}
            </Label>
            {children}
            {hint && <p className="text-muted-foreground text-xs leading-relaxed">{hint}</p>}
        </div>
    );
}
