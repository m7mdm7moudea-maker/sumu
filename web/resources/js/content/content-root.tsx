import { useCan } from '@/lib/permissions';
import StoreLayout from '@/layouts/store-layout';
import type { HomeProps, Theme } from '@/themes/types';
import { Loader2 } from 'lucide-react';
import { lazy, ReactNode, Suspense, useState } from 'react';
import { defaultSections, PageRenderer } from './renderer';

function DefaultShell({ children }: { children: ReactNode }) {
    return <StoreLayout>{children}</StoreLayout>;
}

// the editor is a separate chunk: customers never download it
const Editor = lazy(() => import('./editor/editor'));

/**
 * Renders the theme's editable page. Staff with content.manage who arrive with ?edit (from the dashboard)
 * get the editor, which takes over the same page in place.
 */
export function ContentRoot({ theme, data }: { theme: Theme; data: HomeProps }) {
    const { can } = useCan();
    const content = data.content;
    const canEdit = can('content.manage') && !!content?.editor;
    const [editing, setEditing] = useState(() => canEdit && typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('edit'));

    const Shell = theme.HomeShell ?? DefaultShell;
    const published = content?.sections ?? defaultSections(theme);

    if (editing && content) {
        return (
            <Suspense
                fallback={
                    <Shell>
                        <PageRenderer theme={theme} sections={published} data={data} />
                        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/20">
                            <Loader2 className="size-8 animate-spin text-white" />
                        </div>
                    </Shell>
                }
            >
                <Editor theme={theme} data={data} content={content} Shell={Shell} onExit={() => setEditing(false)} />
            </Suspense>
        );
    }

    // no floating edit button on the storefront (owner decision): staff open the editor from
    // Dashboard → محتوى الموقع → تعديل, which lands here with ?edit
    return (
        <Shell>
            <PageRenderer theme={theme} sections={published} data={data} />
        </Shell>
    );
}
