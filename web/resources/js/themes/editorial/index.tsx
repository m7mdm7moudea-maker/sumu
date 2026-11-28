import type { Theme } from '../types';
import { EditorialFooter, EditorialHeader } from './chrome';
import EditorialProductCard from './card';
import EditorialHome from './home';

/** High-fashion editorial: pure white, full-screen stacked banners, square corners, single plum accent. */
const theme: Theme = {
    name: 'editorial',
    label: 'تحريري',
    description: 'أبيض نقي وصور بملء الشاشة بروح مجلات الموضة',
    swatches: ['#FFFFFF', '#111111', '#4B1D56'],
    Home: EditorialHome,
    Header: EditorialHeader,
    Footer: EditorialFooter,
    ProductCard: EditorialProductCard,
    mainClassName: 'bg-white',
};

export default theme;
