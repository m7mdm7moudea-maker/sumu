import { Field } from '@/components/admin/field';
import { FormSection, SaveBar, textareaClass } from '@/components/admin/form-kit';
import AdminLayout from '@/layouts/admin-layout';
import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { ContactFields, type ContactDraft } from './contact-fields';

interface Props {
    governorates: { id: number; name: string }[];
}

/** Add a customer by hand (before her first order). Her orders later find her by phone. */
export default function CustomerCreate({ governorates }: Props) {
    const { data, setData, post, processing, errors, isDirty } = useForm<ContactDraft & { notes: string }>({
        name: '',
        phone: '',
        phone_alt: '',
        governorate_id: '',
        address: '',
        notes: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('admin.customers.store'));
    };

    return (
        <AdminLayout
            title="عميلة جديدة"
            description="أول طلب ليها بنفس الرقم هيتسجّل على صفحتها تلقائي."
            parents={[{ title: 'العملاء', href: route('admin.customers.index', {}, false) }]}
        >
            <form onSubmit={submit} className="grid gap-4">
                <FormSection>
                    <ContactFields data={data} setData={setData} errors={errors} governorates={governorates} autoFocus />
                    <Field label="ملاحظات (اختياري)" error={errors.notes}>
                        <textarea
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            rows={3}
                            maxLength={2000}
                            placeholder="مثلًا: بتحب المقاسات الكبيرة، جت من إعلان فيسبوك…"
                            className={textareaClass}
                        />
                    </Field>
                </FormSection>
                <SaveBar processing={processing} label="حفظ العميلة" dirty={isDirty} />
            </form>
        </AdminLayout>
    );
}
