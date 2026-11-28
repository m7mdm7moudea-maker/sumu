import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ExternalLink, Package, ShoppingBag } from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { adminNewOrders } = usePage<SharedData>().props;

    const mainNavItems: NavItem[] = [
        { title: 'الطلبات', url: route('admin.orders.index', {}, false), icon: ShoppingBag, badge: adminNewOrders },
        { title: 'المنتجات', url: route('admin.products.index', {}, false), icon: Package },
    ];

    const footerNavItems: NavItem[] = [{ title: 'عرض المتجر', url: route('home'), icon: ExternalLink }];

    return (
        <Sidebar side="right" collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={route('admin.orders.index')} prefetch>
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
