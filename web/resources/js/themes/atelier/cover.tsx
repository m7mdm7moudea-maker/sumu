import { useTr } from '@/content/helpers';
import type { Bi } from '@/content/types';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useScrollVar } from '../edition/use-scroll-var';
import { Khatam, Lnk, STATIONS, stationId, useStory } from './story';

/*
 * START: the box. Scrolling lifts the lid (a cream box top with the gold lockup in a
 * mihrab window) and reveals the board underneath — a winding gold thread with the six
 * stations. Tapping a space jumps to that station; the star pawn marks where you are.
 */

/** Board spaces in a 300×400 box (snake: start → 1 2 → 3 4 5 → 6 → end), LTR coordinates. */
const SPACES: { key: string; x: number; y: number; n?: number }[] = [
    { key: 'start', x: 52, y: 62 },
    { key: '1', x: 150, y: 62, n: 1 },
    { key: '2', x: 248, y: 62, n: 2 },
    { key: '3', x: 248, y: 200, n: 3 },
    { key: '4', x: 150, y: 200, n: 4 },
    { key: '5', x: 52, y: 200, n: 5 },
    { key: '6', x: 52, y: 338, n: 6 },
    { key: 'end', x: 186, y: 338 },
];
const THREAD = 'M52 62 H248 C296 62 296 200 248 200 H52 C4 200 4 338 52 338 H186';

export interface BoxProps {
    brand: string;
    logoImage: string;
    logoAlt: string;
    lidTitle: Bi;
    lidSub: Bi;
    lidLabel: Bi;
    startLabel: Bi;
    endLabel: Bi;
    hintA: Bi;
    hintB: Bi;
    startBtn: Bi;
    startHref: string;
    shopBtn: Bi;
    shopHref: string;
}

function Board({ p }: { p: BoxProps }) {
    const { t, isRtl } = useI18n();
    const tr = useTr();
    const { active } = useStory();
    const X = (x: number) => (isRtl ? 300 - x : x);
    const pawnAt = SPACES.find((s) => (active === 7 ? s.key === 'end' : s.n === active)) ?? SPACES[0];

    return (
        <div className="at-board absolute inset-0 rounded-[14px] p-3">
            <div className="relative h-full w-full">
                <svg
                    viewBox="0 0 300 400"
                    preserveAspectRatio="none"
                    className={cn('absolute inset-0 h-full w-full', isRtl && '-scale-x-100')}
                    fill="none"
                    aria-hidden
                >
                    <path
                        d={THREAD}
                        stroke="var(--at-gold)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        opacity="0.9"
                    />
                    <path d={THREAD} stroke="var(--at-paper)" strokeWidth="1" strokeDasharray="3 6" vectorEffect="non-scaling-stroke" />
                </svg>

                {SPACES.map((s) => {
                    const st = s.n ? STATIONS[s.n - 1] : null;
                    const style = { left: `${(X(s.x) / 300) * 100}%`, top: `${(s.y / 400) * 100}%` };
                    const href = s.key === 'start' ? `#${stationId(1)}` : s.key === 'end' ? '#at-end' : `#${stationId(s.n!)}`;
                    return (
                        <a
                            key={s.key}
                            href={href}
                            style={style}
                            className={cn(
                                'at-tile absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-lg text-center',
                                s.key === 'end' ? 'at-tile-end' : s.key === 'start' ? 'at-tile-start' : `at-tile-${s.n}`,
                            )}
                        >
                            {s.n ? (
                                <>
                                    <span className="at-num text-[28px] leading-none">{s.n}</span>
                                    <span className="mt-1 text-[10.5px] leading-tight font-semibold">{t(st!.label)}</span>
                                </>
                            ) : (
                                <>
                                    <span className="font-ruqaa text-[22px] leading-none">{s.key === 'start' ? tr(p.startLabel) : tr(p.endLabel)}</span>
                                </>
                            )}
                        </a>
                    );
                })}

                {/* the marker: a gold khatam star that moves to the chapter you're reading */}
                <span
                    className="at-pawn pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${(X(pawnAt.x) / 300) * 100}%`, top: `calc(${(pawnAt.y / 400) * 100}% - 34px)` }}
                    aria-hidden
                >
                    <Khatam className="size-7 text-[var(--at-gold)]" />
                </span>
            </div>
        </div>
    );
}

