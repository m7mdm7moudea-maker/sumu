// Turns selected brand photos into optimized WebP (2 widths) under web/public/media
// and writes web/database/data/media.json used by MediaSeeder.
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SRC = 'D:/Work/sumu/photos/fb';
const OUT = 'D:/Work/sumu/web/public/media';
const MANIFEST = 'D:/Work/sumu/web/database/data/media.json';

// photo number -> [product slug, variant color | null]
const products = {
    "khimar-round": {
        "زيتي": [13, 16, 15, 17],
        "بيج": [48, 23, 34],
        "كافيه": [51, 73, 24],
        "بني": [70, 69, 71, 72],
        "رصاصي": [49, 38],
        "أسود": [21, 35],
        "أوف وايت": [47, 18],
        "برجاندي": [22, 39],
        "مينت": [50, 58],
        "لافندر": [56, 20],
        "بيبي روز": [76, 75, 19],
        "روز": [57, 46],
    },
    "khimar-triangle": {
        "أوف وايت": [5], "أسود": [7], "بني": [8], "برجاندي": [9], "بيج": [10], "جراي": [80, 82], null: [6],
    },
};
// marketing posters: product on the left, text on the right -> keep the left part only
const POSTER = new Set([13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 34, 35, 38, 39]);

// brand / editorial images used by the storefront layout
const site = {
    'hero': 7, 'hero-alt': 6, 'collection': 25, 'colors': 36, 'fabric': 48, 'studio-navy': 6,
    'cat-khimar': 48, 'cat-niqab': 64, 'cat-dresses': 45, 'cat-skirts': 1,
    'look-1': 69, 'look-2': 49, 'look-3': 56, 'look-4': 66, 'look-5': 50, 'look-6': 73,
    'review-1': 27, 'review-2': 28, 'review-3': 29, 'review-4': 30, 'review-5': 31, 'review-6': 33, 'review-7': 26,
    'logo-full': 85, 'cover': 4,
};

const file = (n) => fs.readdirSync(SRC).find((f) => f.startsWith(String(n).padStart(2, '0') + '_'));

async function webp(n, name, widths = [1000, 500]) {
    const src = path.join(SRC, file(n));
    const out = {};
    for (const w of widths) {
        const dest = path.join(OUT, `${name}-${w}.webp`);
        let img = sharp(src).rotate();
        if (POSTER.has(n)) { const m = await sharp(src).metadata(); img = img.extract({ left: 0, top: 0, width: Math.round(m.width * 0.58), height: m.height }); }
        await img.resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toFile(dest);
        out[w] = `media/${name}-${w}.webp`;
    }
    return out;
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const manifest = { products: [], site: {} };
    for (const [slug, colors] of Object.entries(products)) {
        for (const [color, nums] of Object.entries(colors)) {
            for (const [i, n] of nums.entries()) {
                const name = `${slug}-${n}`;
                const sizes = await webp(n, name);
                manifest.products.push({ product: slug, color: color === 'null' ? null : color, sort: (POSTER.has(n) ? 20 : 0) + i, path: sizes[1000], thumb: sizes[500] });
            }
        }
    }
    for (const [key, n] of Object.entries(site)) {
        manifest.site[key] = await webp(n, key, key.startsWith('review') ? [800] : [1400, 700]);
    }
    // Logo: crop the mark out of the square brand image
    await sharp(path.join(SRC, file(85))).extract({ left: 380, top: 160, width: 840, height: 1180 }).resize({ height: 240 }).png().toFile(path.join(OUT, 'logo-mark.png'));
    fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1));
    const size = fs.readdirSync(OUT).reduce((s, f) => s + fs.statSync(path.join(OUT, f)).size, 0);
    console.log('images:', fs.readdirSync(OUT).length, 'total MB:', (size / 1e6).toFixed(1));
})();
