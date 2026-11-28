import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Fields } from '@/content/editor/fields';
import { defaultSections, sectionDefs } from '@/content/renderer';
import type { SectionDef, SectionInstance } from '@/content/types';
import { useIsMobile } from '@/hooks/use-mobile';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/utils';
import { THEMES } from '@/themes';
import type { HomeProps, ThemeName } from '@/themes/types';
import { router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Check, ChevronDown, ExternalLink, Eye, EyeOff, Loader2, Pencil, Save, Undo2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

interface ThemeState {
    name: ThemeName;
    active: boolean;
    can_open: boolean;
    published_at: string | null;
    has_published: boolean;
    has_draft: boolean;
    can_revert: boolean;
    /** draft, else published; null = the design's built-in layout */
    sections: SectionInstance[] | null;
    updated_at: string | null;
    updated_by: string | null;
}

interface Props {
    themes: ThemeState[];
    lookups: { categories: HomeProps['categories']; products: { slug: string; name: string }[]; paletteAll: NonNullable<HomeProps['paletteAll']>; picker: NonNullable<HomeProps['picker']> };
}

const PAGE = 'home';

/** Fill every section with its full props so the form shows the current values (defaults included). */
const materialize = (list: SectionInstance[], defs: Map<string, SectionDef>) =>
    list.filter((s) => defs.has(s.type)).map((s) => ({ ...s, props: { ...defs.get(s.type)!.defaults(), ...s.props } }));

const fmt = (iso: string | null) =>
    iso
        ? new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(
              new Date(iso),
          )
        : null;

export default function ContentIndex({ themes, lookups }: Props) {
    // the field controls (link / category pickers) read these from the same shape the store home gets
    const data = useMemo(
        () => ({ categories: lookups.categories, products: lookups.products, offers: [], palette: [], paletteAll: lookups.paletteAll, picker: lookups.picker }) as unknown as HomeProps,
        [lookups],
    );

    return (
        <AdminLayout title="محتوى الموقع" breadcrumbs={[{ title: 'محتوى الموقع', href: '#' }]} wide>
            <div>
                <h1 className="text-xl font-bold">محتوى الموقع</h1>
                <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                    كل تصميم ليه صفحة رئيسية مستقلة. عدّلي النصوص وترتيب الأقسام من هنا، أو افتحي المحرر على الموقع نفسه وشوفي التعديل قدامك. أي تعديل
                    بيتحفظ مسودة ومبيظهرش للعميلات غير لما تنشري.
                </p>
            </div>
            <div className="grid items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
                {themes.map((t) => (
                    <ThemeCard key={t.name} info={t} data={data} />
                ))}
            </div>
        </AdminLayout>
    );
}

function ThemeCard({ info, data }: { info: ThemeState; data: HomeProps }) {
    const theme = THEMES[info.name];
    const defs = useMemo(() => sectionDefs(theme), [theme]);
    const fromServer = useMemo(() => materialize(info.sections ?? defaultSections(theme), defs), [info.sections, theme, defs]);

    const [sections, setSections] = useState<SectionInstance[]>(fromServer);
    const [open, setOpen] = useState(info.active);
    const [editing, setEditing] = useState<string | null>(null);
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    // after publish / discard / revert (or a save from another screen) the server value wins
    useEffect(() => setSections(fromServer), [fromServer]);

    const params = [PAGE, info.name];
    const visible = sections.filter((s) => !s.hidden).length;
    const hidden = sections.length - visible;

    const run = (key: string, send: () => void) => {
        setError(null);
        setBusy(key);
        send();
    };
    const visit = { preserveScroll: true, preserveState: true, only: ['themes', 'flash'] };
    const fail = (e: Record<string, string>) => setError(Object.values(e)[0] ?? 'حصلت مشكلة، جرّبي تاني.');

    /** Saves the list as this design's draft (the same endpoint the storefront editor autosaves to). */
    const saveDraft = (next: SectionInstance[], key: string, onDone?: () => void) => {
        const prev = sections;
        setSections(next);
        run(key, () =>
            router.put(route('admin.content.draft', params), { sections: next } as never, {
                ...visit,
                onSuccess: onDone,
                onError: (e) => {
                    setSections(prev);
                    fail(e);
                },
                onFinish: () => setBusy(null),
            }),
        );
    };

    const move = (i: number, d: -1 | 1) => {
        const next = [...sections];
        [next[i], next[i + d]] = [next[i + d], next[i]];
        saveDraft(next, `move-${next[i].id}`);
    };
    const toggle = (id: string) =>
        saveDraft(
            sections.map((s) => (s.id === id ? { ...s, hidden: !s.hidden } : s)),
            `hide-${id}`,
        );

    const post = (name: 'publish' | 'discard' | 'revert', key: string, ask: string) => {
        if (!confirm(ask)) return;
        run(key, () => router.post(route(`admin.content.${name}`, params), {}, { ...visit, onError: fail, onFinish: () => setBusy(null) }));
    };

    const editingSection = sections.find((s) => s.id === editing);
    const published = fmt(info.published_at);
    const lastEdit = fmt(info.updated_at);
    const anyBusy = busy !== null;

    return (
        <section className={cn('bg-card flex flex-col rounded-xl border shadow-xs', info.active && 'ring-plum-700 ring-2')}>
            <div className="flex items-center gap-3 p-4">
                <span className="flex shrink-0 overflow-hidden rounded-xl ring-1 ring-black/10" aria-hidden>
                    {theme.swatches.map((c) => (
                        <span key={c} className="h-12 w-5" style={{ backgroundColor: c }} />
                    ))}
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="font-semibold">{theme.label}</h2>
                        {info.active && <Badge>التصميم الحالي للمتجر</Badge>}
                    </div>
                    <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">{theme.description}</p>
                </div>
            </div>

            <dl className="bg-border grid grid-cols-2 gap-px border-y text-sm">
                <Stat label="آخر نشر" value={published ?? (info.has_published ? '—' : 'لسه متنشرش')} muted={!published} />
                <Stat
                    label="مسودة"
                    value={info.has_draft ? 'فيه تعديلات مش منشورة' : 'مفيش'}
                    tone={info.has_draft ? 'warn' : undefined}
                    muted={!info.has_draft}
                />
                <Stat label="الأقسام" value={`${visible} ظاهر${hidden ? ` · ${hidden} مخفي` : ''}`} />
                <Stat
                    label="آخر تعديل"
                    value={lastEdit ? `${lastEdit}${info.updated_by ? ` — ${info.updated_by}` : ''}` : 'التصميم الأصلي'}
                    muted={!lastEdit}
                />
            </dl>

            <div className="grid gap-2 p-4">
                {info.can_open ? (
                    <Button asChild className="bg-plum-700 hover:bg-plum-800 h-12 text-base text-white">
                        <a href={`/?theme=${info.name}&edit=1&preview=1`} target="_blank" rel="noopener">
                            <ExternalLink /> افتحي المحرر على الموقع
                        </a>
                    </Button>
                ) : (
                    <>
                        <Button disabled className="h-12 text-base">
                            <ExternalLink /> افتحي المحرر على الموقع
                        </Button>
                        <p className="text-muted-foreground text-xs">
                            المحرر على الموقع بيشتغل على التصميم الحالي بس. فعّلي التصميم ده الأول من إعدادات المتجر، أو عدّلي من القائمة تحت.
                        </p>
                    </>
                )}
                <div className="grid grid-cols-2 gap-2">
                    <Button
                        type="button"
                        disabled={!info.has_draft || anyBusy}
                        onClick={() => post('publish', 'publish', 'نشر المسودة؟ العميلات هيشوفوها على طول.')}
                        className="bg-gold-500 hover:bg-gold-400 text-plum-950 h-11 font-bold"
                    >
                        {busy === 'publish' ? <Loader2 className="animate-spin" /> : <Check />} انشري المسودة
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={!info.has_draft || anyBusy}
                        onClick={() => post('discard', 'discard', 'إلغاء كل التعديلات اللي لسه متنشرتش؟')}
                        className="h-11"
                    >
                        {busy === 'discard' ? <Loader2 className="animate-spin" /> : <X />} إلغاء المسودة
                    </Button>
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    disabled={!info.can_revert || anyBusy}
                    onClick={() => post('revert', 'revert', 'الرجوع للنسخة اللي قبل آخر نشر؟ العميلات هيشوفوها على طول.')}
                    className="text-muted-foreground h-10"
                >
                    {busy === 'revert' ? <Loader2 className="animate-spin" /> : <Undo2 />} رجوع لما قبل آخر نشر
                </Button>
                {error && (
                    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                        {error}
                    </p>
                )}
            </div>

            <div className="border-t">
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    className="flex min-h-12 w-full items-center justify-between gap-2 px-4 text-sm font-medium"
                >
                    <span>أقسام الصفحة الرئيسية ({sections.length})</span>
                    <ChevronDown className={cn('size-4 transition', open && 'rotate-180')} />
                </button>
                {open && (
                    <ul className="divide-y border-t">
                        {sections.map((s, i) => (
                            <SectionRow
                                key={s.id}
                                section={s}
                                def={defs.get(s.type)!}
                                first={i === 0}
                                last={i === sections.length - 1}
                                busy={anyBusy}
                                pending={busy?.endsWith(s.id) ?? false}
                                onOpen={() => setEditing(s.id)}
                                onMove={(d) => move(i, d)}
                                onToggle={() => toggle(s.id)}
                            />
                        ))}
                        {sections.length === 0 && (
                            <li className="text-muted-foreground p-4 text-sm">مفيش أقسام. افتحي المحرر على الموقع لإضافة أقسام.</li>
                        )}
                    </ul>
                )}
            </div>

            {editingSection && (
                <SectionSheet
                    key={editingSection.id}
                    section={editingSection}
                    def={defs.get(editingSection.type)!}
                    data={data}
                    saving={busy === `edit-${editingSection.id}`}
                    onClose={() => setEditing(null)}
                    onSave={(props, hiddenFlag) =>
                        saveDraft(
                            sections.map((s) => (s.id === editingSection.id ? { ...s, props, hidden: hiddenFlag } : s)),
                            `edit-${editingSection.id}`,
                            () => setEditing(null),
                        )
                    }
                />
            )}
        </section>
    );
}

function Stat({ label, value, muted, tone }: { label: string; value: string; muted?: boolean; tone?: 'warn' }) {
    return (
        <div className="bg-card p-3">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className={cn('mt-0.5 text-[13px] leading-snug', muted && 'text-muted-foreground', tone === 'warn' && 'font-medium text-amber-700')}>
                {value}
            </dd>
        </div>
    );
}

/** One short line of the section's own text so rows of the same type can be told apart. */
function preview(section: SectionInstance, def: SectionDef): string {
    for (const f of def.fields) {
        if (f.kind !== 'text' && f.kind !== 'textarea') continue;
        const v = section.props[f.key] as { ar?: string } | undefined;
        const text = v?.ar?.replace(/[[\]]/g, '').trim();
        if (text) return text;
    }
    return def.description;
}

function SectionRow({
    section,
    def,
    first,
    last,
    busy,
    pending,
    onOpen,
    onMove,
    onToggle,
}: {
    section: SectionInstance;
    def: SectionDef;
    first: boolean;
    last: boolean;
    busy: boolean;
    pending: boolean;
    onOpen: () => void;
    onMove: (d: -1 | 1) => void;
    onToggle: () => void;
}) {
    const Icon = def.icon;
    const btn = 'text-muted-foreground hover:bg-muted grid size-11 shrink-0 place-items-center rounded-lg disabled:opacity-30 [&_svg]:size-[18px]';
    return (
        <li className="flex items-center gap-1 ps-2 pe-1">
            <button
                type="button"
                onClick={onOpen}
                className={cn('flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-lg px-2 text-start', section.hidden && 'opacity-50')}
            >
                <span className="bg-plum-50 text-plum-700 grid size-9 shrink-0 place-items-center rounded-lg">
                    <Icon className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-sm font-medium">
                        {def.label}
                        {section.hidden && <span className="text-muted-foreground text-[11px] font-normal">(مخفي)</span>}
                    </span>
                    <span className="text-muted-foreground block truncate text-xs">{preview(section, def)}</span>
                </span>
                <Pencil className="text-muted-foreground size-4 shrink-0" aria-hidden />
            </button>
            {pending ? (
                <span className="grid size-11 place-items-center">
                    <Loader2 className="size-4 animate-spin" />
                </span>
            ) : (
                <>
                    <button
                        type="button"
                        className={btn}
                        disabled={busy}
                        onClick={onToggle}
                        aria-label={section.hidden ? 'إظهار القسم' : 'إخفاء القسم'}
                        title={section.hidden ? 'إظهار' : 'إخفاء'}
                    >
                        {section.hidden ? <EyeOff /> : <Eye />}
                    </button>
                    <div className="flex flex-col">
                        <button
                            type="button"
                            className="text-muted-foreground hover:bg-muted grid h-[22px] w-9 place-items-center rounded disabled:opacity-30 [&_svg]:size-4"
                            disabled={busy || first}
                            onClick={() => onMove(-1)}
                            aria-label="لفوق"
                        >
                            <ArrowUp />
                        </button>
                        <button
                            type="button"
                            className="text-muted-foreground hover:bg-muted grid h-[22px] w-9 place-items-center rounded disabled:opacity-30 [&_svg]:size-4"
                            disabled={busy || last}
                            onClick={() => onMove(1)}
                            aria-label="لتحت"
                        >
                            <ArrowDown />
                        </button>
                    </div>
                </>
            )}
        </li>
    );
}

/** The section's own fields (same controls as the storefront editor). Phone: full-height bottom sheet; desktop: side sheet. */
function SectionSheet({
    section,
    def,
    data,
    saving,
    onClose,
    onSave,
}: {
    section: SectionInstance;
    def: SectionDef;
    data: HomeProps;
    saving: boolean;
    onClose: () => void;
    onSave: (props: Record<string, unknown>, hidden: boolean) => void;
}) {
    const isMobile = useIsMobile();
    const [props, setProps] = useState<Record<string, unknown>>(section.props);
    const [hidden, setHidden] = useState(!!section.hidden);
    const dirty = useMemo(() => JSON.stringify(props) !== JSON.stringify(section.props) || hidden !== !!section.hidden, [props, hidden, section]);

    const close = () => {
        if (dirty && !confirm('فيه تعديلات متحفظتش. تقفلي من غير حفظ؟')) return;
        onClose();
    };

    return (
        <Sheet open onOpenChange={(o) => !o && close()}>
            <SheetContent
                side={isMobile ? 'bottom' : 'left'}
                dir="rtl"
                className={cn('flex flex-col gap-0 p-0', isMobile ? 'h-[94dvh] rounded-t-2xl' : 'w-full sm:max-w-md')}
                onOpenAutoFocus={(e) => e.preventDefault()}
            >
                <div className="flex min-h-16 flex-col justify-center border-b py-3 pr-14 pl-4">
                    <SheetTitle className="text-base">{def.label}</SheetTitle>
                    <SheetDescription className="text-xs">{def.description}</SheetDescription>
                </div>
                <div className="flex-1 overflow-y-auto overscroll-contain p-4">
                    <Fields fields={def.fields} values={props} onChange={setProps} data={data} />
                    <label className="mt-4 flex min-h-11 items-center justify-between gap-3 rounded-lg border px-3 py-2">
                        <span className="text-[13px] font-medium">إخفاء القسم ده عن العميلات</span>
                        <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} className="accent-plum-700 size-5" />
                    </label>
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-2 border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                    <Button
                        type="button"
                        disabled={!dirty || saving}
                        onClick={() => onSave(props, hidden)}
                        className="bg-plum-700 hover:bg-plum-800 h-12 text-base text-white"
                    >
                        {saving ? <Loader2 className="animate-spin" /> : <Save />} حفظ كمسودة
                    </Button>
                    <Button type="button" variant="outline" onClick={close} className="h-12" aria-label="رجوع">
                        <X /> رجوع
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    );
}
