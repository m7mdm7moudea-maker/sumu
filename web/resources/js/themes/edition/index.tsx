import { useEffect, useRef } from 'react';
import type { Theme } from '../types';
import { editionDefaultLayout, editionSections, EditionShell } from './sections';

/** Thin gold reading-progress line across the top of every page. */
function ReadingProgress() {
    const bar = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let raf = 0;
        const update = () => {
            raf = 0;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            bar.current?.style.setProperty('transform', `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`);
        };
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    return (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px]" aria-hidden>
            <div ref={bar} className="h-full origin-right bg-gradient-to-l from-[#E8D3A6] to-[#C9A45C] ltr:origin-left ltr:bg-gradient-to-r" style={{ transform: 'scaleX(0)' }} />
        </div>
    );
}

/**
 * "Edition": an interactive editorial journey (cover → 6 numbered chapters → the end),
 * inspired by Shopify Editions and Max Mara's Camel Fabric Game, built light for phones
 * and in-app social browsers. Header/footer/card reuse the royal defaults.
 */
const theme: Theme = {
    name: 'edition',
    label: 'إصدار',
    description: 'رحلة تفاعلية بفصول مترقّمة: الكوليكشن، الألوان، الخامة والإطلالات',
    swatches: ['#170A1B', '#F3ECE1', '#C9A45C'],
    sections: editionSections,
    defaultLayout: editionDefaultLayout,
    HomeShell: EditionShell,
    extras: () => <ReadingProgress />,
};

export default theme;
