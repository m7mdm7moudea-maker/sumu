import type { Theme } from '../types';
import NoirFooter from './footer';
import NoirHeader from './header';
import { NoirProductCard } from './product-card';
import { noirDefaultLayout, noirSections, NoirShell } from './sections';

/** Black & gold night luxury: deep black, ivory text, gold hairlines and big calligraphic display type. Home is editable (visual editor). */
const theme: Theme = {
    name: 'noir',
    label: 'ليلي',
    description: 'أسود عميق وذهبي فخم',
    swatches: ['#0B0B0C', '#C9A45C', '#F5F1E8'],
    sections: noirSections,
    defaultLayout: noirDefaultLayout,
    HomeShell: NoirShell,
    Header: NoirHeader,
    Footer: NoirFooter,
    ProductCard: NoirProductCard,
};

export default theme;
