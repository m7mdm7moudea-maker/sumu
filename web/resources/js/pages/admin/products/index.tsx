import { Badge } from '@/components/ui/badge';
import AdminLayout from '@/layouts/admin-layout';
import { money } from '@/lib/admin';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ImageOff } from 'lucide-react';

interface Variant {
    id: number;
    color: string;
    color_hex: string | null;
    stock: number | null;
    is_active: boolean;
}

interface Product {
    id: number;
    name: string;
    category: string | null;
    price: number;
    is_active: boolean;
    is_offer: boolean;
    image: string | null;
    variants: Variant[];
}

export default function ProductsIndex({ products }: { products: Product[] }) {
    return (
        <AdminLayout title="المنتجات">
            <h1 className="text-xl font-bold">المنتجات</h1>
            <ul className="grid gap-3">
                {products.map((p) => (
                    <li key={p.id}>
                        <Link href={route('admin.products.edit', p.id)} className="bg-card flex items-center gap-3 rounded-xl border p-3 shadow-xs">
                            {p.image ? (
                                <img src={p.image} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
                            ) : (
                                <div className="bg-muted text-muted-foreground flex size-16 shrink-0 items-center justify-center rounded-lg">
                                    <ImageOff className="size-5" />
                                </div>
                            )}
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <p className="truncate font-semibold">{p.name}</p>
                                    {!p.is_active && <Badge variant="secondary">مخفي</Badge>}
                                    {p.is_offer && <Badge>عرض</Badge>}
                                </div>
                                <p className="text-muted-foreground text-xs">
                                    {p.category} · {money(p.price)}
                                </p>
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                    {p.variants.map((v) => (
                                        <span
                                            key={v.id}
                                            title={v.color}
                                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${v.is_active ? '' : 'opacity-40'}`}
                                        >
                                            <span className="size-3 rounded-full border" style={{ backgroundColor: v.color_hex ?? '#ccc' }} />
                                            {v.stock === null ? '∞' : v.stock.toLocaleString('ar-EG-u-nu-latn')}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <ChevronLeft className="text-muted-foreground size-5 shrink-0" />
                        </Link>
                    </li>
                ))}
            </ul>
        </AdminLayout>
    );
}
