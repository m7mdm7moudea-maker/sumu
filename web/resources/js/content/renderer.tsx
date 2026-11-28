import type { Theme } from '@/themes/types';
import type { HomeProps } from '@/themes/types';
import { Fragment, ReactNode } from 'react';
import { LIBRARY } from './library';
import type { SectionDef, SectionInstance } from './types';

/** All section types available to a theme: its own + the shared library. */
export function sectionDefs(theme: Theme): Map<string, SectionDef> {
    return new Map([...(theme.sections ?? []), ...LIBRARY].map((d) => [d.type, d]));
}

/** The theme's built-in page, used until something is published. */
export function defaultSections(theme: Theme): SectionInstance[] {
    return theme.defaultLayout?.() ?? [];
}

export type SectionWrap = (section: SectionInstance, node: ReactNode, index: number) => ReactNode;

/**
 * Renders a section list. Unknown types (e.g. a section saved for a theme component that was later removed)
 * are skipped rather than breaking the page. The editor passes `wrap` to add its selection frame,
 * and `showHidden` so hidden sections stay reachable (dimmed) while editing.
 */
export function PageRenderer({ theme, sections, data, wrap, showHidden }: { theme: Theme; sections: SectionInstance[]; data: HomeProps; wrap?: SectionWrap; showHidden?: boolean }) {
    const defs = sectionDefs(theme);
    return (
        <>
            {sections.map((s, i) => {
                const def = defs.get(s.type);
                if (!def || (s.hidden && !showHidden)) return null;
                const node = <def.Component id={s.id} props={{ ...def.defaults(), ...s.props }} data={data} />;
                return <Fragment key={s.id}>{wrap ? wrap(s, node, i) : node}</Fragment>;
            })}
        </>
    );
}
