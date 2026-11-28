import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import AppLogoIcon from './app-logo-icon';

/** Store mark + name. The name line is where a site switcher goes once the second site exists. */
export default function AppLogo() {
    const { store } = usePage<SharedData & { store?: { name?: string } }>().props;
    return (
        <>
            <div className="bg-plum-700 text-gold-400 flex aspect-square size-8 items-center justify-center rounded-md">
                <AppLogoIcon className="size-5 fill-current" />
            </div>
            <div className="ms-1 me-1 grid flex-1 text-start text-sm leading-tight">
                <span className="truncate font-semibold">{store?.name ?? 'سُمو'}</span>
                <span className="text-muted-foreground truncate text-xs">لوحة الإدارة</span>
            </div>
        </>
    );
}
