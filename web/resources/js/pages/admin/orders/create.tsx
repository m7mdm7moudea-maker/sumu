import { OrderForm, OrderFormValues, Governorate, newLine } from '@/components/admin/order-form';
import { VariantOption } from '@/components/admin/order-variant-picker';
import AdminLayout from '@/layouts/admin-layout';

export default function OrderCreate({ governorates, variants }: { governorates: Governorate[]; variants: VariantOption[] }) {
    const initial: OrderFormValues = {
        name: '',
        phone: '',
        phone_alt: '',
        governorate_id: '',
        address: '',
        notes: '',
        payment_method: 'cod',
        source: 'messenger',
        discount: '',
        discount_type: 'amount',
        discount_reason: '',
        deposit: '',
        shipping_fee: '',
        shipping_company: '',
        items: [newLine()],
    };

    return (
        <AdminLayout title="طلب جديد" description="طلب جاي من ماسنجر أو التليفون." parents={[{ title: 'الطلبات', href: route('admin.orders.index', {}, false) }]}>
            <OrderForm
                mode="create"
                initial={initial}
                governorates={governorates}
                variants={variants}
                action={{ method: 'post', url: route('admin.orders.store') }}
                cancelHref={route('admin.orders.index')}
            />
        </AdminLayout>
    );
}
