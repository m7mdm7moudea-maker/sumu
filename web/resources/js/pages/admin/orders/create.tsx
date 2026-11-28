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
        <AdminLayout
            title="طلب جديد"
            breadcrumbs={[
                { title: 'الطلبات', href: route('admin.orders.index', {}, false) },
                { title: 'طلب جديد', href: '#' },
            ]}
        >
            <h1 className="text-xl font-bold">طلب جديد (ماسنجر / تليفون)</h1>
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
