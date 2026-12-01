import { Field } from '@/components/admin/field';
import { Check, formGrid, FormSection, LangSwitch, SaveBar, textareaClass } from '@/components/admin/form-kit';
import RichText from '@/components/store/rich-text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { useForm } from '@inertiajs/react';
import { Bold, Heading2, List } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';

interface PageData {
    id: number;
    slug: string;
    title: string;
    title_en: string | null;
    body: string | null;
    body_en: string | null;
    is_published: boolean;
    sort: number;
}

const slugify = (s: string) =>
    s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

/** Textarea with a heading / list / bold toolbar that inserts Markdown-lite, plus a live preview. */
function BodyEditor({
    label,
    value,
    onChange,
    error,
    dir,
}: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    error?: string;
    dir: 'rtl' | 'ltr';
}) {
    const ref = useRef<HTMLTextAreaElement>(null);
    const [preview, setPreview] = useState(false);

    const select = (el: HTMLTextAreaElement, from: number, to: number) =>
        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(from, to);
        });

    const apply = (kind: 'h' | 'ul' | 'b') => {
        const el = ref.current;
        if (!el) return;
        const { selectionStart: a, selectionEnd: b } = el;

        if (kind === 'b') {
            const text = value.slice(a, b) || 'نص غامق';
            onChange(`${value.slice(0, a)}**${text}**${value.slice(b)}`);
            select(el, a + 2, a + 2 + text.length);
            return;
        }

        // line-based: prefix every selected line (or the current line)
        const lineStart = value.lastIndexOf('\n', a - 1) + 1;
        const nl = value.indexOf('\n', b);
        const lineEnd = nl === -1 ? value.length : nl;
        const prefix = kind === 'h' ? '## ' : '- ';
        const block = value.slice(lineStart, lineEnd) || (kind === 'h' ? 'عنوان' : 'عنصر');
        const next = block
            .split('\n')
            .map((l) => (l.startsWith(prefix) ? l : prefix + l.replace(/^(#{1,3}\s+|[-*]\s+)/, '')))
            .join('\n');
        onChange(value.slice(0, lineStart) + next + value.slice(lineEnd));
        select(el, lineStart + next.length, lineStart + next.length);
    };

    const tools = [
        { kind: 'h' as const, label: 'عنوان', icon: Heading2 },
        { kind: 'ul' as const, label: 'قائمة', icon: List },
        { kind: 'b' as const, label: 'غامق', icon: Bold },
    ];

    return (
        <Field label={label} error={error}>
            <div className="flex flex-wrap items-center gap-1.5">
                {tools.map(({ kind, label: l, icon: Icon }) => (
                    <Button key={kind} type="button" variant="outline" size="sm" className="min-h-10" onClick={() => apply(kind)} disabled={preview}>
                        <Icon /> {l}
                    </Button>
                ))}
                <Button
                    type="button"
                    variant={preview ? 'default' : 'outline'}
                    size="sm"
                    className="ms-auto min-h-10"
                    onClick={() => setPreview((p) => !p)}
                    aria-pressed={preview}
                >
                    معاينة
                </Button>
            </div>
            {preview ? (
                <div dir={dir} className="bg-background min-h-48 rounded-md border p-4">
                    {value.trim() ? <RichText text={value} /> : <p className="text-muted-foreground text-sm">مفيش نص لسه.</p>}
                </div>
            ) : (
                <textarea
                    ref={ref}
                    dir={dir}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    rows={14}
                    className={`${textareaClass} leading-7`}
                />
            )}
        </Field>
    );
}

export default function PageForm({ page, nextSort }: { page: PageData | null; nextSort: number }) {
    const form = useForm({
        title: page?.title ?? '',
        title_en: page?.title_en ?? '',
        slug: page?.slug ?? '',
        body: page?.body ?? '',
        body_en: page?.body_en ?? '',
        is_published: page?.is_published ?? false,
        sort: String(page?.sort ?? nextSort),
    });
    const err = form.errors as Record<string, string>;
    const [slugTouched, setSlugTouched] = useState(!!page);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (page) form.put(route('admin.pages.update', page.id), { preserveScroll: true });
        else form.post(route('admin.pages.store'), { preserveScroll: true });
    };

    const [lang, setLang] = useState<'ar' | 'en'>('ar');

    return (
        <AdminLayout title={page ? page.title : 'صفحة جديدة'} parents={[{ title: 'صفحات السياسات', href: route('admin.pages.index', {}, false) }]}>
            <form onSubmit={submit} className={formGrid}>
                <FormSection title="العنوان والرابط">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="العنوان" error={err.title}>
                            <Input value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} className="h-11" />
                        </Field>
                        <Field label="بالإنجليزي" error={err.title_en}>
                            <Input
                                dir="ltr"
                                value={form.data.title_en}
                                onChange={(e) =>
                                    form.setData((d) => ({ ...d, title_en: e.target.value, slug: slugTouched ? d.slug : slugify(e.target.value) }))
                                }
                                className="h-11"
                            />
                        </Field>
                    </div>
                    <Field label="الرابط" error={err.slug}>
                        <Input
                            dir="ltr"
                            value={form.data.slug}
                            onChange={(e) => {
                                setSlugTouched(true);
                                form.setData('slug', e.target.value.toLowerCase());
                            }}
                            placeholder="returns"
                            className="h-11"
                        />
                        <p className="text-muted-foreground text-xs" dir="ltr">
                            /page/{form.data.slug || '…'}
                        </p>
                    </Field>
                </FormSection>

                <FormSection
                    full
                    title="النص"
                    description="لو النص الإنجليزي فاضي، العربي هو اللي بيظهر."
                    actions={<LangSwitch value={lang} onChange={setLang} errors={{ ar: !!err.body, en: !!err.body_en }} />}
                >
                    {lang === 'ar' ? (
                        <BodyEditor
                            key="ar"
                            label="النص العربي"
                            dir="rtl"
                            value={form.data.body}
                            onChange={(v) => form.setData('body', v)}
                            error={err.body}
                        />
                    ) : (
                        <BodyEditor
                            key="en"
                            label="النص الإنجليزي"
                            dir="ltr"
                            value={form.data.body_en}
                            onChange={(v) => form.setData('body_en', v)}
                            error={err.body_en}
                        />
                    )}
                </FormSection>

                <FormSection title="النشر" className="lg:col-start-2 lg:row-start-1">
                    <div className="grid grid-cols-2 items-end gap-3">
                        <Field label="الترتيب في الفوتر" error={err.sort}>
                            <Input
                                type="number"
                                inputMode="numeric"
                                min={0}
                                value={form.data.sort}
                                onChange={(e) => form.setData('sort', e.target.value)}
                                className="h-11"
                            />
                        </Field>
                        <Check label="منشورة" checked={form.data.is_published} onChange={(v) => form.setData('is_published', v)} />
                    </div>
                </FormSection>

                <SaveBar processing={form.processing} label={page ? 'حفظ الصفحة' : 'إضافة الصفحة'} dirty={form.isDirty} />
            </form>
        </AdminLayout>
    );
}
