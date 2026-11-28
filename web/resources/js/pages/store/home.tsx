import { THEMES, useTheme } from '@/themes';
import type { HomeProps } from '@/themes/types';

/** Home page: each theme renders its own layout over the same data. */
export default function Home(props: HomeProps) {
    const theme = useTheme();
    const ThemeHome = theme.Home ?? THEMES.royal.Home!;
    return <ThemeHome {...props} />;
}
