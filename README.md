# VidGrab

**Paste a link. Keep the video.**

A video downloader for YouTube, X, TikTok, Facebook and Instagram links. **Honest status:** X is verified working on the built-in server; YouTube and TikTok often block datacenter servers (including the built-in Render one), so those may fail there and work best from a server on your own home connection; Facebook/Instagram are public-posts-only. The page says this up front per platform, with plain error reasons when a fetch is refused. — built the honest way: the web page is only a front-end; the fetching is done by a **small server you deploy on your own account**, so your downloads never pass through ad-stuffed third-party downloader sites.

## Why a server at all?

Browsers cannot pull video files from those platforms directly (signed URLs + CORS). Every "paste link, download" site is quietly running a server — usually someone else's, monetised with ads and who-knows-what logging. VidGrab gives you your own.

## Parts

- `site/` — the static page (GitHub Pages). Smart paste (clipboard button, share-text cleanup, share-target/deep-link prefill) → platform detection with honest per-platform status → quality presets (Best / Balanced ≤720p / Data saver ≤480p / Smallest) highlight the matching format → download buttons stream the file from your server. A server wake-up pill pings `/health` on load so free-tier cold starts are explained, not silent. A queue takes several links at once (share text cleaned, duplicates removed), fetches them one by one with per-item status, plain failure reasons and retry, and keeps ready download options for the visit; history (last 30, ready/downloaded/failed with filters) lives in the browser only and can be cleared any time. The server card is a switcher: the built-in server plus servers you save yourself (named, testable, last-answer time shown, stored in the browser only), fetch-patience presets (45s/90s/150s) with honest stall messages and cancel, and setup routes for Render, Railway and a home machine — with the plain note that a cloud server of your own is still a datacenter address for YouTube/TikTok, while a home connection helps but never guarantees.
- `server/` — a tiny Node server wrapping [yt-dlp](https://github.com/yt-dlp/yt-dlp):
  - `GET /health`
  - `GET /api/info?url=…` → title, thumbnail, duration, MP4 format list
  - `GET /api/download?url=…&format=…` → streams the file as an attachment
  - URL allowlist (the five platforms), no shell interpolation, arguments passed as an array.

## Deploy the server (about 10 minutes, free tier works)

**Render:** New → Web Service → connect this repo → root directory `server` → environment **Docker** → create. When it's live, copy its `https://…onrender.com` address into the VidGrab page's server card and save.

**Railway:** New Project → Deploy from repo → set root directory to `server` (it picks up the Dockerfile) → copy the public URL into the page.

**Your own machine/VPS:** `docker build -t vidgrab server/ && docker run -p 3000:3000 vidgrab`, or `cd server && npm install && node server.js` with `yt-dlp` and `ffmpeg` installed.

## Fair use

Only download videos you own, that are licensed for keeping (Creative Commons, public domain, your own uploads), or where the platform offers saving. Respect creators and each platform's terms.
