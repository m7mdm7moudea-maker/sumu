import type { SectionDef } from '../types';
import { banner } from './banner';
import { faq } from './faq';
import { gallery } from './gallery';
import { launch } from './launch';
import { products } from './products';
import { testimonials } from './testimonials';
import { textImage } from './text-image';
import { whatsapp } from './whatsapp';

/** Shared section templates usable in every theme (type "lib.<name>"). Styled only with theme tokens. */
export const LIBRARY: SectionDef[] = [banner, textImage, products, launch, testimonials, faq, gallery, whatsapp];
