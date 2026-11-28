import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Link } from '@inertiajs/react';
import { House } from 'lucide-react';
import { Fragment } from 'react';

const HOME = 'الرئيسية';

/**
 * Admin trail, always rooted at the dashboard home (drawn as a house icon to save room on phones).
 * On phones only home, the parent and the current page show; links navigate with Inertia (no full reload).
 */
export function Breadcrumbs({ breadcrumbs }: { breadcrumbs: BreadcrumbItemType[] }) {
    const items = breadcrumbs.filter((b) => b.title);
    const isHome = items.length === 1 && items[0].title === HOME;
    const trail: BreadcrumbItemType[] = isHome ? items : [{ title: HOME, href: '/admin' }, ...items.filter((b) => b.title !== HOME)];
    if (trail.length === 0) return null;

    return (
        <Breadcrumb>
            <BreadcrumbList className="flex-nowrap gap-1 sm:gap-1.5">
                {trail.map((item, index) => {
                    const isLast = index === trail.length - 1;
                    const isFirst = index === 0;
                    // phones: keep home + the last two
                    const hideOnPhone = !isFirst && index < trail.length - 2;
                    const usable = !isLast && item.href && item.href !== '#';
                    const label = isFirst && !isLast ? <House className="size-4" aria-label={HOME} /> : item.title;
                    return (
                        <Fragment key={index}>
                            <BreadcrumbItem className={cn(hideOnPhone && 'max-sm:hidden', isLast ? 'min-w-0' : 'shrink-0')}>
                                {isLast ? (
                                    <BreadcrumbPage className="block truncate font-medium">{item.title}</BreadcrumbPage>
                                ) : usable ? (
                                    <BreadcrumbLink asChild>
                                        <Link href={item.href} className="inline-flex max-w-[9rem] items-center truncate" title={item.title}>
                                            {label}
                                        </Link>
                                    </BreadcrumbLink>
                                ) : (
                                    <span className="inline-flex max-w-[9rem] items-center truncate">{label}</span>
                                )}
                            </BreadcrumbItem>
                            {!isLast && <BreadcrumbSeparator className={cn('rtl:[&>svg]:rotate-180', hideOnPhone && 'max-sm:hidden')} />}
                        </Fragment>
                    );
                })}
            </BreadcrumbList>
        </Breadcrumb>
    );
}
