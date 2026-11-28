import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';

/**
 * Floating "back to top" arrow. Appears once the visitor is well down the page (≈1.5 screens),
 * on the side opposite the WhatsApp button. `raised` lifts it above a page's fixed bottom bar.
 */
export function BackToTop({ raised }: { raised?: boolean }) {
    const { t } = useI18n();
    const [show, setShow] = useState(false);

    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            setShow(window.scrollY > window.innerHeight * 1.5);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, []);

    const toTop = () => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    };

    return (
        <button
            type="button"
            onClick={toTop}
            aria-label={t('ارجعي لفوق')}
            title={t('ارجعي لفوق')}
            tabIndex={show ? 0 : -1}
            aria-hidden={!show}
            className={cn(
                'bg-background/90 text-foreground fixed z-30 grid size-11 place-items-center rounded-full border border-black/10 shadow-[0_8px_24px_-10px_rgba(0,0,0,.45)] backdrop-blur-md transition duration-300 active:scale-95 ltr:left-4 rtl:right-4',
                raised ? 'bottom-28' : 'bottom-6',
                show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
            )}
            style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
        >
            <ArrowUp className="size-5" />
        </button>
    );
}
