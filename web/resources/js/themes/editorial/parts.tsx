import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

/** Brand mark + SUMU wordmark in a wide-tracked classic serif. `light` = white (over a hero), otherwise black. */
export function EditorialLogo({ light, className }: { light?: boolean; className?: string }) {
    return (
        <span className={cn('inline-flex items-center gap-2.5', className)} dir="ltr">
            <img src="/media/logo-white.png" alt="" className={cn('h-7 w-auto', !light && 'brightness-0')} />
            <span className="font-brand pt-0.5 text-[18px] font-semibold tracking-[0.42em]">SUMU</span>
        </span>
    );
}

/** Small uppercase text link used for "SHOP", "VIEW ALL" etc. */
export function TextLink({ href, children, className, stretch }: { href: string; children: ReactNode; className?: string; stretch?: boolean }) {
    return (
        <Link href={href} className={cn('ed-label ed-link inline-block', stretch && 'after:absolute after:inset-0', className)}>
            {children}
        </Link>
    );
}

/** Full-screen sticky banner: stacks over the previous one while scrolling. */
export function Banner({
    image,
    alt,
    title,
    text,
    href,
    cta,
    eager,
    position = '50% 30%',
}: {
    image: string; // base name without size, e.g. "hero"
    alt: string;
    title: string;
    text?: string;
    href: string;
    cta: string;
    eager?: boolean;
    position?: string;
}) {
    const src = (w: 700 | 1400) => `/media/${image}-${w}.webp`;
    return (
        <section className="sticky top-0 isolate flex h-[100svh] items-end overflow-hidden bg-[#111] text-white">
            <img
                src={src(700)}
                srcSet={`${src(700)} 700w, ${src(1400)} 1400w`}
                sizes="100vw"
                alt={alt}
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
                {...(eager ? { fetchPriority: 'high' as const } : {})}
                className="absolute inset-0 -z-10 h-full w-full object-cover"
                style={{ objectPosition: position }}
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/55 via-black/5 to-black/10" />
            <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center px-6 pb-[max(6rem,env(safe-area-inset-bottom))] text-center">
                <h2 className="ed-hl">{title}</h2>
                {text && <p className="ed-desc mt-3 max-w-md">{text}</p>}
                <TextLink href={href} stretch className="mt-6 text-white">
                    {cta}
                </TextLink>
            </div>
        </section>
    );
}
