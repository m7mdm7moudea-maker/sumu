import type { Theme } from '../types';
import { atelierDefaultLayout, atelierSections, AtelierShell } from './sections';

/**
 * "Atelier": Sumu's story from thread to khimar told as a board of chapters, inspired by Max Mara's
 * camel-fabric microsite. Open the box, follow the gold thread across six stations (thread → weave →
 * colour → cut → khimar → your door), each with a real photo and an editorial benefit block.
 * Warm camel paper base with plum/gold brand accents; header/footer reuse the defaults.
 * The home page is editable (visual editor): see sections.tsx.
 */
const theme: Theme = {
    name: 'atelier',
    label: 'أتيليه',
    description: 'حكاية القماش من الخيط للخمار بروح Max Mara',
    swatches: ['#F1E6D6', '#B9895A', '#4B1D56'],
    sections: atelierSections,
    defaultLayout: atelierDefaultLayout,
    HomeShell: AtelierShell,
};

export default theme;
