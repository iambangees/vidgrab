const assert = require('assert'), fs = require('fs'), path = require('path');
const I = require('./site/icons.js');
assert(Object.keys(I.ICONS).length >= 20, 'registry size ' + Object.keys(I.ICONS).length);
for (const n of ['downloadPlay','youtube','xBrand','tiktok','facebook','instagram','download','search','save','plug','checkCircle','alert','info','bulb','clock','gear','server','shield','arrowRight','spinner','link','film','external','grid','clipboard','crown','scale','leaf','feather','refresh','wifi','gauge','queue','history','trash','copy','plus','stop','layers','play','check','bolt','timer','hourglass','home','cloud','terminal','swap'])
  assert(I.ICONS[n], 'missing icon ' + n);
const files = ['index.html', 'icons.js', 'helpers.js', 'sw.js'];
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
for (const s of ['https://vidgrab-server-139k.onrender.com', 'vidgrab-server', '/health', '/api/info?url=', '/api/download?url='])
  assert(html.includes(s), 'logic string missing: ' + s);
const helpers = fs.readFileSync(path.join(__dirname, 'site', 'helpers.js'), 'utf8');
for (const s of ['youtube\\.com|youtu\\.be', 'twitter\\.com|x\\.com', 'tiktok\\.com', 'facebook\\.com|fb\\.watch', 'instagram\\.com', 'blocked-often', 'Verified working'])
  assert(helpers.includes(s), 'helper logic missing: ' + s);
assert(html.includes('helpers.js'), 'helpers.js not loaded');
assert(html.includes('btnPaste') && html.includes('presetGrid') && html.includes('detectCard') && html.includes('serverPill'), 'smart-paste UI missing');
assert(html.includes('serverList') && html.includes('patienceGrid') && html.includes('routeTabs') && html.includes('btnCancelFetch') && html.includes('vidgrab-servers'), 'server switcher UI missing');
assert(html.includes('queueCard') && html.includes('batchText') && html.includes('historyList') && html.includes('vidgrab-history'), 'queue/history UI missing');
// SW bumped + icons.js cached
const sw = fs.readFileSync(path.join(__dirname, 'site', 'sw.js'), 'utf8');
assert(sw.includes('vidgrab-pwa-v11'), 'SW not v11');
assert(sw.includes('"./icons.js"'), 'icons.js not in SW ASSETS');
assert(sw.includes('"./helpers.js"'), 'helpers.js not in SW ASSETS');
assert(sw.includes('no-cache'), 'SW not network-first');
console.log(`VidGrab icon tests passed (${Object.keys(I.ICONS).length} icons, ${used.size} used in page)`);
