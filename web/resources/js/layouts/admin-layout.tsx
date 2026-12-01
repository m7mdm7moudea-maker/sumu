import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { type ReactNode } from 'react';

/**
 * Admin page frame (docs/ADMIN-PATTERNS.md → "إطار الصفحة"). Every page gets the same head:
 *  - the top bar shows only the PARENT pages (`parents`) as links back,
 *  - the page's own name is said once, here, as its heading (`title`), with `description` under it
 *    and the page's main buttons (`actions`) beside it.
 * No page draws its own <h1> or "← back" link.
 * Every page uses the full working width (up to 7xl); forms fill it with two columns of cards from `lg` (form-kit `formGrid`).
 */
export default function AdminLayout({
    title,
    heading,
    description,
    actions,
    parents = [],
    children,
}: {
    /** Browser tab + heading. */
    title: string;
    /** A richer heading when the text alone isn't enough (e.g. a name + a status badge). */
    heading?: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    parents?: BreadcrumbItem[];
    children: ReactNode;
}) {
    const { flash } = usePage<SharedData>().props;

    return (
        <AppLayout breadcrumbs={parents}>
            <Head title={title} />
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 p-4 md:px-6 md:py-5">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                    <div className="min-w-0 flex-1">
                        {heading ?? <h1 className="text-xl font-bold md:text-2xl">{title}</h1>}
                        {description && <div className="text-muted-foreground mt-1 text-sm leading-relaxed">{description}</div>}
                    </div>
                    {actions && <div className="flex max-w-full flex-wrap items-center gap-2">{actions}</div>}
                </div>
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
