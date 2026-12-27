/**
 * The look the newcomer posts share: the PLAY screen's own backdrop, cards
 * and type (themes/poster/play-modes.css), its colors read from the game's
 * tokens. A slide is 1080 x 1350, words clear of its edges.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { POSTER_FONTS } from "../../shared/poster-fonts.mjs";
import { token } from "../../tiktok/tokens";

export const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../..",
);
export const FEED = { width: 1080, height: 1350 };
export const fileUrl = (file: string) => "file://" + path.join(ROOT, file);

const BASE = `${POSTER_FONTS}
* { box-sizing: border-box; margin: 0; }
:root { --ink: ${token("--ink")}; --paper: ${token("--paper")}; --gold: ${token("--gold")}; --hot: ${token("--hot")}; font-synthesis: none; }
body { width: ${FEED.width}px; height: ${FEED.height}px; overflow: hidden; color: var(--paper); font: 600 34px/1.3 Archivo;
  background:
    radial-gradient(circle, rgba(244, 234, 213, 0.08) 2.6px, transparent 3.6px) 0 0 / 18px 18px,
    radial-gradient(circle at 50% 55%, transparent 0 30%, rgba(13, 13, 15, 0.55) 85%),
    repeating-conic-gradient(from 0deg at 50% 55%, #2b1d5c 0 9deg, #1a2f63 9deg 18deg); }
.page { position: absolute; inset: 64px 64px 60px; display: flex; flex-direction: column; gap: 30px; }
.mark { height: 116px; display: block; }
.top { display: flex; justify-content: space-between; align-items: center; }
.count { font: 400 38px/1 Anton; color: var(--paper); font-variant-numeric: tabular-nums; }
h1 { font: 400 118px/1.12 Anton; text-transform: uppercase; text-wrap: balance; text-shadow: 6px 6px 0 var(--ink); }
.play { align-self: center; background: var(--gold); color: var(--ink); font: 400 54px/1 Anton; text-transform: uppercase; padding: 24px 66px; transform: skewX(-10deg); box-shadow: 10px 10px 0 var(--hot); white-space: nowrap; }
.play span { display: block; transform: skewX(10deg); }
.small { font-size: 24px; text-align: center; }`;

const WORDMARK = `<img class="mark" src="${fileUrl("apps/site/img/wordmark-ribbon.svg")}" alt="TussleTails">`;

/** One slide: the name and "2/8" on top, then `body`. */
export const slide = (at: number, of: number, body: string, css = "") =>
  `<!doctype html><meta charset="utf-8"><style>${BASE}${css}</style>
<div class="page"><div class="top">${WORDMARK}<span class="count">${at}/${of}</span></div>${body}</div>`;

/** The last slide's way in. */
export const PLAY_FREE = `<div class="play"><span>Play free</span></div><p class="small">Link in bio. In-App Purchases.</p>`;
