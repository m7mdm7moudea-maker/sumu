import { usePage } from '@inertiajs/react';
import editorial from './editorial';
import minimal from './minimal';
import noir from './noir';
import royal from './royal';
import type { Theme, ThemeName } from './types';

export const THEMES: Record<ThemeName, Theme> = { royal, editorial, minimal, noir };

export function useTheme(): Theme {
    const { theme } = usePage<{ theme: ThemeName }>().props;
    return THEMES[theme] ?? royal;
}
