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
  await page.setRequestInterception(true);
  let infoMode = 'ok';
  page.on('request', req => {
    const u = req.url();
    if (u.includes('onrender.com/health')) return req.respond({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, service: 'vidgrab' }) });
    if (u.includes('onrender.com/api/info')) {
      const body = infoMode === 'ok'
        ? { ok: true, title: 'Test video', thumbnail: '', duration: 125, formats: [
            { id: 'best', label: 'Best quality (MP4, with audio)' },
            { id: '22', label: '720p MP4 · ~18 MB · with audio' },
            { id: '18', label: '360p MP4 · ~6 MB · with audio' } ] }
        : { ok: false, error: 'Sign in to confirm you are not a bot' };
      return req.respond({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) });
    }
    req.continue();
  });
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
  // smart paste: share text is cleaned, honest YT status shown
  m = await page.evaluate(() => ({
    val: document.getElementById('url').value,
    detect: document.getElementById('detectCard').innerText,
    detectVisible: !document.getElementById('detectCard').classList.contains('hidden'),
    presets: document.querySelectorAll('.preset').length,
    presetOn: document.querySelector('.preset.on').dataset.preset,
    pill: document.getElementById('serverPill').className + '|' + document.getElementById('serverPillText').innerText,
    pasteBtn: !!document.getElementById('btnPaste'),
    dots: document.querySelectorAll('.plat .dot').length
  }));
  assert(m.detectVisible && /Often blocked here/.test(m.detect), 'honest YT badge: ' + m.detect);
  assert(/datacenter/.test(m.detect), 'detect note explains block');
  assert(m.presets === 4 && m.presetOn === 'balanced', 'preset picker ' + m.presets + '/' + m.presetOn);
  assert(/awake/.test(m.pill), 'server pill awake: ' + m.pill);
  assert(m.pasteBtn && m.dots === 5, 'paste button + status dots');
  await page.evaluate(() => { const i = document.getElementById('url'); i.value = 'Check this out https://x.com/someone/status/123456 via the app'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  m = await page.evaluate(() => ({ val: document.getElementById('url').value, detect: document.getElementById('detectCard').innerText }));
  assert(m.val === 'https://x.com/someone/status/123456', 'share text extracted: ' + m.val);
  assert(/Verified working/.test(m.detect), 'X verified badge: ' + m.detect);
  // fetch with mocked server: balanced preset highlights 720p
  await page.click('#btnFetch');
  await page.waitForSelector('#resultCard:not(.hidden)', { timeout: 8000 });
  m = await page.evaluate(() => ({
    rec: document.querySelector('.fmt.rec .fmt-label span').textContent,
    tag: document.querySelector('.rec-tag').textContent,
    dur: document.getElementById('vdur').innerText
  }));
  assert(/720p/.test(m.rec) && /Balanced/.test(m.tag), 'balanced recommendation: ' + JSON.stringify(m));
  assert(/2:05/.test(m.dur), 'duration format ' + m.dur);
  // switching preset moves recommendation to smallest
  await page.click('.preset[data-preset="smallest"]');
  m = await page.evaluate(() => document.querySelector('.fmt.rec .fmt-label span').textContent);
  assert(/360p/.test(m), 'smallest recommendation: ' + m);
  await page.screenshot({ path: path.join(__dirname, 'test-screenshot-smartpaste.png'), fullPage: true });
  // error classification: bot-block message becomes plain reason + retry
  infoMode = 'blocked';
  await page.click('#btnFetch');
  await page.waitForSelector('#errCard:not(.hidden)', { timeout: 8000 });
  m = await page.evaluate(() => document.getElementById('errCard').innerText);
  assert(/blocked the server/.test(m) && /home connection/.test(m) && /Retry fetch/.test(m), 'error card: ' + m);
  assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(m), 'emoji in error card');
  await page.screenshot({ path: path.join(__dirname, 'test-screenshot-desktop.png'), fullPage: true });
  await page.setViewport({ width: 360, height: 740 });
  await new Promise(r => setTimeout(r, 300));
  m = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth - innerWidth }));
  assert(m.overflow <= 1, 'mobile overflow ' + m.overflow);
  await page.screenshot({ path: path.join(__dirname, 'test-screenshot-mobile.png'), fullPage: true });
  assert(!errors.length, errors.join('; '));
  await browser.close(); server.close();
  console.log('VidGrab browser tests passed (zero-emoji DOM, smart paste, honest status, presets, error reasons, responsive)');
})().catch(e => { console.error(e); server.close(); process.exit(1); });
