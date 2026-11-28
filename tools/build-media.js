// Turns selected brand photos into optimized WebP (2 widths) under web/public/media
// and writes web/database/data/media.json used by MediaSeeder.
const sharp = require(process.env.SHARP_PATH || 'sharp'); // SHARP_PATH: sharp installed outside the repo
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
    // khimar-triangle: no photos of its own yet (the photos once mapped here were the Syrian harmala)
    "harmala-syrian": {
        "أوف وايت": [5, 81], "كحلي": [6], "أسود": [7], "بني": [8], "برجاندي": [9], "بيج": [10], "جراي": [80], "رمادي غامق": [82],
    },
    "niqab-set-5": { "أسود": [41] },
    "niqab-taj": { "بيج": [42], "بترولي": [43], "بني": [44, 45], "برجاندي": [64, 66], "بنفسجي": [65, 67], "أسود": [68] },
    "winter-dress": { "أسود": [59, 60], "رمادي غامق": [61, 62], "كحلي": [63] },
    "skirt-rosaline": { "بترولي": [1], "بيج": [2] },
    "french-set-2pc": { "بيج": [84] },
    "wrist-cuff": { "أسود": [52, 55, 53], null: [54] },
};
// marketing posters: product on the left, text on the right -> keep the left part only
// framed renders / photos with a logo or a face at the top: crop by fractions of the image
const CROP = {
    1: { top: 0.17, bottom: 0.04, left: 0.03, right: 0.03 },
    2: { top: 0.17, bottom: 0.04, left: 0.03, right: 0.03 },
    84: { top: 0.17, bottom: 0.03, left: 0.16, right: 0.16 },
    6: { top: 0.1, bottom: 0, left: 0.25, right: 0 }, 7: { top: 0.18, bottom: 0, left: 0.05, right: 0.05 },
    8: { top: 0, bottom: 0, left: 0.3, right: 0 }, 9: { top: 0, bottom: 0, left: 0.22, right: 0 }, 10: { top: 0.1, bottom: 0, left: 0, right: 0 },
};
const POSTER = new Set([13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 34, 35, 38, 39]);

// brand / editorial images used by the storefront layout
const site = {
    'hero': 7, 'hero-alt': 6, 'collection': 25, 'colors': 36, 'fabric': 48, 'studio-navy': 6,
    'cat-khimar': 48, 'cat-niqab': 64, 'cat-dresses': 59, 'cat-skirts': 1, 'cat-accessories': 52,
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
        if (CROP[n]) { const m = await sharp(src).metadata(); const c = CROP[n]; img = img.extract({ left: Math.round(m.width * c.left), top: Math.round(m.height * c.top), width: Math.round(m.width * (1 - c.left - c.right)), height: Math.round(m.height * (1 - c.top - c.bottom)) }); }
        else if (POSTER.has(n)) { const m = await sharp(src).metadata(); img = img.extract({ left: 0, top: 0, width: Math.round(m.width * 0.58), height: m.height }); }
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
