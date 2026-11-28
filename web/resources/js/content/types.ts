import type { HomeProps } from '@/themes/types';
import type { LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';

/**
 * Visual editor contract.
 *
 * A page is a list of SectionInstance (stored as JSON per site + page + theme, see App\Support\PageContent).
 * Every section type — the theme's own ("royal.hero") or the shared library ("lib.banner") — is a SectionDef:
 * a component that renders from `props`, the fields the editor shows for those props, and the defaults.
 *
 * Text is bilingual: { ar, en? }. When `en` is empty the Arabic text is looked up in lang/en.json,
 * so the built-in defaults keep their existing translations.
 * Images are plain URLs from /media (built assets) or /storage/content (editor uploads, 500/1000/1600 widths).
 * Links are relative paths, #anchors, https://, tel: or mailto: (the server drops anything else).
 */

export interface Bi {
    ar: string;
    en?: string;
}

export interface SectionInstance<P = Record<string, unknown>> {
    id: string;
    type: string;
    hidden?: boolean;
    props: P;
}

interface FieldBase {
    key: string;
    label: string;
    hint?: string;
    /** show this field only while a sibling select / toggle has this value (e.g. the reviews source) */
    showIf?: { key: string; value: string | boolean };
}

export type Field =
    /** bilingual single line (value: Bi). In titles, wrap a word in [brackets] to highlight it. */
    | (FieldBase & { kind: 'text' })
    /** same in both languages — numbers, codes (value: string) */
    | (FieldBase & { kind: 'plain' })
    /** bilingual paragraph (value: Bi) */
    | (FieldBase & { kind: 'textarea' })
    /** image URL (value: string) — upload or pick */
    | (FieldBase & { kind: 'image'; aspect?: string })
    /** link (value: string) */
    | (FieldBase & { kind: 'link' })
    | (FieldBase & { kind: 'select'; options: { value: string; label: string }[] })
    | (FieldBase & { kind: 'toggle' })
    | (FieldBase & { kind: 'number'; min?: number; max?: number })
    /** category slug from the store's categories (value: string) */
    | (FieldBase & { kind: 'category' })
    /** one product (value: product slug; '' = none) */
    | (FieldBase & { kind: 'product' })
    /** several products in the chosen order (value: product id[]) */
    | (FieldBase & { kind: 'products'; max?: number })
    /** a colour of the product chosen in the sibling field `productKey` (value: colour name) */
    | (FieldBase & { kind: 'productColor'; productKey: string })
    /** several colours in the chosen order (value: variant id[]) */
    | (FieldBase & { kind: 'colors'; max?: number })
    /** one product (value: product slug; '' = none) */
    | (FieldBase & { kind: 'product' })
    /** several products in the chosen order (value: product id[]) */
    | (FieldBase & { kind: 'products'; max?: number })
    /** a colour of the product chosen in the sibling field `productKey` (value: colour name) */
    | (FieldBase & { kind: 'productColor'; productKey: string })
    /** several colours in the chosen order (value: variant id[]) */
    | (FieldBase & { kind: 'colors'; max?: number })
    /** date (value: 'YYYY-MM-DD' or '') */
    | (FieldBase & { kind: 'date' })
    /** repeatable items (value: object[]) */
    | (FieldBase & { kind: 'list'; itemLabel: string; fields: Field[]; max?: number; newItem: () => Record<string, unknown> });

export interface SectionProps<P> {
    id: string;
    props: P;
    /** the same catalogue data the home page receives */
    data: HomeProps;
}

export interface SectionDef<P = any> {
    /** "<theme>.<name>" or "lib.<name>" */
    type: string;
    /** Arabic, shown in the editor */
    label: string;
    description: string;
    icon: LucideIcon;
    fields: Field[];
    defaults: () => P;
    Component: ComponentType<SectionProps<P>>;
}

export interface ContentProp {
    page: string;
    theme: string;
    /** published sections; null = theme default */
    sections: SectionInstance[] | null;
    /** only for staff with content.manage */
    editor?: {
        draft: SectionInstance[] | null;
        published_at: string | null;
        can_revert: boolean;
        themes: string[];
    };
}

/** Short random id for new sections/items (matches the server rule [a-z0-9-]{1,40}). */
export const uid = () => Math.random().toString(36).slice(2, 12);

export const bi = (ar: string, en?: string): Bi => (en ? { ar, en } : { ar });
