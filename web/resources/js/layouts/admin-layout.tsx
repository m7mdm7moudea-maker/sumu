import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';

/**
 * Admin page frame. Lists and the home page pass `wide` (tables need room on desktop);
 * forms keep the narrow reading width.
 */
export default function AdminLayout({ title, breadcrumbs = [], wide = false, children }: { title: string; breadcrumbs?: BreadcrumbItem[]; wide?: boolean; children: React.ReactNode }) {
    const { flash } = usePage<SharedData>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs.length ? breadcrumbs : [{ title, href: '' }]}>
            <Head title={title} />
            <div className={cn('mx-auto flex w-full flex-1 flex-col gap-4 p-4 md:p-6', wide ? 'max-w-6xl' : 'max-w-3xl')}>
                {flash?.success && (
                    <div role="status" className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                        <CheckCircle2 className="size-4 shrink-0" />
                        {flash.success}
                    </div>
                )}
                {children}
            </div>
        </AppLayout>
    );
}
