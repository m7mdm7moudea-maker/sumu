#!/usr/bin/env node
/**
 * Verifies that every Arabic translation key used by the storefront exists in web/lang/en.json.
 * - JS side: any quoted string containing Arabic in pages/store, components/store, layouts/store-layout.tsx
 *   (covers t('…') and keys held in arrays and later passed to t(variable)).
 * - PHP side: __('…') in the listed controllers/requests/actions/middleware/blade.
 * Usage: node tools/check-i18n.js   (exit code 1 when keys are missing)
 */
const fs = require('fs');
const path = require('path');

const web = path.join(__dirname, '..', 'web');
const en = JSON.parse(fs.readFileSync(path.join(web, 'lang', 'en.json'), 'utf8'));

const arabic = /[؀-ۿ]/;
// Arabic literals that are data/logic, not UI copy.
const IGNORE = new Set(['فساتين', 'العربية', 'ع']);
// Config values passed through __(config(...)) in PHP.
const EXTRA = ['سُمو', 'هُويةٌ تسمو بكِ'];

function walk(p) {
    const st = fs.statSync(p);
    if (st.isFile()) return [p];
    return fs.readdirSync(p).flatMap((f) => walk(path.join(p, f)));
}

const jsFiles = [
    ...walk(path.join(web, 'resources/js/pages/store')),
    ...walk(path.join(web, 'resources/js/components/store')),
    path.join(web, 'resources/js/layouts/store-layout.tsx'),
].filter((f) => /\.tsx?$/.test(f));

const phpFiles = [
    'app/Http/Controllers/Store/StoreController.php',
    'app/Http/Controllers/Store/CheckoutController.php',
    'app/Http/Requests/PlaceOrderRequest.php',
    'app/Actions/PlaceOrder.php',
    'app/Http/Middleware/HandleInertiaRequests.php',
    'resources/views/app.blade.php',
].map((f) => path.join(web, f));

const used = new Map(); // key -> first file
const add = (k, f) => k && !used.has(k) && used.set(k, path.relative(web, f));

const jsLiteral = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g;
const phpCall = /__\(\s*'((?:[^'\\]|\\.)*)'/g;

for (const f of jsFiles) {
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(jsLiteral)) {
        const s = m[1] ?? m[2];
        if (arabic.test(s) && !IGNORE.has(s)) add(s, f);
    }
}
for (const f of phpFiles) {
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(phpCall)) add(m[1].replace(/\\'/g, "'"), f);
}
for (const k of EXTRA) add(k, path.join(web, 'config/store.php'));

const missing = [...used].filter(([k]) => !(k in en));
const unused = Object.keys(en).filter((k) => !used.has(k));

console.log(`keys used: ${used.size}, en.json entries: ${Object.keys(en).length}`);
if (unused.length) console.log(`(info) ${unused.length} en.json entries not found in scanned files:\n  ` + unused.join('\n  '));
if (missing.length) {
    console.log(`\nMISSING ${missing.length}:`);
    for (const [k, f] of missing) console.log(`  [${f}] ${k}`);
    process.exit(1);
}
console.log('0 missing');
