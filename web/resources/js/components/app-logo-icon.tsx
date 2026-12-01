import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

/** The Sumu gold mark (the header logo from store settings, so a logo change in the dashboard shows here too). */
export default function AppLogoIcon({ className }: { className?: string }) {
    const { store } = usePage<SharedData & { store?: { logos?: { header?: string } } }>().props;
    return <img src={store?.logos?.header ?? '/media/logo-gold.png'} alt="" aria-hidden className={cn('object-contain', className)} draggable={false} />;
}
