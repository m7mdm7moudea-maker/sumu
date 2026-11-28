// 1200x630 share image: brand plum panel with the gold lockup + tagline, hero photo on the side.
const sharp = require('sharp');
const fs = require('fs');
const W = 1200, H = 630, PHOTO = 470;
(async () => {
    const src = 'D:/Work/sumu/photos/fb/' + fs.readdirSync('D:/Work/sumu/photos/fb').find((f) => f.startsWith('07_'));
    const photo = await sharp(src).resize(PHOTO, H, { fit: 'cover', position: 'attention' }).toBuffer();
    const logo = await sharp('D:/Work/sumu/web/public/media/logo-lockup-gold.png').resize({ height: 300 }).toBuffer();
    const text = Buffer.from(`<svg width="${W - PHOTO}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#E8D3A6"/><stop offset=".5" stop-color="#C9A45C"/><stop offset="1" stop-color="#B08A45"/></linearGradient></defs>
      <rect x="28" y="28" width="${W - PHOTO - 56}" height="${H - 56}" fill="none" stroke="#C9A45C" stroke-opacity=".45"/>
      <text x="50%" y="${H - 120}" text-anchor="middle" font-family="Arial" font-size="40" fill="url(#g)" direction="rtl">هُويةٌ تسمو بكِ</text>
      <text x="50%" y="${H - 70}" text-anchor="middle" font-family="Arial" font-size="22" fill="#F5EFE6" fill-opacity=".75" direction="rtl">خمارات ونقابات وفساتين — الدفع عند الاستلام</text>
    </svg>`);
    await sharp({ create: { width: W, height: H, channels: 3, background: '#2A0E31' } })
        .composite([
            { input: photo, left: 0, top: 0 },
            { input: text, left: PHOTO, top: 0 },
            { input: logo, left: PHOTO + Math.round((W - PHOTO - (await sharp(logo).metadata()).width) / 2), top: 70 },
        ])
        .jpeg({ quality: 82 })
        .toFile('D:/Work/sumu/web/public/media/og.jpg');
    console.log('og ok');
})();
