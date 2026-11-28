import { router } from '@inertiajs/react';

export type QueryValue = string | number | boolean | null | undefined;
export type Query = Record<string, QueryValue>;

/** Drop empty values so URLs stay short and shareable. */
export const cleanQuery = (q: Query) => Object.fromEntries(Object.entries(q).filter(([, v]) => v !== '' && v !== undefined && v !== null && v !== false)) as Record<string, string | number | true>;

/**
 * Every admin list keeps its state in the URL (filters, search, sort, page) so the back button,
 * refresh and shared links all work. `go(patch)` merges a change and resets to page 1.
 */
export function useListQuery(routeName: string, current: Query, defaults: Query = {}) {
    const go = (patch: Query, opts: { keepPage?: boolean } = {}) => {
        const next: Query = { ...current, ...patch };
        if (!opts.keepPage) delete next.page;
        // values equal to the server default don't need to be in the URL
        for (const [k, v] of Object.entries(defaults)) if (next[k] === v) delete next[k];
        router.get(route(routeName), cleanQuery(next), { preserveState: true, preserveScroll: true, replace: false });
    };

    const sortBy = (key: string, defaultDir: 'asc' | 'desc' = 'desc') => {
        const same = current.sort === key;
        go({ sort: key, dir: same ? (current.dir === 'asc' ? 'desc' : 'asc') : defaultDir });
    };

    return { go, sortBy };
}