export function StoryBox({ p }: { p: BoxProps }) {
    const tr = useTr();
    const box = useRef<HTMLElement>(null);
    const mark = useRef<HTMLImageElement>(null);
    useScrollVar(box, 'pin', 0);

    // while the lid (with the logo) is on screen, the header logo stays hidden — never two logos at once
    useEffect(() => {
        const el = mark.current;
        if (!el || !('IntersectionObserver' in window)) return;
        const root = document.documentElement;
        const io = new IntersectionObserver(([e]) => root.classList.toggle('at-lid-on', e.isIntersecting && e.intersectionRatio > 0.35), {
            threshold: [0, 0.35, 0.7, 1],
        });
        io.observe(el);
        return () => {
            io.disconnect();
            root.classList.remove('at-lid-on');
        };
    }, []);

    const openLid = () => {
        const el = box.current;
        if (!el) return;
        window.scrollTo({ top: el.offsetTop + el.offsetHeight - window.innerHeight, behavior: 'smooth' });
    };

    return (
        <section id="at-start" data-station={0} ref={box} className="at-box relative h-[165svh]">
            <div className="at-box-stage sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pt-[96px] pb-6">
                <div className="at-stage relative aspect-[3/4]">
                    <Board p={p} />

                    {/* the lid */}
                    <button
                        type="button"
                        onClick={openLid}
                        className="at-lid absolute inset-0 flex flex-col items-center rounded-[14px] px-5 pt-5 pb-6 text-center"
                        aria-label={tr(p.lidLabel)}
                    >
                        <span className="at-lid-frame pointer-events-none absolute inset-2.5 rounded-[8px]" aria-hidden />
                        <span className="font-brand text-[10px] font-semibold tracking-[0.45em] text-[var(--at-camel-d)]" dir="ltr">
                            {p.brand}
                        </span>
                        <span className="at-window relative mt-4 grid w-[58%] flex-1 place-items-center">
                            <span className="at-arch absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_20%,#4B1D56,#2A0E31_70%)]" />
                            <img
                                ref={mark}
                                src={p.logoImage}
                                alt={p.logoAlt}
                                fetchPriority="high"
                                className="relative mt-[18%] w-[62%] max-w-[150px]"
                            />
                        </span>
                        <span className="font-ruqaa text-gold-gradient-deep mt-4 text-[34px] leading-tight md:text-[40px]">
                            {tr(p.lidTitle)}
                        </span>
                        <span className="font-display mt-1 text-[14px] font-semibold text-[var(--at-ink)]/70">{tr(p.lidSub)}</span>
                    </button>
                </div>

                {/* hint swaps from "open the box" to "pick a space" as the lid lifts */}
                <div className="relative mt-5 h-[92px] w-full max-w-sm text-center">
                    <div className="at-hint-a absolute inset-x-0 top-0 flex flex-col items-center">
                        <p className="text-[13.5px] text-[var(--at-ink)]/65">{tr(p.hintA)}</p>
                        <Khatam className="at-bob mt-3 size-5 text-[var(--at-camel)]" />
                    </div>
                    <div className="at-hint-b absolute inset-x-0 top-0 flex flex-col items-center">
                        <p className="text-[13.5px] text-[var(--at-ink)]/65">{tr(p.hintB)}</p>
                        <div className="mt-3 flex items-center gap-2">
                            <Lnk href={p.startHref} className="at-btn at-btn-plum">
                                {tr(p.startBtn)} <ArrowLeft className="size-4 ltr:rotate-180" />
                            </Lnk>
                            <Lnk href={p.shopHref} className="at-btn at-btn-outline !h-12">
                                {tr(p.shopBtn)}
                            </Lnk>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
