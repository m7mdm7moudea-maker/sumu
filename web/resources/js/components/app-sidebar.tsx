import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { hasRoute, useCan } from '@/lib/permissions';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Contact, ExternalLink, FileText, Layers, LayoutDashboard, MessageSquareQuote, Package, PanelsTopLeft, Settings2, ShoppingBag, Users } from 'lucide-react';
import AppLogo from './app-logo';

type Candidate = [route: string, permission: string | string[], item: Omit<NavItem, 'url'>];

/**
 * Grouped navigation. Each item appears only when its route exists and the user may use it,
 * so new areas (offers, content, a second site…) slot in as new groups/rows here.
 */
export function AppSidebar() {
    const { adminNewOrders } = usePage<SharedData>().props;
    const { can } = useCan();

    const groups: [label: string | undefined, Candidate[]][] = [
        [undefined, [['admin.home', ['orders.view', 'reports.view'], { title: 'الرئيسية', icon: LayoutDashboard, exact: true }]]],
        [
            'المبيعات',
            [
                ['admin.orders.index', 'orders.view', { title: 'الطلبات', icon: ShoppingBag, badge: adminNewOrders }],
                ['admin.customers.index', 'customers.view', { title: 'العملاء', icon: Contact }],
            ],
        ],
        [
            'الكتالوج',
            [
                ['admin.products.index', 'products.view', { title: 'المنتجات', icon: Package }],
                ['admin.categories.index', 'products.view', { title: 'الأقسام', icon: Layers }],
            ],
        ],
        [
            'الموقع',
            [
                ['admin.content.index', 'content.manage', { title: 'محتوى الموقع', icon: PanelsTopLeft }],
                ['admin.pages.index', 'content.manage', { title: 'صفحات السياسات', icon: FileText }],
                ['admin.reviews.index', 'content.manage', { title: 'آراء العميلات', icon: MessageSquareQuote }],
            ],
        ],
        [
            'الإدارة',
            [
                ['admin.users.index', 'users.manage', { title: 'المستخدمين والصلاحيات', icon: Users }],
                ['admin.settings.edit', 'settings.manage', { title: 'إعدادات المتجر', icon: Settings2 }],
            ],
        ],
    ];

    const allowed = (perm: string | string[]) => (Array.isArray(perm) ? perm.some(can) : can(perm));
    const build = (items: Candidate[]): NavItem[] =>
        items
            .filter(([name, perm]) => hasRoute(name) && allowed(perm))
            .map(([name, , item]) => ({ ...item, url: route(name, {}, false) }) as NavItem);

    const footerNavItems: NavItem[] = [{ title: 'عرض المتجر', url: route('home'), icon: ExternalLink }];

    return (
        <Sidebar side="right" collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="h-16 gap-3 hover:bg-transparent active:bg-transparent group-data-[collapsible=icon]:h-8">
                            <Link href={route('admin.home')} prefetch aria-label="لوحة إدارة سُمو — الرئيسية">
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {groups.map(([label, items], i) => (
                    <NavMain key={label ?? i} label={label} items={build(items)} />
                ))}
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
