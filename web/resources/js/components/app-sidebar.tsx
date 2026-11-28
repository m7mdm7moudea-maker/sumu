import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { hasRoute, useCan } from '@/lib/permissions';
import { Contact, ExternalLink, Package, Settings2, ShoppingBag, Users } from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { adminNewOrders } = usePage<SharedData>().props;

    const { can } = useCan();

    // [route name, permission, item] — items appear only when the route exists and the user may use it
    const candidates: [string, string, Omit<NavItem, 'url'>][] = [
        ['admin.orders.index', 'orders.view', { title: 'الطلبات', icon: ShoppingBag, badge: adminNewOrders }],
        ['admin.customers.index', 'customers.view', { title: 'العملاء', icon: Contact }],
        ['admin.products.index', 'products.view', { title: 'المنتجات', icon: Package }],
        ['admin.users.index', 'users.manage', { title: 'المستخدمين والصلاحيات', icon: Users }],
        ['admin.settings.edit', 'settings.manage', { title: 'إعدادات المتجر', icon: Settings2 }],
    ];
    const mainNavItems: NavItem[] = candidates
        .filter(([name, perm]) => hasRoute(name) && can(perm))
        .map(([name, , item]) => ({ ...item, url: route(name, {}, false) }) as NavItem);

    const footerNavItems: NavItem[] = [{ title: 'عرض المتجر', url: route('home'), icon: ExternalLink }];

    return (
        <Sidebar side="right" collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={route('admin.home')} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
