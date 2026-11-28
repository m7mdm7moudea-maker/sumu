import { ContentRoot } from '@/content/content-root';
import { THEMES, useTheme } from '@/themes';
import type { HomeProps } from '@/themes/types';

/** Home page: editable sections when the theme supports them, otherwise the theme's fixed layout. */
export default function Home(props: HomeProps) {
    const theme = useTheme();
    if (theme.defaultLayout) return <ContentRoot theme={theme} data={props} />;
    if (theme.Home) return <theme.Home {...props} />;
    return <ContentRoot theme={THEMES.royal} data={props} />;
}
