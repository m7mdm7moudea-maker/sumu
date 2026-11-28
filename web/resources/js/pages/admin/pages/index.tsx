import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AdminLayout from '@/layouts/admin-layout';
import { Link, router } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';

interface Page {
    id: number;
    slug: string;
    title: string;
    title_en: string | null;
    is_published: boolean;
    sort: number;
}

export default function PagesIndex({ pages }: { pages: Page[] }) {
    const toggle = (p: Page) => router.patch(route('admin.pages.toggle', p.id), {}, { preserveScroll: true });
    const remove = (p: Page) => {
        if (confirm(`حذف صفحة "${p.title}"؟`)) router.delete(route('admin.pages.destroy', p.id), { preserveScroll: true });
    };

    return (
        <AdminLayout title="صفحات السياسات">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold">صفحات السياسات</h1>
                    <p className="text-muted-foreground text-xs">سياسات ومعلومات بتظهر في فوتر المتجر لما تتنشر.</p>
                </div>
                <Button asChild className="bg-plum-700 hover:bg-plum-800 text-white">
                    <Link href={route('admin.pages.create')}>
                        <Plus /> صفحة جديدة
                    </Link>
                </Button>
            </div>

            <ul className="grid gap-3">
                {pages.map((p) => (
                    <li key={p.id} className="bg-card grid gap-3 rounded-xl border p-3 shadow-xs">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold">{p.title}</span>
                                    <Badge variant={p.is_published ? 'default' : 'secondary'}>{p.is_published ? 'منشورة' : 'مسودة'}</Badge>
                                </div>
                                <p className="text-muted-foreground text-xs" dir="ltr">
                                    /page/{p.slug}
                                </p>
                            </div>
                            <div className="flex shrink-0 items-center">
                                <Button asChild size="icon" variant="ghost" aria-label="معاينة">
                                    <a href={route('store.page', p.slug)} target="_blank" rel="noopener">
                                        <ExternalLink />
                                    </a>
                                </Button>
                                <Button asChild size="icon" variant="ghost" aria-label="تعديل">
                                    <Link href={route('admin.pages.edit', p.id)}>
                                        <Pencil />
                                    </Link>
                                </Button>
                                <Button type="button" size="icon" variant="ghost" className="text-destructive" onClick={() => remove(p)} aria-label="حذف">
                                    <Trash2 />
                                </Button>
                            </div>
                        </div>
                        <Button type="button" variant="outline" className="min-h-11" onClick={() => toggle(p)}>
                            {p.is_published ? 'إلغاء النشر (رجوع لمسودة)' : 'نشر الصفحة'}
                        </Button>
                    </li>
                ))}
                {pages.length === 0 && <p className="text-muted-foreground text-sm">لا توجد صفحات بعد.</p>}
            </ul>
        </AdminLayout>
    );
}
