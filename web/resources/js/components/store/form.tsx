import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Eye, EyeOff } from 'lucide-react';
import { type InputHTMLAttributes, type ReactNode, useState } from 'react';

/** Storefront form field: label, control, error or hint (shared by checkout and the account pages). */
export function Field({ label, error, hint, children, optional }: { label: string; error?: string; hint?: string; children: ReactNode; optional?: boolean }) {
    const { t } = useI18n();
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-plum-900">
                {label} {optional && <span className="text-muted-foreground font-normal">{t('(اختياري)')}</span>}
            </span>
            {children}
            {error ? <span className="mt-1.5 block text-sm text-destructive">{error}</span> : hint && <span className="text-muted-foreground mt-1.5 block text-xs">{hint}</span>}
        </label>
    );
}

export const inputCls = (err?: string) =>
    cn(
        'bg-card block h-13 w-full rounded-2xl px-4 py-3 text-base text-plum-950 ring-1 outline-none transition placeholder:text-plum-900/35 focus:ring-2 focus:ring-plum-500',
        err ? 'ring-destructive' : 'ring-black/10',
    );

/** Password input with a show/hide toggle (no "confirm password" field: easier on a phone). */
export function PasswordInput({ error, ...props }: InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
    const { t } = useI18n();
    const [shown, setShown] = useState(false);
    return (
        <span className="relative block">
            <input {...props} type={shown ? 'text' : 'password'} dir="ltr" className={cn(inputCls(error), 'pe-13 text-start')} />
            <button
                type="button"
                onClick={() => setShown((s) => !s)}
                className="text-plum-900/50 absolute inset-y-0 end-1 grid w-11 place-items-center rounded-full"
                aria-label={shown ? t('إخفاء كلمة السر') : t('إظهار كلمة السر')}
            >
                {shown ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
        </span>
    );
}

/** Primary storefront button (same look as the checkout submit). */
export const primaryBtn =
    'bg-plum-700 flex w-full items-center justify-center gap-2 rounded-full py-4 text-[17px] font-semibold text-white shadow-lg shadow-plum-900/20 transition active:scale-[0.98] disabled:opacity-50';
