import { usePage } from '@inertiajs/react';
import atelier from './atelier';
import edition from './edition';
import editorial from './editorial';
import minimal from './minimal';
import noir from './noir';
import renaissance from './renaissance';
import royal from './royal';
import type { Theme, ThemeName } from './types';

export const THEMES: Record<ThemeName, Theme> = { royal, edition, atelier, renaissance, editorial, minimal, noir };

export function useTheme(): Theme {
    const { theme } = usePage<{ theme: ThemeName }>().props;
    return THEMES[theme] ?? royal;
}
