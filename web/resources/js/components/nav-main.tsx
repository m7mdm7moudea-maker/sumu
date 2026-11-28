import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

const isActive = (current: string, url: string, exact?: boolean) => {
    const path = current.split('?')[0];
    return exact ? path === url || path === `${url}/` : path === url || path.startsWith(`${url}/`);
};

export function NavMain({ items = [], label }: { items: NavItem[]; label?: string }) {
    const page = usePage();
    const { isMobile, setOpenMobile } = useSidebar();
    if (items.length === 0) return null;

    return (
        <SidebarGroup className="px-2 py-1">
            {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild isActive={isActive(page.url, item.url, item.exact)} tooltip={item.title}>
                            {/* close the drawer on phones after picking a page */}
                            <Link href={item.url} prefetch onClick={() => isMobile && setOpenMobile(false)}>
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                        {!!item.badge && <SidebarMenuBadge className="bg-gold-500 rounded-full text-white">{item.badge}</SidebarMenuBadge>}
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
