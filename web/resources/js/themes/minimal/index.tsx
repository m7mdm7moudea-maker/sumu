import type { Theme } from '../types';
import MinimalProductCard from './card';
import { MinimalFooter, MinimalHeader } from './chrome';
import { minimalDefaultLayout, minimalSections, MinimalShell } from './sections';

/** Serene: sand + linen, hairlines, light type, muted bronze details. */
const theme: Theme = {
    name: 'minimal',
    label: 'هادي',
    description: 'ألوان رملية فاتحة ومساحات واسعة',
    swatches: ['#F4EFE8', '#D8CBB8', '#3B3530'],
    sections: minimalSections,
    defaultLayout: minimalDefaultLayout,
    HomeShell: MinimalShell,
    Header: MinimalHeader,
    Footer: MinimalFooter,
    ProductCard: MinimalProductCard,
};

export default theme;
