import { GlobalSearch } from '@/components/admin/global-search';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { hasRoute, useCan } from '@/lib/permissions';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';

/** Sticky admin header: menu toggle + where you are, global search, and the one action staff use all day. */
export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    const { can } = useCan();
    const canSearch = hasRoute('admin.search') && (can('orders.view') || can('customers.view') || can('products.view'));

    return (
        <header className="border-sidebar-border/50 bg-background/90 sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b px-3 backdrop-blur md:h-16 md:px-4 md:rounded-t-xl">
            <SidebarTrigger className="size-10 shrink-0" aria-label="القائمة" />
            <div className="min-w-0 flex-1 overflow-hidden">
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
            {canSearch && <GlobalSearch />}
            {can('orders.create') && hasRoute('admin.orders.create') && (
                <Button asChild size="sm" className="bg-plum-700 hover:bg-plum-800 h-10 shrink-0 text-white max-sm:w-10 max-sm:px-0">
                    <Link href={route('admin.orders.create')} aria-label="طلب جديد">
                        <Plus /> <span className="max-sm:hidden">طلب جديد</span>
                    </Link>
                </Button>
            )}
        </header>
    );
}
