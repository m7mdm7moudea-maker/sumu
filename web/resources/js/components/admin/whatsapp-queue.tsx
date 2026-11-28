import { Button } from '@/components/ui/button';
import { Check, Send, X } from 'lucide-react';
import { useState } from 'react';

export interface WhatsAppQueueItem {
    id: number;
    invoice_no: number;
    name: string;
    url: string;
    message: string;
}

/**
 * After a bulk status change: one ready-message button per changed order. The admin taps them one by one
 * (WhatsApp opens each time); a tapped row turns green so nobody gets the message twice.
 */
export function WhatsAppQueue({ items, onDismiss }: { items: WhatsAppQueueItem[]; onDismiss: () => void }) {
    const [sent, setSent] = useState<Set<number>>(new Set());
    if (items.length === 0) return null;

    return (
        <section className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-emerald-950" aria-label="رسائل واتساب الجاهزة">
            <div className="flex items-start justify-between gap-2">
                <div>
                    <h2 className="text-sm font-semibold">ابعتي رسالة الحالة للعميلات</h2>
                    <p className="text-xs opacity-80">
                        اضغطي على كل زرار هيفتح واتساب برسالة جاهزة ({sent.size.toLocaleString('ar-EG-u-nu-latn')} من {items.length.toLocaleString('ar-EG-u-nu-latn')}).
                    </p>
                </div>
                <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0" onClick={onDismiss} aria-label="إخفاء">
                    <X />
                </Button>
            </div>
            <ul className="mt-2 grid gap-1.5">
                {items.map((o) => {
                    const done = sent.has(o.id);
                    return (
                        <li key={o.id} className="flex items-center gap-2 rounded-lg bg-white/70 px-3 py-2">
                            <div className="min-w-0 flex-1 text-sm">
                                <p className="truncate font-medium">{o.name}</p>
                                <p className="text-xs opacity-70">#{o.invoice_no}</p>
                            </div>
                            <Button asChild size="sm" variant={done ? 'outline' : 'default'} className={done ? 'text-emerald-700' : 'bg-[#25D366] text-white hover:bg-[#1fb957]'}>
                                <a href={o.url} target="_blank" rel="noopener noreferrer" onClick={() => setSent((s) => new Set(s).add(o.id))}>
                                    {done ? <Check /> : <Send />} {done ? 'اتبعتت' : 'ابعتي'}
                                </a>
                            </Button>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
