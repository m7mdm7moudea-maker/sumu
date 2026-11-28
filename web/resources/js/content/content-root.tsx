import { useCan } from '@/lib/permissions';
import StoreLayout from '@/layouts/store-layout';
import type { HomeProps, Theme } from '@/themes/types';
import { Loader2, Settings2 } from 'lucide-react';
import { lazy, ReactNode, Suspense, useState } from 'react';
import { defaultSections, PageRenderer } from './renderer';

function DefaultShell({ children }: { children: ReactNode }) {
    return <StoreLayout>{children}</StoreLayout>;
}

// the editor is a separate chunk: customers never download it
const Editor = lazy(() => import('./editor/editor'));

/**
 * Renders the theme's editable page. Staff with content.manage get a small floating gear;
 * tapping it loads the editor, which takes over the same page in place.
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

    return (
        <Shell>
            <PageRenderer theme={theme} sections={published} data={data} />
            {canEdit && (
                <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="bg-plum-900 text-gold-300 fixed start-4 bottom-24 z-50 grid size-12 place-items-center rounded-full shadow-lg ring-2 ring-white/70 transition hover:scale-105 active:scale-95 md:bottom-6"
                    aria-label="تعديل محتوى الصفحة"
                    title="تعديل محتوى الصفحة"
                >
                    <Settings2 className="size-5" />
                    {content?.editor?.draft && <span className="bg-gold-500 absolute -top-0.5 -end-0.5 size-3 rounded-full ring-2 ring-white" aria-hidden />}
                </button>
            )}
        </Shell>
    );
}
