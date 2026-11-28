import { OrderForm, OrderFormValues, Governorate } from '@/components/admin/order-form';
import { VariantOption } from '@/components/admin/order-variant-picker';
import AdminLayout from '@/layouts/admin-layout';

interface Props {
    order: Omit<OrderFormValues, 'source' | 'items' | 'discount' | 'discount_type' | 'deposit' | 'shipping_fee'> & {
        id: number;
        invoice_no: number;
        discount: number;
        deposit: number;
        shipping_fee: number;
        items: { id: number; variant_id: number | null; qty: number; label: string; unit_price: number }[];
    };
    governorates: Governorate[];
    variants: VariantOption[];
    companies: string[];
}

export default function OrderEdit({ order, governorates, variants, companies }: Props) {
    const initial: OrderFormValues = {
        name: order.name,
        phone: order.phone,
        phone_alt: order.phone_alt,
        governorate_id: order.governorate_id,
        address: order.address,
        notes: order.notes,
        payment_method: order.payment_method,
        source: 'messenger',
        discount: String(order.discount),
        discount_type: 'amount',
        discount_reason: order.discount_reason,
        deposit: String(order.deposit),
        shipping_fee: String(order.shipping_fee),
        shipping_company: order.shipping_company,
        items: order.items.map((i) => ({ key: `e${i.id}`, id: i.id, variant_id: i.variant_id, qty: i.qty, price: i.unit_price, label: i.label })),
    };

    return (
        <AdminLayout
            title={`تعديل طلب #${order.invoice_no}`}
            breadcrumbs={[
                { title: 'الطلبات', href: route('admin.orders.index', {}, false) },
                { title: `#${order.invoice_no}`, href: route('admin.orders.show', order.id, false) },
                { title: 'تعديل', href: '#' },
            ]}
        >
            <h1 className="text-xl font-bold">تعديل طلب #{order.invoice_no}</h1>
            <OrderForm
                mode="edit"
                initial={initial}
                governorates={governorates}
                variants={variants}
                companies={companies}
                action={{ method: 'put', url: route('admin.orders.update', order.id) }}
                cancelHref={route('admin.orders.show', order.id)}
            />
        </AdminLayout>
    );
}
