import { cn } from '@/lib/utils';
import { useId } from 'react';

interface Props {
    image?: string | null;
    hex?: string | null;
    alt: string;
    kind?: 'khimar' | 'dress';
    className?: string;
    eager?: boolean;
}

/**
 * Product image, or — until real photos arrive — an elegant silhouette tinted with the
 * selected color so customers still see every color option. No face (brand convention).
 */
export function ProductVisual({ image, hex, alt, kind = 'khimar', className, eager }: Props) {
    const id = useId().replace(/:/g, '');

    if (image) {
        return (
            <img
                src={image}
                alt={alt}
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
                className={cn('h-full w-full object-cover', className)}
            />
        );
    }

    const fill = hex ?? '#7A4585';
    const body =
        kind === 'dress'
            ? 'M150 52c-27 0-46 22-46 50 0 22-4 38-20 58-18 23-26 52-30 88l-14 150h220l-14-150c-4-36-12-65-30-88-16-20-20-36-20-58 0-28-19-50-46-50z'
            : 'M150 58c-30 0-50 25-50 56 0 26-6 46-30 84-26 42-38 100-42 172h244c-4-72-16-130-42-172-24-38-30-58-30-84 0-31-20-56-50-56z';

    return (
        <svg viewBox="0 0 300 400" role="img" aria-label={alt} className={cn('h-full w-full', className)} preserveAspectRatio="xMidYMid slice">
            <defs>
                <linearGradient id={`bg${id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" style={{ stopColor: "var(--color-cream)" }} />
                    <stop offset="1" style={{ stopColor: "var(--color-plum-100)" }} />
                </linearGradient>
                <linearGradient id={`sheen${id}`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#000" stopOpacity="0.18" />
                    <stop offset="0.45" stopColor="#fff" stopOpacity="0.16" />
                    <stop offset="1" stopColor="#000" stopOpacity="0.22" />
                </linearGradient>
            </defs>
            <rect width="300" height="400" fill={`url(#bg${id})`} />
            <circle cx="150" cy="190" r="128" fill="#B8923F" opacity="0.07" />
            <path d={body} fill={fill} stroke="rgba(35,26,37,.12)" strokeWidth="1.5" />
            <path d={body} fill={`url(#sheen${id})`} />
            <ellipse cx="150" cy="112" rx="24" ry="30" style={{ fill: "var(--color-cream)" }} opacity="0.92" />
            <path d="M118 150q32 26 64 0" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="2" />
        </svg>
    );
}
