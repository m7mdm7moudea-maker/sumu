// Builds numbered contact sheets (5 cols x 4 rows) from a folder of jpgs.
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const [dir, outDir] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).sort();
const T = 240, COLS = 5, ROWS = 4, PER = COLS * ROWS;

(async () => {
    fs.mkdirSync(outDir, { recursive: true });
    for (let s = 0; s * PER < files.length; s++) {
        const batch = files.slice(s * PER, (s + 1) * PER);
        const tiles = await Promise.all(batch.map(async (f, i) => {
            const n = f.slice(0, 2);
            const img = await sharp(path.join(dir, f)).resize(T, T, { fit: 'cover', position: 'attention' }).toBuffer();
            const label = Buffer.from(`<svg width="${T}" height="${T}"><rect x="0" y="0" width="44" height="30" fill="#000" opacity=".75"/><text x="6" y="22" font-size="20" font-family="Arial" font-weight="bold" fill="#fff">${n}</text></svg>`);
            const tile = await sharp(img).composite([{ input: label }]).toBuffer();
            return { input: tile, left: (i % COLS) * T, top: Math.floor(i / COLS) * T };
        }));
        await sharp({ create: { width: COLS * T, height: ROWS * T, channels: 3, background: '#fff' } })
            .composite(tiles).jpeg({ quality: 70 }).toFile(path.join(outDir, `sheet${s + 1}.jpg`));
    }
    console.log('sheets:', Math.ceil(files.length / PER));
})();
