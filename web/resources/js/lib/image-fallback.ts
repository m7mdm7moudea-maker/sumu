/**
 * Image fallbacks for the storefront.
 *
 * 1. A product with no photos yet → a real photo from its section (dresses, khimars…), clearly labelled
 *    "photos coming soon" by ProductVisual so customers aren't misled.
 * 2. Any <img> that fails to load (deleted upload, bad link, offline) → a branded frame (pointed arch +
 *    eight-point star) drawn in the ACTIVE theme's colours, so it never shows the browser's broken icon.
 */

const CATEGORY_PHOTOS: Record<string, string> = {
    khimar: '/media/cat-khimar-700.webp',
    niqab: '/media/cat-niqab-700.webp',
    dresses: '/media/cat-dresses-700.webp',
    skirts: '/media/cat-skirts-700.webp',
};

/** A representative photo for a category slug (or a product slug prefix such as "dress-…"). */
export function categoryPhoto(slug?: string | null): string | null {
    if (!slug) return null;
    if (CATEGORY_PHOTOS[slug]) return CATEGORY_PHOTOS[slug];
    if (slug.startsWith('dress')) return CATEGORY_PHOTOS.dresses;
    if (slug.startsWith('khimar')) return CATEGORY_PHOTOS.khimar;
    if (slug.startsWith('niqab')) return CATEGORY_PHOTOS.niqab;
    if (slug.startsWith('skirt')) return CATEGORY_PHOTOS.skirts;
    return null;
}

const cache = new Map<string, string>();

function token(name: string, fallback: string): string {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
}

/** SVG data URI in the current theme's palette (cached per theme). */
export function brandPlaceholder(): string {
    const theme = document.documentElement.dataset.theme ?? 'edition';
    const hit = cache.get(theme);
    if (hit) return hit;

    const bgA = token('--color-cream', '#F6F0E6');
    const bgB = token('--color-plum-100', '#F2E9F3');
    const line = token('--color-gold-500', '#C9A45C');
    const ink = token('--color-plum-300', '#C4A9CB');
    // 8-point star = two overlapping squares
    const star = (cx: number, cy: number, r: number) =>
        `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}"/><rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" transform="rotate(45 ${cx} ${cy})"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bgA}"/><stop offset="1" stop-color="${bgB}"/></linearGradient></defs>
<rect width="300" height="400" fill="url(#g)"/>
<path d="M90 330V170c0-48 26-86 60-110 34 24 60 62 60 110v160" fill="none" stroke="${line}" stroke-width="2" opacity=".75"/>
<path d="M104 330V174c0-40 20-72 46-92 26 20 46 52 46 92v156" fill="none" stroke="${line}" stroke-width="1" opacity=".4"/>
<g fill="none" stroke="${line}" stroke-width="1.6" opacity=".9">${star(150, 205, 15)}</g>
<g fill="${ink}" opacity=".35">${star(150, 205, 5)}</g>
</svg>`;
    const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    cache.set(theme, uri);
    return uri;
}

/**
 * Site-wide safety net: listens (capture phase — image errors don't bubble) for failed <img> loads and swaps
 * in the theme placeholder once. Returns a cleanup function.
 */
export function installImageFallback(): () => void {
    const onError = (e: Event) => {
        const img = e.target;
        if (!(img instanceof HTMLImageElement) || img.dataset.fallback === 'done') return;
        img.dataset.fallback = 'done';
        img.removeAttribute('srcset');
        img.removeAttribute('sizes');
        img.src = brandPlaceholder();
        img.style.objectFit = 'cover';
    };
    window.addEventListener('error', onError, true);

    // images that already failed before React hydrated / the listener attached
    document.querySelectorAll('img').forEach((img) => {
        if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) img.dispatchEvent(new Event('error'));
    });

    return () => window.removeEventListener('error', onError, true);
}
