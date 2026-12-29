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
      const body = (infoMode === 'ok' && !decodeURIComponent(u).includes('youtube.com'))
        ? { ok: true, title: 'Test video', thumbnail: '', duration: 125, formats: [
            { id: 'best', label: 'Best quality (MP4, with audio)' },
            { id: '22', label: '720p MP4 · ~18 MB · with audio' },
            { id: '18', label: '360p MP4 · ~6 MB · with audio' } ] }
        : { ok: false, error: 'Sign in to confirm you are not a bot' };
      const send = () => req.respond({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) }).catch(() => {});
      if (infoMode === 'slow') { setTimeout(send, 4000); return; }
      return send();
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
    presets: document.querySelectorAll('#presetGrid .preset').length,
    presetOn: document.querySelector('#presetGrid .preset.on').dataset.preset,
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
  await page.click('#presetGrid .preset[data-preset="smallest"]');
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
  // queue: batch paste dedupes, unsupported ignored, fetch runs in order,
  // a blocked YouTube link fails alone with a plain reason + retry
  infoMode = 'ok';
  await page.evaluate(() => {
    document.getElementById('batchText').value =
      'first https://x.com/someone/status/111 then https://x.com/someone/status/111?utm_source=share ' +
      'https://example.com/nope https://www.youtube.com/watch?v=blocked1 and https://fb.watch/abc123';
  });
  await page.click('#btnAddBatch');
  m = await page.evaluate(() => ({
    items: document.querySelectorAll('#queueList .q-item').length,
    status: document.getElementById('queueStatus').innerText,
    count: document.getElementById('queueCount').innerText
  }));
  assert(m.items === 3, 'queue dedupe/unsupported: ' + JSON.stringify(m));
  assert(/Added 3/.test(m.status) && /unsupported/.test(m.status), 'queue add status: ' + m.status);
  await page.click('#btnFetchQueue');
  await page.waitForFunction(() => /Queue done/.test(document.getElementById('queueStatus').innerText), { timeout: 10000 });
  m = await page.evaluate(() => ({
    states: [...document.querySelectorAll('#queueList .state')].map(e => e.textContent.trim()),
    queueText: document.getElementById('queueList').innerText,
    history: document.querySelectorAll('#historyList .q-item').length,
    filters: document.getElementById('historyFilters').innerText,
    stopVisible: getComputedStyle(document.getElementById('btnStopQueue')).display !== 'none'
  }));
  assert(!m.stopVisible, 'stop button hidden when queue idle');
  assert(JSON.stringify(m.states) === JSON.stringify(['Ready', 'Failed', 'Ready']), 'queue states ' + m.states);
  assert(/blocked the server/.test(m.queueText) && /Retry/.test(m.queueText), 'failed item reason+retry: ' + m.queueText);
  assert(/Download/.test(m.queueText) && /All options/.test(m.queueText), 'ready item actions');
  assert(m.history >= 3 && /Failed/.test(m.filters), 'history recorded: ' + m.history + ' ' + m.filters);
  assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(m.queueText), 'emoji in queue');
  // history filter: failed only
  await page.click('[data-filter="failed"]');
  m = await page.evaluate(() => [...document.querySelectorAll('#historyList .state')].map(e => e.textContent.trim()));
  assert(m.length >= 1 && m.every(s => s === 'Failed'), 'history failed filter ' + m);
  await page.click('[data-filter="all"]');
  await page.evaluate(() => document.getElementById('queueCard').scrollIntoView());
  await new Promise(r => setTimeout(r, 300));
  await page.screenshot({ path: path.join(__dirname, 'test-screenshot-queue.png') });
  // history survives reload; queue (session formats) does not pretend to
  await page.reload({ waitUntil: 'networkidle0' });
  m = await page.evaluate(() => ({
    history: document.querySelectorAll('#historyList .q-item').length,
    queueEmpty: /queue is empty/.test(document.getElementById('queueList').innerText),
    stored: JSON.parse(localStorage.getItem('vidgrab-history') || '[]').length
  }));
  assert(m.history >= 3 && m.stored >= 3, 'history persisted ' + JSON.stringify(m));
  assert(m.queueEmpty, 'queue empty after reload');
  // clear history works
  await page.click('#btnClearHistory');
  m = await page.evaluate(() => document.getElementById('historyList').innerText);
  assert(/Nothing here yet/.test(m), 'history cleared: ' + m);
  // Day 3: patience presets, setup routes, server switcher, cancel
  await page.click('.preset[data-patience="patient"]');
  m = await page.evaluate(() => ({
    on: document.querySelector('[data-patience="patient"]').classList.contains('on'),
    stored: localStorage.getItem('vidgrab-patience'),
    grid: document.querySelectorAll('#patienceGrid .preset').length
  }));
  assert(m.on && m.stored === 'patient' && m.grid === 3, 'patience preset ' + JSON.stringify(m));
  await page.click('[data-route="home"]');
  m = await page.evaluate(() => document.getElementById('routePanel').innerText);
  assert(/docker build -t vidgrab/.test(m) && /https tunnel/.test(m) && /never a guarantee/.test(m), 'home route honest: ' + m);
  await page.click('[data-route="render"]');
  m = await page.evaluate(() => document.getElementById('routePanel').innerText);
  assert(/datacenter address/.test(m) && /may block it/.test(m), 'render route honest: ' + m);
  // invalid address rejected plainly, nothing switched
  await page.evaluate(() => { document.getElementById('serverUrl').value = 'not a url'; });
  await page.click('#btnSaveServer');
  m = await page.evaluate(() => ({
    status: document.getElementById('serverStatus').innerText,
    active: document.getElementById('activeServer').innerText
  }));
  assert(/does not look like a server address/.test(m.status) && /Built-in/.test(m.active), 'invalid server rejected: ' + JSON.stringify(m));
  // add + switch to own cloud server (health mocked), then back + remove
  await page.evaluate(() => {
    document.getElementById('serverName').value = 'My Cloud';
    document.getElementById('serverUrl').value = 'my-vidgrab.onrender.com';
  });
  await page.click('#btnSaveServer');
  await page.waitForFunction(() => /Server awake/.test(document.getElementById('serverPillText').innerText), { timeout: 8000 });
  m = await page.evaluate(() => ({
    active: document.getElementById('activeServer').innerText,
    rows: document.querySelectorAll('#serverList .server-row').length,
    list: document.getElementById('serverList').innerText,
    stored: JSON.parse(localStorage.getItem('vidgrab-servers') || '[]'),
    activeUrl: localStorage.getItem('vidgrab-server')
  }));
  assert(/My Cloud/.test(m.active) && /your server/i.test(m.active), 'switched to own server: ' + m.active);
  assert(m.rows === 2 && m.stored.length === 1 && m.stored[0].url === 'https://my-vidgrab.onrender.com', 'saved server stored normalised: ' + JSON.stringify(m.stored));
  assert(m.activeUrl === 'https://my-vidgrab.onrender.com', 'active url ' + m.activeUrl);
  assert(/last answered in/.test(m.list), 'health answer shown: ' + m.list);
  assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(m.list + m.active), 'emoji in server switcher');
  await page.evaluate(() => document.getElementById('serverCard').scrollIntoView());
  await new Promise(r => setTimeout(r, 300));
  await page.screenshot({ path: path.join(__dirname, 'test-screenshot-server.png') });
  await page.click('#serverList [data-sact="use"]');
  await page.waitForFunction(() => /Built-in/.test(document.getElementById('activeServer').innerText), { timeout: 8000 });
  await page.click('#serverList [data-sact="remove"]');
  m = await page.evaluate(() => ({
    rows: document.querySelectorAll('#serverList .server-row').length,
    stored: JSON.parse(localStorage.getItem('vidgrab-servers') || '[]').length
  }));
  assert(m.rows === 1 && m.stored === 0, 'saved server removed ' + JSON.stringify(m));
  // cancel a slow fetch: plain status, no failed history entry
  infoMode = 'slow';
  await page.evaluate(() => { const i = document.getElementById('url'); i.value = 'https://x.com/someone/status/999'; i.dispatchEvent(new Event('input', { bubbles: true })); window.scrollTo(0, 0); });
  await page.click('#btnFetch');
  await page.waitForSelector('#cancelRow:not(.hidden)', { timeout: 8000 });
  await page.click('#btnCancelFetch');
  await page.waitForFunction(() => /Fetch cancelled/.test(document.getElementById('status').innerText), { timeout: 8000 });
  m = await page.evaluate(() => ({
    history: document.getElementById('historyList').innerText,
    cancelHidden: document.getElementById('cancelRow').classList.contains('hidden'),
    errHidden: document.getElementById('errCard').classList.contains('hidden')
  }));
  assert(/Nothing here yet/.test(m.history), 'cancel not recorded as failure: ' + m.history);
  assert(m.cancelHidden && m.errHidden, 'cancel UI reset ' + JSON.stringify(m));
  infoMode = 'ok';
  // patience survives reload
  await page.reload({ waitUntil: 'networkidle0' });
  m = await page.evaluate(() => document.querySelector('[data-patience="patient"]').classList.contains('on'));
  assert(m, 'patience persisted across reload');
  await page.setViewport({ width: 360, height: 740 });
  await new Promise(r => setTimeout(r, 300));
  m = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth - innerWidth }));
  assert(m.overflow <= 1, 'mobile overflow ' + m.overflow);
  await page.screenshot({ path: path.join(__dirname, 'test-screenshot-mobile.png'), fullPage: true });
  assert(!errors.length, errors.join('; '));
  await browser.close(); server.close();
  console.log('VidGrab browser tests passed (zero-emoji DOM, smart paste, honest status, presets, error reasons, queue+history, server switcher+patience+cancel, responsive)');
})().catch(e => { console.error(e); server.close(); process.exit(1); });
