import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { ReactNode } from 'react';

/** Sticky action bar shown while rows are selected. */
export function BulkBar({ count, noun, onClear, children }: { count: number; noun: string; onClear: () => void; children: ReactNode }) {
    if (count === 0) return null;
    return (
        <div className="bg-background/95 sticky bottom-0 z-20 -mx-4 grid gap-2 border-t px-4 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] backdrop-blur md:mx-0 md:rounded-xl md:border">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium">
                    تم تحديد {count.toLocaleString('ar-EG-u-nu-latn')} {noun}
                </p>
                <Button type="button" variant="ghost" size="sm" onClick={onClear}>
                    <X /> إلغاء التحديد
                </Button>
            </div>
            <div className="flex flex-wrap gap-2">{children}</div>
        </div>
    );
}
