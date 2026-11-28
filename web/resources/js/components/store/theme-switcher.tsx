import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { THEMES, useTheme } from '@/themes';
import { usePage } from '@inertiajs/react';
import { Check, Palette } from 'lucide-react';

/**
 * Floating "Design" button that lets the owner/client compare storefront themes on the same data.
 * Hidden when STORE_THEME_SWITCHER=false. Uses a full page load because <html data-theme> is server-rendered.
 */
export function ThemeSwitcher() {
    const { themeSwitcher, selectableThemes } = usePage<{ themeSwitcher: boolean; selectableThemes: string[] }>().props;
    const { t } = useI18n();
    const current = useTheme();
    if (!themeSwitcher) return null;

    const hrefFor = (name: string) => {
        if (typeof window === 'undefined') return `?theme=${name}`;
        const url = new URL(window.location.href);
        url.searchParams.set('theme', name);
        return url.pathname + url.search;
    };

    return (
        <Sheet>
            <SheetTrigger
                className="fixed bottom-5 left-1/2 z-30 inline-flex h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-black/80 px-4 text-[13px] font-semibold text-white shadow-lg backdrop-blur-md"
                style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
            >
                <Palette className="size-4" />
                {t('التصميم')}: {t(current.label)}
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-3xl border-0 p-0">
                <SheetTitle className="px-6 pt-6 text-lg">{t('اختاري تصميم الموقع')}</SheetTitle>
                <p className="text-muted-foreground px-6 pt-1 text-sm">{t('نفس المنتجات والبيانات، بأكتر من شكل للمقارنة.')}</p>
                <div className="grid gap-3 p-5 pb-8 sm:grid-cols-2">
                    {Object.values(THEMES)
                        .filter((theme) => selectableThemes.includes(theme.name))
                        .map((theme) => (
                        <a
                            key={theme.name}
                            href={hrefFor(theme.name)}
                            className={cn(
                                'flex items-center gap-4 rounded-2xl p-4 ring-1 transition',
                                theme.name === current.name ? 'ring-2 ring-black' : 'ring-black/10 hover:ring-black/30',
                            )}
                        >
                            <span className="flex shrink-0 overflow-hidden rounded-xl ring-1 ring-black/10">
                                {theme.swatches.map((c) => (
                                    <span key={c} className="h-12 w-5" style={{ backgroundColor: c }} />
                                ))}
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block font-semibold">{t(theme.label)}</span>
                                <span className="text-muted-foreground block text-xs leading-relaxed">{t(theme.description)}</span>
                            </span>
                            {theme.name === current.name && <Check className="size-5 shrink-0" />}
                        </a>
                    ))}
                </div>
            </SheetContent>
        </Sheet>
    );
}
