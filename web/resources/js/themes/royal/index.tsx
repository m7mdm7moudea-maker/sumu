import type { Theme } from '../types';
import { royalDefaultLayout, royalSections, RoyalShell } from './sections';

/** The original design: royal plum + gold, Ruqaa calligraphy, rounded editorial cards. Home is editable (visual editor). */
const theme: Theme = {
    name: 'royal',
    label: 'ملكي',
    description: 'بنفسجي ملكي وذهبي بروح هوية البراند',
    swatches: ['#2A0E31', '#C9A45C', '#FBF8F3'],
    sections: royalSections,
    defaultLayout: royalDefaultLayout,
    HomeShell: RoyalShell,
    // Header, Footer and ProductCard: the defaults in layouts/store-layout.tsx and components/store/product-card.tsx
};

export default theme;
