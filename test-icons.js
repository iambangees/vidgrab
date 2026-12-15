const assert = require('assert'), fs = require('fs'), path = require('path');
const I = require('./site/icons.js');
assert(Object.keys(I.ICONS).length >= 20, 'registry size ' + Object.keys(I.ICONS).length);
for (const n of ['downloadPlay','youtube','xBrand','tiktok','facebook','instagram','download','search','save','plug','checkCircle','alert','info','bulb','clock','gear','server','shield','arrowRight','spinner','link','film','external','grid'])
  assert(I.ICONS[n], 'missing icon ' + n);
const files = ['index.html', 'icons.js', 'sw.js'];
const src = files.map(f => fs.readFileSync(path.join(__dirname, 'site', f), 'utf8')).join('\n');
assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(src), 'emoji/glyph left in source');
assert(!src.includes('→'), 'arrow glyph left in source');
// every data-icon / icon() name used in index.html must be registered
const html = fs.readFileSync(path.join(__dirname, 'site', 'index.html'), 'utf8');
const used = new Set();
for (const m of html.matchAll(/data-icon="([A-Za-z]+)"/g)) used.add(m[1]);
for (const m of html.matchAll(/icon\("([A-Za-z]+)"/g)) used.add(m[1]);
for (const m of html.matchAll(/setStatus\(\$\("[^"]+"\), "([A-Za-z]+)"/g)) used.add(m[1]);
assert(used.size >= 15, 'used icons ' + used.size);
for (const n of used) assert(I.ICONS[n], 'unregistered icon used: ' + n);
// logic preserved exactly
for (const s of ['https://vidgrab-server-139k.onrender.com', 'vidgrab-server', '/health', '/api/info?url=', '/api/download?url=',
                 'youtube\\.com|youtu\\.be', 'twitter\\.com|x\\.com', 'tiktok\\.com', 'facebook\\.com|fb\\.watch', 'instagram\\.com'])
  assert(html.includes(s), 'logic string missing: ' + s);
// SW bumped + icons.js cached
const sw = fs.readFileSync(path.join(__dirname, 'site', 'sw.js'), 'utf8');
assert(sw.includes('vidgrab-pwa-v7'), 'SW not v7');
assert(sw.includes('"./icons.js"'), 'icons.js not in SW ASSETS');
console.log(`VidGrab icon tests passed (${Object.keys(I.ICONS).length} icons, ${used.size} used in page)`);
