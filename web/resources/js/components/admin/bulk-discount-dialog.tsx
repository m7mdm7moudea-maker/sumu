import { DiscountTypeToggle, DiscountType } from '@/components/admin/discount-type-toggle';
import { Field } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

const n = (v: number) => v.toLocaleString('ar-EG-u-nu-latn');

/** Applies one discount (fixed amount or %) to the selected orders. It REPLACES each order's current discount. */
export function BulkDiscountDialog({ open, onOpenChange, ids, onDone }: { open: boolean; onOpenChange: (open: boolean) => void; ids: number[]; onDone: () => void }) {
    const form = useForm<{ ids: number[]; type: DiscountType; value: string; reason: string }>({ ids, type: 'percent', value: '', reason: '' });
    const percent = form.data.type === 'percent';

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({ ...d, ids, value: d.value === '' ? 0 : Number(d.value) }));
        form.patch(route('admin.orders.bulk-discount'), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onDone();
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md" dir="rtl">
                <form onSubmit={submit} className="grid gap-4">
                    <DialogHeader className="text-start">
                        <DialogTitle>خصم على {n(ids.length)} طلب</DialogTitle>
                        <DialogDescription>
                            الخصم ده <b>بيحل محل</b> أي خصم موجود على كل طلب، والإجمالي بيتحسب من جديد. الطلبات المتحصّلة والملغية والمرتجع اللي وصل المخزن بتتخطّى.
                        </DialogDescription>
                    </DialogHeader>
                    <DiscountTypeToggle value={form.data.type} onChange={(type) => form.setData('type', type)} />
                    <Field label={percent ? 'نسبة الخصم (من 0 لـ 100)' : 'قيمة الخصم (ج.م) على كل طلب'} error={form.errors.value}>
                        <Input
                            inputMode="numeric"
                            value={form.data.value}
                            onChange={(e) => form.setData('value', e.target.value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D+/g, ''))}
                            className="h-11"
                            autoFocus
                        />
                    </Field>
                    <Field label="سبب الخصم (اختياري)" error={form.errors.reason}>
                        <Input value={form.data.reason} onChange={(e) => form.setData('reason', e.target.value)} maxLength={150} placeholder="مثال: عرض الجمعة" className="h-11" />
                    </Field>
                    {form.errors.ids && <p className="text-destructive text-xs">{form.errors.ids}</p>}
                    <DialogFooter className="gap-2 sm:flex-row-reverse sm:justify-start">
                        <Button type="submit" disabled={form.processing || form.data.value === ''} className="bg-plum-700 hover:bg-plum-800 h-11 text-white">
                            {form.processing ? 'جاري التطبيق…' : 'تطبيق الخصم'}
                        </Button>
                        <Button type="button" variant="outline" className="h-11" onClick={() => onOpenChange(false)}>
                            إلغاء
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
