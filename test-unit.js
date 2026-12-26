const assert = require('assert');
const H = require('./site/helpers.js');
let n = 0; const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (v, m) => { assert(v, m); n++; };

// extractUrl: messy share text, trailing punctuation, unsupported first
eq(H.extractUrl('Check this https://x.com/a/status/123 via app'), 'https://x.com/a/status/123');
eq(H.extractUrl('(see https://youtu.be/abc123).'), 'https://youtu.be/abc123');
eq(H.extractUrl('link https://example.com/v then https://www.tiktok.com/@a/video/1 end'), 'https://www.tiktok.com/@a/video/1');
eq(H.extractUrl('no links here'), '');
eq(H.extractUrl(''), '');
eq(H.extractUrl(null), '');

// detect + honest status
eq(H.detect('https://www.youtube.com/watch?v=x'), 'youtube');
eq(H.detect('https://twitter.com/a/status/1'), 'x');
eq(H.detect('https://fb.watch/abc'), 'facebook');
eq(H.detect('https://example.com'), null);
eq(H.platformById('x').status, 'verified');
eq(H.platformById('youtube').status, 'blocked-often');
eq(H.platformById('tiktok').status, 'blocked-often');
ok(/datacenter/.test(H.platformById('youtube').note), 'yt note honest');
ok(!/verified/i.test(H.platformById('tiktok').badge), 'tiktok never claimed verified');

// linkKind
eq(H.linkKind('https://youtube.com/shorts/abc'), 'Short');
eq(H.linkKind('https://instagram.com/reel/abc'), 'Reel');
eq(H.linkKind('https://x.com/a/status/1'), 'Post');
eq(H.linkKind('https://vm.tiktok.com/abc/'), 'Shared link');

// quality presets
const fmts = [
  { id: 'best', label: 'Best quality (MP4, with audio)' },
  { id: '137', label: '1080p MP4 · ~40 MB · video only' },
  { id: '22', label: '720p MP4 · ~18 MB · with audio' },
  { id: '18', label: '360p MP4 · ~6 MB · with audio' },
  { id: '59', label: '480p MP4 · ~9 MB · with audio' }
];
eq(fmts[H.pickFormat(fmts, 'best')].id, 'best');
eq(fmts[H.pickFormat(fmts, 'balanced')].id, '22', 'balanced <=720 with audio');
eq(fmts[H.pickFormat(fmts, 'saver')].id, '59', 'saver <=480');
eq(fmts[H.pickFormat(fmts, 'smallest')].id, '18');
eq(H.pickFormat([], 'best'), -1);
eq(fmts[H.pickFormat(fmts, 'bogus')].id, '22', 'unknown preset defaults balanced cap');
const onlyBig = [{ id: 'best', label: 'Best' }, { id: '137', label: '1080p MP4 · video only' }];
eq(onlyBig[H.pickFormat(onlyBig, 'saver')].id, '137', 'all above cap -> smallest available');
eq(H.formatHeight({ label: 'no height' }), null);
eq(H.formatHeight({ height: 720, label: '' }), 720);
eq(H.PRESETS.length, 4);

// error classification
eq(H.classifyError('Sign in to confirm you are not a bot', 'youtube').kind, 'blocked');
eq(H.classifyError('HTTP Error 403: Forbidden', 'tiktok').kind, 'blocked');
eq(H.classifyError('This account is private', 'instagram').kind, 'private');
eq(H.classifyError('This video is age-restricted', 'youtube').kind, 'age');
eq(H.classifyError('Video unavailable', 'youtube').kind, 'gone');
eq(H.classifyError('Unsupported URL', 'x').kind, 'unsupported');
eq(H.classifyError('Failed to fetch', 'x').kind, 'network');
eq(H.classifyError('something odd', 'x').kind, 'unknown');
ok(/home connection/.test(H.classifyError('403', 'youtube').detail), 'blocked gives honest fix');
ok(/never ask for your password/.test(H.classifyError('private', 'x').detail), 'private reassurance');

// duration
eq(H.formatDuration(65), '1:05');
eq(H.formatDuration(3661), '1:01:01');
eq(H.formatDuration(0), '0:00');
eq(H.formatDuration(null), '');

// queue: batch extraction, dedupe, unsupported counting
const batch = 'one https://x.com/a/status/1 two https://x.com/a/status/1?utm_source=share ' +
  'https://example.com/nope https://youtu.be/abc, and https://www.tiktok.com/@a/video/9.';
eq(JSON.stringify(H.extractUrls(batch)),
  JSON.stringify(['https://x.com/a/status/1', 'https://youtu.be/abc', 'https://www.tiktok.com/@a/video/9']));
eq(H.countUrls(batch), 5);
eq(H.extractUrls('nothing here').length, 0);
eq(H.urlKey('https://X.com/A/status/1/?utm_medium=x#frag'), 'https://x.com/a/status/1');
eq(H.urlKey('https://youtube.com/watch?v=abc&utm_source=s'), 'https://youtube.com/watch?v=abc');
ok(H.urlKey('https://youtube.com/watch?v=abc') !== H.urlKey('https://youtube.com/watch?v=xyz'), 'video id kept in key');

// history: entry validation, dedupe-to-top, cap, parse garbage, filters
eq(H.makeHistoryEntry({ url: 'https://example.com/x' }), null);
eq(H.makeHistoryEntry({ url: 'https://x.com/a/status/1', status: 'bogus' }).status, 'ready');
const e1 = H.makeHistoryEntry({ url: 'https://x.com/a/status/1', title: '  Hello   world ', status: 'ready', duration: 65.4, at: 1000 });
eq(e1.title, 'Hello world'); eq(e1.duration, 65); eq(e1.platform, 'x');
let hist = H.addHistory([], e1);
hist = H.addHistory(hist, H.makeHistoryEntry({ url: 'https://youtu.be/abc', status: 'failed', errorKind: 'blocked', at: 2000 }));
eq(hist.length, 2); eq(hist[0].platform, 'youtube');
hist = H.addHistory(hist, H.makeHistoryEntry({ url: 'https://x.com/a/status/1?utm_source=z', status: 'downloaded', formatLabel: '720p', at: 3000 }));
eq(hist.length, 2, 'refetch dedupes'); eq(hist[0].status, 'downloaded');
let capped = [];
for (let i = 0; i < 40; i++) capped = H.addHistory(capped, H.makeHistoryEntry({ url: 'https://x.com/a/status/' + i, at: i }));
eq(capped.length, H.HISTORY_CAP);
eq(H.parseHistory('not json').length, 0);
eq(H.parseHistory('[{"url":"https://example.com"},{"url":"https://x.com/a/status/1","status":"failed"}]').length, 1);
eq(H.filterHistory(hist, 'all').length, 2);
eq(H.filterHistory(hist, 'failed').length, 1);
eq(H.filterHistory(hist, 'ready').length, 0);

// queue summary + relative time
const qs = H.queueSummary([{ status: 'waiting' }, { status: 'ready' }, { status: 'ready' }, { status: 'failed' }, { status: 'fetching' }]);
eq(qs.total, 5); eq(qs.ready, 2); eq(qs.waiting, 1); eq(qs.fetching, 1);
const now = 1700000000000;
eq(H.relativeTime(now - 30000, now), 'just now');
eq(H.relativeTime(now - 5 * 60000, now), '5 mins ago');
eq(H.relativeTime(now - 3 * 3600000, now), '3 hrs ago');
eq(H.relativeTime(now - 2 * 86400000, now), '2 days ago');

console.log(`VidGrab unit tests passed (${n} assertions)`);
