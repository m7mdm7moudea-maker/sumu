import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { THEMES } from '@/themes';
import type { HomeProps, Theme, ThemeName } from '@/themes/types';
import { router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Check, Copy, Eye, EyeOff, Loader2, MoreHorizontal, Pencil, Plus, Redo2, RotateCcw, Trash2, Undo2, X } from 'lucide-react';
import { ComponentType, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { LIBRARY } from '../library';
import { defaultSections, PageRenderer, sectionDefs } from '../renderer';
import type { ContentProp, SectionDef, SectionInstance } from '../types';
import { uid } from '../types';
import { Fields } from './fields';

type Status = 'saved' | 'dirty' | 'saving' | 'error';

interface Props {
    theme: Theme;
    data: HomeProps;
    content: ContentProp;
    Shell: ComponentType<{ children: ReactNode }>;
    onExit: () => void;
}

/** Fill every section with its full props so the form shows the current values (defaults included). */
const materialize = (list: SectionInstance[], defs: Map<string, SectionDef>) =>
    list.filter((s) => defs.has(s.type)).map((s) => ({ ...s, props: { ...defs.get(s.type)!.defaults(), ...s.props } }));

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/**
 * In-place page editor. Edits apply live to the real page; changes autosave as a draft
 * (visitors keep seeing the published version) until "نشر".
 * Phones: a bottom action bar + bottom-sheet settings. Desktop: the same bar + a side panel.
 */
export default function Editor({ theme, data, content, Shell, onExit }: Props) {
    const defs = useMemo(() => sectionDefs(theme), [theme]);
    const editor = content.editor!;
    const params = [content.page, content.theme];

    const [sections, setSections] = useState<SectionInstance[]>(() => materialize(editor.draft ?? content.sections ?? defaultSections(theme), defs));
    const [status, setStatus] = useState<Status>(editor.draft ? 'saved' : 'saved');
    const [hasDraft, setHasDraft] = useState(!!editor.draft);
    const [selected, setSelected] = useState<string | null>(null);
    const [preview, setPreview] = useState(false);
    const [adding, setAdding] = useState<number | null>(null);
    const [menu, setMenu] = useState(false);
    const [toast, setToast] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    // local undo/redo (per editing session)
    const past = useRef<SectionInstance[][]>([]);
    const future = useRef<SectionInstance[][]>([]);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const say = (msg: string) => {
        setToast(msg);
        setTimeout(() => setToast((t) => (t === msg ? null : t)), 3500);
    };

    const save = useCallback(
        (list: SectionInstance[]) => {
            setStatus('saving');
            router.put(route('admin.content.draft', params), { sections: list } as never, {
                preserveState: true,
                preserveScroll: true,
                only: ['content'],
                onSuccess: () => {
                    setStatus('saved');
                    setHasDraft(true);
                },
                onError: (e) => {
                    setStatus('error');
                    say(Object.values(e)[0] ?? 'الحفظ ما نجحش.');
                },
            });
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [content.page, content.theme],
    );

    const update = (next: SectionInstance[], record = true) => {
        if (record) {
            past.current = [...past.current.slice(-40), sections];
            future.current = [];
        }
        setSections(next);
        setStatus('dirty');
        clearTimeout(timer.current);
        timer.current = setTimeout(() => save(next), 1200);
    };

    // don't lose a pending autosave when leaving
    useEffect(() => {
        const warn = (e: BeforeUnloadEvent) => {
            if (status === 'dirty' || status === 'saving') e.preventDefault();
        };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [status]);

    const flush = () => {
        clearTimeout(timer.current);
        if (status === 'dirty') save(sections);
    };

    const undo = () => {
        const prev = past.current.pop();
        if (!prev) return;
        future.current.push(sections);
        update(prev, false);
    };
    const redo = () => {
        const next = future.current.pop();
        if (!next) return;
        past.current.push(sections);
        update(next, false);
    };

    const patch = (id: string, change: Partial<SectionInstance>) => update(sections.map((s) => (s.id === id ? { ...s, ...change } : s)));
    const move = (i: number, d: -1 | 1) => {
        const next = [...sections];
        [next[i], next[i + d]] = [next[i + d], next[i]];
        update(next);
    };
    const remove = (s: SectionInstance) => {
        if (!confirm(`حذف قسم «${defs.get(s.type)?.label}»؟ (تقدري ترجعيه بزرار التراجع)`)) return;
        update(sections.filter((x) => x.id !== s.id));
        if (selected === s.id) setSelected(null);
    };
    const duplicate = (i: number) => {
        const copy = { ...clone(sections[i]), id: uid() };
        update([...sections.slice(0, i + 1), copy, ...sections.slice(i + 1)]);
        setSelected(copy.id);
    };
    const insert = (def: SectionDef, at: number) => {
        const s: SectionInstance = { id: uid(), type: def.type, props: def.defaults() };
        update([...sections.slice(0, at), s, ...sections.slice(at)]);
        setAdding(null);
        setSelected(s.id);
        setTimeout(() => document.getElementById(`sec-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    };

    const action = (name: "publish" | "discard" | "revert", body: Record<string, unknown>, done: string, reset?: (c: ContentProp) => SectionInstance[]) => {
        clearTimeout(timer.current);
        setBusy(true);
        setMenu(false);
        router.post(route(`admin.content.${name}`, params), body as never, {
            preserveState: true,
            preserveScroll: true,
            only: ['content', 'flash'],
            onSuccess: (p) => {
                setStatus("saved");
                setHasDraft(false);
                const fresh = (p.props as unknown as HomeProps).content;
                if (reset && fresh) {
                    past.current = [];
                    future.current = [];
                    setSections(reset(fresh));
                }
                say(done);
            },
            onError: (e) => say(Object.values(e)[0] ?? 'حصلت مشكلة، جرّبي تاني.'),
            onFinish: () => setBusy(false),
        });
    };

    const publish = () => action('publish', { sections }, 'اتنشر ✓ التعديلات ظاهرة للعميلات دلوقتي.');
    const discard = () => {
        if (!confirm('إلغاء كل التعديلات اللي لسه متنشرتش؟')) return;
        action("discard", {}, "رجعنا للنسخة المنشورة.", (c) => materialize(c.sections ?? defaultSections(theme), defs));
    };
    const revert = () => {
        if (!confirm('الرجوع للنسخة اللي قبل آخر نشر؟ العميلات هيشوفوها على طول.')) return;
        action("revert", {}, "رجعنا للنسخة اللي قبل آخر نشر.", (c) => materialize(c.sections ?? defaultSections(theme), defs));
    };
    const copyFrom = (from: string) => {
        setMenu(false);
        setBusy(true);
        router.post(route('admin.content.copy', params), { from, sections } as never, {
            preserveState: true,
            preserveScroll: true,
            only: ['content', 'flash'],
            onSuccess: (p) => {
                const draft = (p.props as unknown as HomeProps).content?.editor?.draft;
                if (draft) update(materialize(draft, defs));
                say('اتنسخت الأقسام الإضافية للمسودة.');
            },
            onError: (e) => say(Object.values(e)[0] ?? 'مفيش أقسام تتنسخ.'),
            onFinish: () => setBusy(false),
        });
    };
    const exit = () => {
        flush();
        onExit();
    };

    const current = sections.find((s) => s.id === selected) ?? null;
    const currentDef = current ? defs.get(current.type) : undefined;

    const wrap = (s: SectionInstance, node: ReactNode, i: number) => {
        const def = defs.get(s.type)!;
        const isSel = selected === s.id;
        if (preview) return node;
        return (
            <div id={`sec-${s.id}`} className={cn('group/sec relative scroll-mt-4', s.hidden && 'opacity-40')}>
                {/* the section itself: clicks select it instead of following its links */}
                <div
                    onClickCapture={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelected(s.id);
                    }}
                    className="cursor-pointer"
                >
                    {node}
                </div>
                <div className={cn('pointer-events-none absolute inset-0 z-[45] ring-2 ring-inset transition', isSel ? 'ring-gold-500' : 'ring-transparent group-hover/sec:ring-gold-400/60')} />
                {/* section toolbar */}
                <div className={cn(i === 0 ? 'top-28' : 'top-2', 'absolute start-2 z-[46] flex items-center gap-1 rounded-full bg-neutral-900/90 p-1 text-white shadow-lg backdrop-blur transition', isSel ? 'opacity-100' : 'opacity-0 group-hover/sec:opacity-100 max-md:opacity-100')} dir="rtl">
                    <button type="button" onClick={() => setSelected(s.id)} className="flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium hover:bg-white/15">
                        <def.icon className="size-3.5" /> {def.label}
                        {s.hidden && <span className="text-[10px] opacity-70">(مخفي)</span>}
                    </button>
                    <ToolBtn label="لفوق" disabled={i === 0} onClick={() => move(i, -1)}>
                        <ArrowUp />
                    </ToolBtn>
                    <ToolBtn label="لتحت" disabled={i === sections.length - 1} onClick={() => move(i, 1)}>
                        <ArrowDown />
                    </ToolBtn>
                    <ToolBtn label={s.hidden ? 'إظهار' : 'إخفاء'} onClick={() => patch(s.id, { hidden: !s.hidden })}>
                        {s.hidden ? <Eye /> : <EyeOff />}
                    </ToolBtn>
                    <ToolBtn label="تكرار" onClick={() => duplicate(i)}>
                        <Copy />
                    </ToolBtn>
                    <ToolBtn label="حذف" onClick={() => remove(s)}>
                        <Trash2 />
                    </ToolBtn>
                </div>
                {/* insert between sections */}
                <div className="relative z-[46] flex h-0 items-center justify-center">
                    <button
                        type="button"
                        onClick={() => setAdding(i + 1)}
                        className="bg-gold-500 text-plum-950 -mt-px flex h-8 -translate-y-1/2 items-center gap-1 rounded-full px-3 text-xs font-bold shadow-md ring-2 ring-white transition hover:scale-105"
                        aria-label="إضافة قسم هنا"
                    >
                        <Plus className="size-3.5" /> قسم
                    </button>
                </div>
            </div>
        );
    };

    const statusText = { saved: hasDraft ? 'مسودة محفوظة' : 'زي المنشور', dirty: 'فيه تعديلات…', saving: 'بيتحفظ…', error: 'الحفظ ما نجحش' }[status];

    return (
        <Shell>
            {sections.length === 0 && !preview && (
                <div className="mx-auto grid max-w-md place-items-center gap-3 px-6 py-24 text-center">
                    <p className="text-muted-foreground">الصفحة فاضية.</p>
                    <Button onClick={() => setAdding(0)} className="bg-neutral-900 text-white">
                        <Plus /> إضافة أول قسم
                    </Button>
                </div>
            )}
                        <PageRenderer theme={theme} sections={sections} data={data} wrap={wrap} showHidden={!preview} />
            <div className="h-28" aria-hidden />

            {typeof document !== "undefined" && createPortal(<>
            {/* bottom action bar — thumb reach on phones (portalled: themes create stacking contexts) */}
            <div className="editor-ui fixed inset-x-0 bottom-0 z-[80] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]" dir="rtl">
                <div className="mx-auto flex max-w-xl items-center gap-1.5 rounded-2xl bg-neutral-900/95 p-1.5 text-white shadow-2xl backdrop-blur">
                    <BarBtn label="خروج" onClick={exit}>
                        <X />
                    </BarBtn>
                    <BarBtn label="تراجع" onClick={undo} disabled={past.current.length === 0}>
                        <Undo2 />
                    </BarBtn>
                    <span className="flex min-w-0 flex-1 items-center justify-center gap-1.5 px-1 text-[11px] text-white/70" aria-live="polite" title={statusText}>
                        {status === 'saving' ? (
                            <Loader2 className="size-3 shrink-0 animate-spin" />
                        ) : (
                            <span className={cn('size-2 shrink-0 rounded-full', status === 'error' ? 'bg-red-400' : status === 'dirty' ? 'bg-amber-300' : hasDraft ? 'bg-gold-400' : 'bg-emerald-400')} />
                        )}
                        <span className="truncate max-sm:sr-only">{statusText}</span>
                    </span>
                    <BarBtn label="إضافة قسم" onClick={() => setAdding(selected ? sections.findIndex((x) => x.id === selected) + 1 : sections.length)}>
                        <Plus />
                    </BarBtn>
                    <BarBtn label={preview ? 'رجوع للتعديل' : 'معاينة'} onClick={() => setPreview(!preview)} active={preview}>
                        {preview ? <Pencil /> : <Eye />}
                    </BarBtn>
                    <div className="relative">
                        <BarBtn label="المزيد" onClick={() => setMenu(!menu)} active={menu}>
                            <MoreHorizontal />
                        </BarBtn>
                        {menu && (
                            <div className="absolute end-0 bottom-12 w-64 overflow-hidden rounded-xl bg-white text-sm text-neutral-900 shadow-xl ring-1 ring-black/10" role="menu">
                                <MenuItem
                                    onClick={() => {
                                        redo();
                                        setMenu(false);
                                    }}
                                    disabled={future.current.length === 0}
                                >
                                    <Redo2 /> إعادة اللي اتلغى
                                </MenuItem>
                                <MenuItem onClick={discard} disabled={!hasDraft && status === 'saved'}>
                                    <X /> إلغاء التعديلات اللي متنشرتش
                                </MenuItem>
                                <MenuItem onClick={revert} disabled={!editor.can_revert}>
                                    <RotateCcw /> الرجوع لما قبل آخر نشر
                                </MenuItem>
                                <p className="border-t px-3 pt-2 pb-1 text-xs text-neutral-500">انسخي الأقسام الإضافية من تصميم تاني:</p>
                                <div className="flex flex-wrap gap-1.5 px-3 pb-3">
                                    {editor.themes
                                        .filter((t) => THEMES[t as ThemeName])
                                        .map((t) => (
                                            <button key={t} type="button" onClick={() => copyFrom(t)} className="rounded-full border px-2.5 py-1 text-xs hover:border-neutral-400">
                                                {THEMES[t as ThemeName].label}
                                            </button>
                                        ))}
                                </div>
                            </div>
                        )}
                    </div>
                    <Button type="button" onClick={publish} disabled={busy} className="bg-gold-500 hover:bg-gold-400 text-plum-950 h-11 shrink-0 rounded-xl px-3.5 font-bold">
                        {busy ? <Loader2 className="animate-spin" /> : <Check />} نشر
                    </Button>
                </div>
            </div>

            {/* settings: bottom sheet on phones, side panel on desktop */}
            {current && currentDef && !preview && (
                <aside
                    className="editor-ui fixed inset-x-0 bottom-0 z-[85] flex max-h-[72vh] flex-col rounded-t-2xl bg-white text-neutral-900 shadow-[0_-12px_40px_rgba(0,0,0,.25)] md:inset-x-auto md:inset-y-3 md:end-3 md:max-h-none md:w-[400px] md:rounded-2xl"
                    dir="rtl"
                    aria-label={`إعدادات ${currentDef.label}`}
                >
                    <div className="flex items-center gap-2 border-b px-4 py-3">
                        <currentDef.icon className="text-plum-700 size-5" />
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold">{currentDef.label}</p>
                            <p className="truncate text-xs text-neutral-500">{currentDef.description}</p>
                        </div>
                        <Button type="button" variant="ghost" size="icon" className="size-10" onClick={() => setSelected(null)} aria-label="قفل الإعدادات">
                            <X />
                        </Button>
                    </div>
                    <div className="flex-1 overflow-y-auto overscroll-contain p-4">
                        <Fields fields={currentDef.fields} values={current.props} onChange={(props) => patch(current.id, { props })} data={data} />
                        <label className="mt-4 flex min-h-11 items-center justify-between gap-3 rounded-lg border px-3 py-2">
                            <span className="text-[13px] font-medium">إخفاء القسم ده عن العميلات</span>
                            <input type="checkbox" checked={!!current.hidden} onChange={(e) => patch(current.id, { hidden: e.target.checked })} className="accent-plum-700 size-5" />
                        </label>
                    </div>
                    <div className="border-t p-3 md:hidden">
                        <Button type="button" className="bg-neutral-900 h-11 w-full text-white hover:bg-neutral-800" onClick={() => setSelected(null)}>
                            تمام
                        </Button>
                    </div>
                </aside>
            )}

            <AddSection open={adding !== null} onClose={() => setAdding(null)} themeDefs={theme.sections ?? []} onPick={(d) => insert(d, adding ?? sections.length)} />

            {toast && (
                <div role="status" className="fixed inset-x-0 bottom-24 z-[90] mx-auto w-fit max-w-[90vw] rounded-full bg-neutral-900 px-4 py-2 text-sm text-white shadow-lg">
                    {toast}
                </div>
            )}
            </>, document.body)}
        </Shell>
    );
}

function ToolBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
    return (
        <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label} className="grid size-8 place-items-center rounded-full hover:bg-white/15 disabled:opacity-30 [&_svg]:size-4">
            {children}
        </button>
    );
}

function BarBtn({ label, onClick, disabled, active, children }: { label: string; onClick: () => void; disabled?: boolean; active?: boolean; children: ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            title={label}
            className={cn('grid size-11 shrink-0 place-items-center rounded-xl transition hover:bg-white/10 disabled:opacity-30 [&_svg]:size-5', active && 'bg-white/15')}
        >
            {children}
        </button>
    );
}

function MenuItem({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
    return (
        <button type="button" role="menuitem" onClick={onClick} disabled={disabled} className="flex min-h-11 w-full items-center gap-2 px-3 text-start hover:bg-neutral-100 disabled:opacity-40 [&_svg]:size-4">
            {children}
        </button>
    );
}

function AddSection({ open, onClose, themeDefs, onPick }: { open: boolean; onClose: () => void; themeDefs: SectionDef[]; onPick: (d: SectionDef) => void }) {
    const groups: [string, SectionDef[]][] = [
        ['أقسام جاهزة', LIBRARY],
        ['أقسام التصميم ده', themeDefs],
    ];
    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="editor-ui z-[95] max-h-[85vh] gap-0 overflow-y-auto p-0 sm:max-w-2xl" dir="rtl">
                <div className="sticky top-0 z-10 border-b bg-white px-5 py-4">
                    <DialogTitle>إضافة قسم</DialogTitle>
                    <DialogDescription>اختاري قالب — شكله هيتظبط على التصميم المفعّل لوحده، وتقدري تعدّلي كل حاجة فيه.</DialogDescription>
                </div>
                <div className="grid gap-5 p-5">
                    {groups.map(([label, list]) =>
                        list.length === 0 ? null : (
                            <div key={label}>
                                <p className="mb-2 text-xs font-medium text-neutral-500">{label}</p>
                                <div className="grid gap-2 sm:grid-cols-2">
                                    {list.map((d) => (
                                        <button key={d.type} type="button" onClick={() => onPick(d)} className="hover:border-plum-300 hover:bg-plum-50 flex items-start gap-3 rounded-xl border p-3 text-start transition">
                                            <span className="bg-plum-50 text-plum-700 grid size-10 shrink-0 place-items-center rounded-lg">
                                                <d.icon className="size-5" />
                                            </span>
                                            <span className="min-w-0">
                                                <span className="block text-sm font-semibold">{d.label}</span>
                                                <span className="block text-xs leading-relaxed text-neutral-500">{d.description}</span>
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ),
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
