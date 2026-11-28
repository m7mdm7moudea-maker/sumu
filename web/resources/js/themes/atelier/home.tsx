import StoreLayout from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Head, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import type { HomeProps } from '../types';
import { StoryBox } from './cover';
import { Colour, Cut, Khimar, TheEnd, Thread, Weave, YourDoor } from './stations';
import { ArchDefs, STATIONS, StoryProvider, stationId, useStory } from './story';

/** Tracks which station is on screen (0 = the box, 1…6, 7 = the end) with one IntersectionObserver. */
function useStationSpy() {
    const { setActive } = useStory();
    useEffect(() => {
        if (!('IntersectionObserver' in window)) return;
        const io = new IntersectionObserver(
            (entries) =>
                entries.forEach((e) => {
                    if (!e.isIntersecting) return;
                    const n = Number((e.target as HTMLElement).dataset.station);
                    setActive(Number.isFinite(n) ? n : 0);
                }),
            { rootMargin: '-45% 0px -50% 0px' },
        );
        document.querySelectorAll<HTMLElement>('[data-station]').forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [setActive]);
}

/**
 * Chapter navigation: a slim plum capsule pinned to the bottom (start side on phones, away from
 * the WhatsApp button) with the six chapter numbers and the name of the one you're reading.
 */
function ChapterNav() {
    const { t } = useI18n();
    const { active } = useStory();
    // the design switcher (demo only) sits bottom-centre: float above it when it's on
    const switcher = !!usePage<{ themeSwitcher?: boolean }>().props.themeSwitcher;
    const visible = active !== null && active >= 1 && active <= 6;
    const current = STATIONS.find((s) => s.n === active);

    return (
        <nav
            aria-label={t('فصول الحكاية')}
            className={cn(
                'pointer-events-none fixed inset-x-0 z-30 flex justify-start px-4 transition duration-500 lg:justify-center',
                switcher ? 'bottom-[76px]' : 'bottom-5',
                visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
            )}
            style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
        >
            <div className={cn('at-hud flex h-12 items-center gap-1 rounded-full ps-1.5 pe-4', visible && 'pointer-events-auto')}>
                <ol className="flex items-center gap-0.5">
                    {STATIONS.map((s) => (
                        <li key={s.n}>
                            <a
                                href={'#' + stationId(s.n)}
                                title={t(s.label)}
                                aria-label={t(s.label)}
                                aria-current={active === s.n ? 'step' : undefined}
                                className={cn('at-hud-slot grid size-8 place-items-center rounded-full', active === s.n && 'is-here')}
                            >
                                <span className="at-num text-[15px] leading-none">{s.n}</span>
                            </a>
                        </li>
                    ))}
                </ol>
                {current && (
                    <span className="ms-1 max-w-[5.5rem] truncate text-[12.5px] font-semibold text-[var(--at-gold-l)]">{t(current.label)}</span>
                )}
            </div>
        </nav>
    );
}

function Story({ products, categories, palette }: HomeProps) {
    useStationSpy();
    return (
        <>
            <StoryBox />
            <Thread />
            <Weave />
            <Colour palette={palette} />
            <Cut />
            <Khimar products={products} categories={categories} />
            <YourDoor />
            <TheEnd />
            <ChapterNav />
        </>
    );
}

export default function AtelierHome(props: HomeProps) {
    return (
        <StoreLayout overlayHeader>
            <Head title="" />
            <ArchDefs />
            <StoryProvider>
                <Story {...props} />
            </StoryProvider>
        </StoreLayout>
    );
}
