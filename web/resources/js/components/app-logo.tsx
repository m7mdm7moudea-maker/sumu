import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import AppLogoIcon from './app-logo-icon';

/**
 * Sidebar identity: the gold mark on a plum tile (the brand pairing) + the store name.
 * Collapsed to icons, only the tile stays. The name line is where a site switcher goes once the second site exists.
 */
export default function AppLogo() {
    const { store } = usePage<SharedData & { store?: { name?: string } }>().props;
    return (
        <>
            <div className="from-plum-800 to-plum-950 ring-gold-400/40 flex aspect-square size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b shadow-sm ring-1 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:rounded-lg">
                <AppLogoIcon className="h-9 w-auto group-data-[collapsible=icon]:h-6" />
            </div>
            <div className="grid flex-1 gap-0.5 text-start leading-none">
                <span className="flex items-baseline gap-1.5 truncate">
                    <span className="font-display text-plum-800 dark:text-gold-300 text-lg font-bold">{store?.name ?? 'سُمو'}</span>
                    <span className="font-brand text-gold-600 text-[10px] tracking-[0.25em]">SUMU</span>
                </span>
                <span className="text-muted-foreground truncate text-xs">لوحة الإدارة</span>
            </div>
        </>
    );
}
