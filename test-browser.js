const puppeteer = require('/home/hatch/workspace/demo-video/node_modules/puppeteer');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, 'site'), types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
(async () => {
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle0' });
  // platform chip detection still works
  await page.type('#url', 'https://www.youtube.com/watch?v=abc123');
  await new Promise(r => setTimeout(r, 200));
  let m = await page.evaluate(() => ({
    svgs: document.querySelectorAll('svg.ic').length,
    text: document.body.innerText,
    attrs: [...document.querySelectorAll('[placeholder],[aria-label]')].map(e => (e.placeholder || '') + (e.getAttribute('aria-label') || '')).join(' '),
    overflow: document.documentElement.scrollWidth - innerWidth,
    ytOn: document.querySelector('.plat[data-p="youtube"]').classList.contains('on'),
    othersOff: [...document.querySelectorAll('.plat:not([data-p="youtube"])')].every(e => !e.classList.contains('on')),
    chipsWithSvg: [...document.querySelectorAll('.plat')].filter(e => e.querySelector('svg.ic')).length,
    serverVal: document.getElementById('serverUrl').value,
    fetchBtn: document.getElementById('btnFetch').innerText
  }));
  assert(m.svgs >= 20, 'svg count ' + m.svgs);
  assert(m.ytOn && m.othersOff, 'youtube chip detection');
  assert(m.chipsWithSvg === 5, 'brand icons in all 5 chips: ' + m.chipsWithSvg);
  assert(m.serverVal === 'https://vidgrab-server-139k.onrender.com', 'default server ' + m.serverVal);
  assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(m.text + m.attrs), 'emoji in DOM');
  assert(!m.text.includes('→'), 'arrow glyph in DOM');
  assert(m.overflow <= 1, 'desktop overflow ' + m.overflow);
  await page.screenshot({ path: path.join(__dirname, 'test-screenshot-desktop.png'), fullPage: true });
  await page.setViewport({ width: 360, height: 740 });
  await new Promise(r => setTimeout(r, 300));
  m = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth - innerWidth }));
  assert(m.overflow <= 1, 'mobile overflow ' + m.overflow);
  await page.screenshot({ path: path.join(__dirname, 'test-screenshot-mobile.png'), fullPage: true });
  assert(!errors.length, errors.join('; '));
  await browser.close(); server.close();
  console.log('VidGrab browser tests passed (zero-emoji DOM, chip detection, responsive)');
})().catch(e => { console.error(e); server.close(); process.exit(1); });
