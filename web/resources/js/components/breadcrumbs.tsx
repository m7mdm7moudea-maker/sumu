import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { House } from 'lucide-react';
import { Fragment } from 'react';

const HOME = 'الرئيسية';

/**
 * Admin trail, always rooted at the dashboard home (a house icon to save room on phones).
 * Dashboard pages pass only the PARENT pages: the page's own name is its heading, so it isn't repeated up here.
 * Every entry that isn't the page you're on is a link. On phones only home + the last two show.
 */
export function Breadcrumbs({ breadcrumbs }: { breadcrumbs: BreadcrumbItemType[] }) {
    const { url } = usePage();
    const here = url.split(/[?#]/)[0];
    const items = breadcrumbs.filter((b) => b.title && b.title !== HOME);
    const trail: BreadcrumbItemType[] = [{ title: HOME, href: '/admin' }, ...items];

    const isHere = (href?: string) => !href || href === '#' || href.split(/[?#]/)[0] === here;

    return (
        <Breadcrumb>
            <BreadcrumbList className="flex-nowrap gap-1 sm:gap-1.5">
                {trail.map((item, index) => {
                    const isLast = index === trail.length - 1;
                    const hideOnPhone = index > 0 && index < trail.length - 2;
                    const current = isLast && isHere(item.href);
                    const label = index === 0 && !current ? <House className="size-4" aria-label={HOME} /> : item.title;
                    return (
                        <Fragment key={index}>
                            <BreadcrumbItem className={cn(hideOnPhone && 'max-sm:hidden', isLast ? 'min-w-0' : 'shrink-0')}>
                                {current ? (
                                    <BreadcrumbPage className="block truncate font-medium">{item.title}</BreadcrumbPage>
                                ) : (
                                    <BreadcrumbLink asChild>
                                        <Link href={item.href} className="inline-flex max-w-[12rem] items-center truncate" title={item.title}>
                                            {label}
                                        </Link>
                                    </BreadcrumbLink>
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
