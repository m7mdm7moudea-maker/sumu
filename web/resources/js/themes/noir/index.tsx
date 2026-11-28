import type { Theme } from '../types';
import NoirFooter from './footer';
import NoirHeader from './header';
import { NoirProductCard } from './product-card';
import { noirDefaultLayout, noirSections, NoirShell } from './sections';

/** Black & gold night luxury: deep black, ivory text, gold hairlines and big calligraphic display type. Home is editable (visual editor). */
const theme: Theme = {
    name: 'noir',
    label: 'ليلي',
    description: 'بنفسجي ليلي غامق وذهبي فخم، وبالنهار عاجي ودهبي',
    swatches: ['#1A0A21', '#C9A45C', '#F5F1E8'],
    sections: noirSections,
    defaultLayout: noirDefaultLayout,
    HomeShell: NoirShell,
    Header: NoirHeader,
    Footer: NoirFooter,
    ProductCard: NoirProductCard,
};

export default theme;
