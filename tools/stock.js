// Licensed Unsplash photos (Unsplash License, commercial use OK) -> atelier slots, 3:4 WebP <=120KB.
const sharp = require('sharp');
const fs = require('fs');
const SRC = 'D:/Work/sumu/photos/stock/';
const OUT = 'D:/Work/sumu/web/public/media/atelier/';
const map = {
    'thread.webp': 'thread_EA0ppY9SZkA.jpg',
    'loom.webp': 'loom_OQ1LDghuOEk.jpg',
    'dye.webp': 'dye_QebtabTb30Y.jpg',
    'cutting.webp': 'sewing-2_Dq8XPlyHmoI.jpg',
    'rolls.webp': 'rolls_kgC99X3WH1w.jpg',
    'sewing.webp': 'sewing_jNKv4QohAk0.jpg',
};
(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    for (const [out, src] of Object.entries(map)) {
        let q = 74, buf;
        do {
            buf = await sharp(SRC + src).resize(1000, 1333, { fit: 'cover', position: 'attention' }).webp({ quality: q }).toBuffer();
            q -= 6;
        } while (buf.length > 120 * 1024 && q > 40);
        fs.writeFileSync(OUT + out, buf);
        console.log(out, Math.round(buf.length / 1024) + 'KB', 'q' + (q + 6));
    }
})();
