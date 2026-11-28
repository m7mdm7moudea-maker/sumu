import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface LightboxImage {
    url: string;
    alt?: string;
    /** Optional caption shown at the bottom (e.g. colour name). */
    caption?: string;
    /** Optional call-to-action link (e.g. open the product in this colour). */
    href?: string;
    cta?: string;
}

interface Props {
    images: LightboxImage[];
    /** Index to open at; null = closed. */
    index: number | null;
    onClose: () => void;
}

/**
 * Full-screen image viewer: swipe between photos (scroll-snap), pinch to zoom (native),
 * arrows + Esc on desktop, counter, and body scroll lock while open.
 */
export function Lightbox({ images, index, onClose }: Props) {
    const { t, isRtl } = useI18n();
    const track = useRef<HTMLDivElement>(null);
    const [current, setCurrent] = useState(index ?? 0);
    const open = index !== null;

    const go = useCallback(
        (i: number) => {
            const el = track.current;
            if (!el) return;
            const n = Math.max(0, Math.min(images.length - 1, i));
            el.scrollTo({ left: (isRtl ? -1 : 1) * n * el.clientWidth, behavior: 'smooth' });
        },
        [images.length, isRtl],
    );

    // jump to the tapped photo before paint
    useLayoutEffect(() => {
        if (!open || !track.current) return;
        setCurrent(index!);
        track.current.scrollTo({ left: (isRtl ? -1 : 1) * index! * track.current.clientWidth });
    }, [open, index, isRtl]);

    useEffect(() => {
        if (!open) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowRight') go(current + (isRtl ? -1 : 1));
            if (e.key === 'ArrowLeft') go(current + (isRtl ? 1 : -1));
        };
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener('keydown', onKey);
        };
    }, [open, current, go, onClose, isRtl]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[60] flex flex-col bg-black" role="dialog" aria-modal="true" aria-label={t('عرض الصور')}>
            <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent p-3" style={{ paddingTop: 'max(env(safe-area-inset-top), 0.75rem)' }}>
                <span dir="ltr" className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-medium text-white tabular-nums backdrop-blur">
                    {current + 1} / {images.length}
                </span>
                <button onClick={onClose} className="grid size-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur" aria-label={t('إغلاق')}>
                    <X className="size-6" />
                </button>
            </div>

            <div
                ref={track}
                onScroll={(e) => setCurrent(Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth))}
                className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto"
            >
                {images.map((img, i) => (
                    <div key={img.url + i} className="grid h-full w-full shrink-0 snap-center place-items-center" style={{ touchAction: 'pan-x pinch-zoom' }}>
                        <img src={img.url} alt={img.alt ?? ''} className="max-h-full max-w-full object-contain" loading={Math.abs(i - current) <= 1 ? 'eager' : 'lazy'} />
                    </div>
                ))}
            </div>

            {images.length > 1 && (
                <>
                    <button
                        onClick={() => go(current - 1)}
                        disabled={current === 0}
                        className="absolute top-1/2 start-3 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur disabled:opacity-30 md:grid"
                        aria-label={t('السابق')}
                    >
                        <ChevronRight className="size-6 ltr:rotate-180" />
                    </button>
                    <button
                        onClick={() => go(current + 1)}
                        disabled={current === images.length - 1}
                        className="absolute top-1/2 end-3 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur disabled:opacity-30 md:grid"
                        aria-label={t('التالي')}
                    >
                        <ChevronLeft className="size-6 ltr:rotate-180" />
                    </button>
                </>
            )}

            {/* bottom bar: caption + call to action + dots */}
            <div
                className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 bg-gradient-to-t from-black/70 to-transparent px-5 pt-10"
                style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 1.5rem)' }}
            >
                {(images[current]?.caption || images[current]?.href) && (
                    <div className="flex w-full max-w-md items-center justify-between gap-3">
                        {images[current]?.caption && <span className="truncate text-base font-semibold text-white">{images[current].caption}</span>}
                        {images[current]?.href && (
                            <Link
                                href={images[current].href!}
                                onClick={onClose}
                                className="ms-auto inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-black"
                            >
                                {images[current].cta ?? t('شوفي المنتج')} <ArrowLeft className="size-4 ltr:rotate-180" />
                            </Link>
                        )}
                    </div>
                )}
                {images.length > 1 && (
                    <div className="flex justify-center gap-1.5">
                        {images.map((img, i) => (
                            <button key={img.url + i} onClick={() => go(i)} aria-label={`${i + 1}`} className={cn('h-1.5 rounded-full bg-white transition-all', i === current ? 'w-6' : 'w-1.5 opacity-50')} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
