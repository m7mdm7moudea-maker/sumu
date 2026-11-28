import type { Theme } from '../types';
import RoyalHome from './home';

/** The original design: royal plum + gold, Ruqaa calligraphy, rounded editorial cards. */
const theme: Theme = {
    name: 'royal',
    label: 'ملكي',
    description: 'بنفسجي ملكي وذهبي بروح هوية البراند',
    swatches: ['#2A0E31', '#C9A45C', '#FBF8F3'],
    Home: RoyalHome,
    // Header, Footer and ProductCard: the defaults in layouts/store-layout.tsx and components/store/product-card.tsx
};

export default theme;
