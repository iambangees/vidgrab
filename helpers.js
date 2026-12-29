/* VidGrab helpers — pure logic for smart paste, honest platform
   status, quality presets and error reasons. UMD so the page and
   the Node unit tests share exactly the same code. */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.VidGrabHelpers = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var PLATFORMS = [
    { id: "youtube", name: "YouTube", re: /(youtube\.com|youtu\.be)/i,
      status: "blocked-often", badge: "Often blocked here",
      note: "YouTube frequently blocks datacenter servers like the built-in one (bot checks). It may fail even for a public video — a server on your own home connection works far more reliably. We will still try." },
    { id: "x", name: "X / Twitter", re: /(twitter\.com|x\.com)/i,
      status: "verified", badge: "Verified working",
      note: "X links are verified working on the built-in server. Public posts only — protected accounts and deleted posts cannot be fetched." },
    { id: "tiktok", name: "TikTok", re: /tiktok\.com/i,
      status: "blocked-often", badge: "Often blocked here",
      note: "TikTok frequently blocks datacenter servers like the built-in one. It may fail even for a public video — a server on your own home connection works far more reliably. We will still try." },
    { id: "facebook", name: "Facebook", re: /(facebook\.com|fb\.watch)/i,
      status: "public-only", badge: "Public posts only",
      note: "Only public Facebook videos can be fetched. Anything behind a login, in a private group, or friends-only will be refused by Facebook." },
    { id: "instagram", name: "Instagram", re: /instagram\.com/i,
      status: "public-only", badge: "Public posts only",
      note: "Instagram puts most content behind a login wall. Public reels sometimes work; private accounts never will." }
  ];

  function platformById(id) {
    for (var i = 0; i < PLATFORMS.length; i++) if (PLATFORMS[i].id === id) return PLATFORMS[i];
    return null;
  }

  /* Pull the first supported video URL out of messy share text, e.g.
     "Check this out https://x.com/a/status/1 via the app". Trailing
     punctuation from sentences is trimmed. Returns "" if none. */
  function extractUrl(text) {
    if (!text) return "";
    var matches = String(text).match(/https?:\/\/[^\s<>"']+/gi) || [];
    for (var i = 0; i < matches.length; i++) {
      var u = matches[i].replace(/[)\].,;!?]+$/, "");
      if (detect(u)) return u;
    }
    return "";
  }

  function detect(u) {
    if (!u) return null;
    for (var i = 0; i < PLATFORMS.length; i++) if (PLATFORMS[i].re.test(u)) return PLATFORMS[i].id;
    return null;
  }

  /* What kind of link is it? Purely from the URL shape — labelled as
     a guess from the link, never presented as fetched fact. */
  function linkKind(u) {
    var s = String(u || "").toLowerCase();
    if (/\/shorts\//.test(s)) return "Short";
    if (/\/reel/.test(s)) return "Reel";
    if (/\/live/.test(s)) return "Live stream";
    if (/\/status\//.test(s)) return "Post";
    if (/\/video\//.test(s) || /\/videos\//.test(s) || /watch/.test(s) || /youtu\.be\//.test(s)) return "Video";
    if (/\/p\//.test(s)) return "Post";
    if (/vm\.tiktok\.com|vt\.tiktok\.com/.test(s)) return "Shared link";
    return "Link";
  }

  /* Quality presets. The server returns format labels like
     "720p MP4 · ~18 MB · with audio" plus a "best" entry. We parse
     the height back out; unknown heights are treated honestly as
     unknown, never invented. */
  var PRESETS = [
    { id: "best", name: "Best quality", icon: "crown", blurb: "Sharpest picture, biggest file" },
    { id: "balanced", name: "Balanced", icon: "scale", blurb: "Up to 720p — clear, kind to data" },
    { id: "saver", name: "Data saver", icon: "leaf", blurb: "Up to 480p — small download" },
    { id: "smallest", name: "Smallest", icon: "feather", blurb: "Lowest resolution offered" }
  ];

  function formatHeight(f) {
    if (!f) return null;
    if (typeof f.height === "number" && f.height > 0) return f.height;
    var m = /(\d{3,4})p/.exec(f.label || "");
    return m ? parseInt(m[1], 10) : null;
  }
  function hasAudio(f) { return /with audio/i.test((f && f.label) || "") || (f && f.id === "best"); }

  /* Index of the format a preset recommends, or -1. Prefers formats
     with audio; falls back to any format; "best" preset prefers the
     server's own best entry. */
  function pickFormat(formats, presetId) {
    if (!formats || !formats.length) return -1;
    var caps = { balanced: 720, saver: 480 };
    var bestIdx = -1;
    for (var i = 0; i < formats.length; i++) if (formats[i].id === "best") bestIdx = i;
    if (presetId === "best") return bestIdx >= 0 ? bestIdx : 0;

    var pool = formats.map(function (f, i) { return { f: f, i: i, h: formatHeight(f) }; })
      .filter(function (x) { return x.f.id !== "best" && x.h !== null; });
    if (!pool.length) return bestIdx >= 0 ? bestIdx : 0;
    var withAudio = pool.filter(function (x) { return hasAudio(x.f); });
    if (withAudio.length) pool = withAudio;

    if (presetId === "smallest") {
      pool.sort(function (a, b) { return a.h - b.h; });
      return pool[0].i;
    }
    var cap = caps[presetId] || 720;
    var under = pool.filter(function (x) { return x.h <= cap; })
      .sort(function (a, b) { return b.h - a.h; });
    if (under.length) return under[0].i;
    pool.sort(function (a, b) { return a.h - b.h; });
    return pool[0].i; /* everything is above the cap: smallest available */
  }

  /* Turn a raw server/network error into a plain reason + next step.
     Classification is from the error text only — when we cannot tell,
     we say so instead of guessing. */
  function classifyError(message, platformId) {
    var m = String(message || "").toLowerCase();
    var plat = platformById(platformId);
    var platName = plat ? plat.name : "The platform";
    if (/sign in to confirm|not a bot|bot check|captcha|403|forbidden|blocked|rate.?limit|too many requests|429/.test(m))
      return { kind: "blocked", title: platName + " blocked the server",
        detail: "This is the known datacenter block: the platform refused the built-in server, not your link. Trying again rarely helps. A server on your own home connection is the reliable fix — setup steps are in the server card below." };
    if (/private|login|log in|sign in|protected|friends only|requires authentication|cookies/.test(m))
      return { kind: "private", title: "That post is not public",
        detail: "The platform wants a logged-in account for this one. VidGrab only fetches public videos, and it will never ask for your password or cookies." };
    if (/age|18\+|mature/.test(m))
      return { kind: "age", title: "Age-gated video",
        detail: "The platform requires an age-verified account for this video, so the server cannot fetch it." };
    if (/removed|deleted|not found|404|unavailable|does not exist|no longer/.test(m))
      return { kind: "gone", title: "Video not found",
        detail: "The post may have been deleted, made private, or the link may be incomplete. Open it in the app to check it still plays." };
    if (/unsupported|invalid url|no video|no formats/.test(m))
      return { kind: "unsupported", title: "No downloadable video there",
        detail: "That link does not point at a video the server can read — it may be a photo post, a profile, or a live stream that has not started." };
    if (/cancelled by user|fetch cancelled/.test(m))
      return { kind: "cancelled", title: "Fetch cancelled",
        detail: "You stopped waiting — nothing was downloaded and the link is kept, so you can try again any time." };
    if (/timed out after|timeout after/.test(m))
      return { kind: "timeout", title: "The server took too long",
        detail: "VidGrab stopped waiting at your patience limit. That does not prove the link is bad: the free server may still be waking, the platform may be slow or refusing datacenter servers, or your connection may have stalled. Retry, pick a longer patience below, or switch to your own server in the server card." };
    if (/failed to fetch|network|timeout|timed out|load failed|abort/.test(m))
      return { kind: "network", title: "Could not reach the download server",
        detail: "The free server may still be waking up (that can take 30–60 seconds) or your connection dropped. Wait a moment and retry." };
    return { kind: "unknown", title: "The server could not fetch that video",
      detail: "The exact reason was not clear from the server's reply. It may be private, age-gated, removed, or the platform may be rate-limiting. The raw message is kept below for honesty." };
  }

  /* ---- Queue + history (Day 2) ----
     Batch paste: every supported link in a blob of share text,
     in order, duplicates removed. Unsupported links are counted
     by the caller via countUrls so nothing vanishes silently. */
  function extractUrls(text) {
    if (!text) return [];
    var matches = String(text).match(/https?:\/\/[^\s<>"']+/gi) || [];
    var out = [], seen = {};
    for (var i = 0; i < matches.length; i++) {
      var u = matches[i].replace(/[)\].,;!?]+$/, "");
      if (!detect(u)) continue;
      var key = urlKey(u);
      if (seen[key]) continue;
      seen[key] = true; out.push(u);
    }
    return out;
  }
  function countUrls(text) {
    if (!text) return 0;
    return (String(text).match(/https?:\/\/[^\s<>"']+/gi) || []).length;
  }

  /* Dedupe key: same video shared with tracking junk or a fragment
     is still the same video. Only utm_* params and the fragment go;
     everything else (video ids in the query) is kept. */
  function urlKey(u) {
    var s = String(u || "").trim().split("#")[0];
    var q = s.indexOf("?");
    if (q >= 0) {
      var base = s.slice(0, q);
      var keep = s.slice(q + 1).split("&").filter(function (p) {
        return p && !/^utm_/i.test(p);
      });
      s = keep.length ? base + "?" + keep.join("&") : base;
    }
    return s.replace(/\/+$/, "").toLowerCase();
  }

  var HISTORY_CAP = 30;
  var HISTORY_STATUSES = ["ready", "downloaded", "failed"];

  function cleanText(v, max) {
    return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max || 160);
  }

  /* One history entry. Only facts the server actually returned
     (title/duration) or the plain error kind — nothing invented.
     Stored in this browser only; the UI says so. */
  function makeHistoryEntry(input) {
    input = input || {};
    var url = cleanText(input.url, 500);
    if (!url || !detect(url)) return null;
    var status = HISTORY_STATUSES.indexOf(input.status) >= 0 ? input.status : "ready";
    return {
      url: url,
      platform: detect(url),
      title: cleanText(input.title, 160),
      status: status,
      errorKind: status === "failed" ? cleanText(input.errorKind, 30) : "",
      formatLabel: cleanText(input.formatLabel, 80),
      duration: (typeof input.duration === "number" && input.duration > 0) ? Math.round(input.duration) : null,
      at: (typeof input.at === "number" && input.at > 0) ? input.at : Date.now()
    };
  }

  /* Newest first, one entry per video (a refetch moves it to the
     top with its freshest state), capped so storage stays small. */
  function addHistory(list, entry, cap) {
    if (!entry) return (list || []).slice();
    var key = urlKey(entry.url);
    var out = [entry].concat((list || []).filter(function (e) {
      return e && urlKey(e.url) !== key;
    }));
    return out.slice(0, cap || HISTORY_CAP);
  }

  /* Validate whatever came out of localStorage — old or hand-edited
     data must never break the page. */
  function parseHistory(json) {
    var arr;
    try { arr = JSON.parse(json || "[]"); } catch (e) { return []; }
    if (!Array.isArray(arr)) return [];
    var out = [];
    for (var i = 0; i < arr.length && out.length < HISTORY_CAP; i++) {
      var e = makeHistoryEntry(arr[i]);
      if (e) out.push(e);
    }
    return out;
  }

  function filterHistory(list, filter) {
    if (!filter || filter === "all") return (list || []).slice();
    return (list || []).filter(function (e) { return e.status === filter; });
  }

  function queueSummary(items) {
    var s = { total: 0, waiting: 0, fetching: 0, ready: 0, failed: 0 };
    (items || []).forEach(function (it) {
      s.total++;
      if (s.hasOwnProperty(it.status)) s[it.status]++;
    });
    return s;
  }

  function relativeTime(at, now) {
    var diff = Math.max(0, (now || Date.now()) - at);
    var mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return mins + (mins === 1 ? " min ago" : " mins ago");
    var hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + (hrs === 1 ? " hr ago" : " hrs ago");
    var days = Math.floor(hrs / 24);
    if (days < 30) return days + (days === 1 ? " day ago" : " days ago");
    return new Date(at).toISOString().slice(0, 10);
  }

  /* ---- Servers + resilience (Day 3) ----
     The page can switch between the built-in server and servers
     the user runs themselves. Addresses are normalised and
     validated here so a typo fails plainly instead of silently
     fetching from nowhere. A home/LAN address is labelled home
     because that is the setup that helps with platforms that
     block datacenter IPs — still never a promise they work. */
  var SERVER_CAP = 6;
  var TIMEOUTS = [
    { id: "quick", name: "Quick", seconds: 45, icon: "bolt", blurb: "Give up after 45s — good when the server is already awake" },
    { id: "standard", name: "Standard", seconds: 90, icon: "timer", blurb: "90s — covers a free-tier cold start plus the fetch" },
    { id: "patient", name: "Patient", seconds: 150, icon: "hourglass", blurb: "2.5 minutes — slowest wakes and stubborn platforms" }
  ];
  function timeoutById(id) {
    for (var i = 0; i < TIMEOUTS.length; i++) if (TIMEOUTS[i].id === id) return TIMEOUTS[i];
    return TIMEOUTS[1];
  }

  function isPrivateHost(host) {
    var h = String(host || "").toLowerCase();
    if (h === "localhost" || /\.local$/.test(h)) return true;
    var m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
    if (!m) return false;
    var a = +m[1], b = +m[2];
    return a === 127 || a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
  }

  /* Accept what people actually paste: "my-server.onrender.com",
     "http://192.168.1.20:3000/", a full URL with a stray path.
     Returns "" for anything that is not an http(s) address.
     Credentials, query and fragment are dropped, never stored. */
  function normalizeServerUrl(raw) {
    var s = cleanText(raw, 300);
    if (!s || /\s/.test(s)) return "";
    if (!/^https?:\/\//i.test(s)) {
      var hostGuess = s.split("/")[0].split(":")[0];
      s = (isPrivateHost(hostGuess) ? "http://" : "https://") + s;
    }
    var u;
    try { u = new URL(s); } catch (e) { return ""; }
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    if (!u.hostname || u.hostname.indexOf(".") < 0 && u.hostname !== "localhost") return "";
    var path = u.pathname.replace(/\/+$/, "");
    return u.protocol + "//" + u.host + path;
  }

  function serverHost(url) {
    try { return new URL(url).host; } catch (e) { return String(url || ""); }
  }

  /* kind: builtin | home | yours. Cloud hosts are still "yours" —
     a datacenter address of your own can be blocked just like
     the built-in one, and the UI must not imply otherwise. */
  function serverKind(url, defaultUrl) {
    var n = normalizeServerUrl(url);
    if (!n) return "yours";
    if (defaultUrl && n === normalizeServerUrl(defaultUrl)) return "builtin";
    try { if (isPrivateHost(new URL(n).hostname)) return "home"; } catch (e) {}
    return "yours";
  }

  function makeServerEntry(name, url, defaultUrl) {
    var n = normalizeServerUrl(url);
    if (!n) return null;
    return {
      name: cleanText(name, 40) || serverHost(n),
      url: n,
      kind: serverKind(n, defaultUrl)
    };
  }

  /* Newest first, one entry per address, capped. The built-in
     server is never stored — the UI always offers it. */
  function addServer(list, entry, cap) {
    if (!entry || entry.kind === "builtin") return (list || []).slice();
    var out = [entry].concat((list || []).filter(function (e) {
      return e && normalizeServerUrl(e.url) !== entry.url;
    }));
    return out.slice(0, cap || SERVER_CAP);
  }

  function parseServers(json, defaultUrl) {
    var arr;
    try { arr = JSON.parse(json || "[]"); } catch (e) { return []; }
    if (!Array.isArray(arr)) return [];
    var out = [], seen = {};
    for (var i = 0; i < arr.length && out.length < SERVER_CAP; i++) {
      var e = arr[i] && makeServerEntry(arr[i].name, arr[i].url, defaultUrl);
      if (!e || e.kind === "builtin" || seen[e.url]) continue;
      seen[e.url] = true; out.push(e);
    }
    return out;
  }

  /* Honest stall wording: elapsed time is a fact, the cause is
     not known, so the message names the possibilities without
     picking one. */
  function stallMessage(elapsedSec, timeoutSec, platformName) {
    var who = platformName || "the platform";
    if (elapsedSec < 12)
      return "Asking the server about that video… " + elapsedSec + "s";
    if (elapsedSec < 35)
      return "Still working… " + elapsedSec + "s. The server may be waking up, or " + who + " may be slow to answer. You can cancel and retry any time.";
    return "Taking a long time… " + elapsedSec + "s of your " + timeoutSec + "s patience. This can be a cold start, a stalled connection, or " + who + " refusing the server — it does not prove the link is bad. Cancel, or let it run to the limit.";
  }

  function formatLatency(ms) {
    if (typeof ms !== "number" || ms < 0) return "";
    if (ms < 1000) return (Math.max(1, Math.round(ms / 100)) / 10) + "s";
    return Math.round(ms / 1000) + "s";
  }

  function formatDuration(sec) {
    if (!sec && sec !== 0) return "";
    sec = Math.round(sec);
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    var mm = h ? String(m).padStart(2, "0") : String(m);
    return (h ? h + ":" : "") + mm + ":" + String(s).padStart(2, "0");
  }

  return {
    PLATFORMS: PLATFORMS, PRESETS: PRESETS,
    platformById: platformById, extractUrl: extractUrl, detect: detect,
    linkKind: linkKind, formatHeight: formatHeight, pickFormat: pickFormat,
    classifyError: classifyError, formatDuration: formatDuration,
    extractUrls: extractUrls, countUrls: countUrls, urlKey: urlKey,
    makeHistoryEntry: makeHistoryEntry, addHistory: addHistory,
    parseHistory: parseHistory, filterHistory: filterHistory,
    queueSummary: queueSummary, relativeTime: relativeTime,
    HISTORY_CAP: HISTORY_CAP,
    TIMEOUTS: TIMEOUTS, timeoutById: timeoutById,
    normalizeServerUrl: normalizeServerUrl, serverHost: serverHost,
    serverKind: serverKind, isPrivateHost: isPrivateHost,
    makeServerEntry: makeServerEntry, addServer: addServer,
    parseServers: parseServers, stallMessage: stallMessage,
    formatLatency: formatLatency, SERVER_CAP: SERVER_CAP
  };
});
