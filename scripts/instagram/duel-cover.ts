/**
 * Reel 25's cover (docs/instagram.md, "Post 25 reposted"), redone at the
 * owner's request (14 Dec) in the TikTok covers' look (docs/tiktok.md,
 * cover 3): the two champions as big cut-outs drawn by the game's
 * creatureSvg, each on its element's colour, split by Poster's slanted ink
 * edge, with a VS. The same file is the Reel's story.
 *
 *   npx tsx scripts/instagram/duel-cover.ts   # -> apps/site/social/25-duel-reel-cover.jpg
 *
 * Names, elements, roles and the court are read from packages/shared. The
 * result is never on it: the caption says only that it's 1–2.
 *
 * Instagram's Reel UI covers the bottom ~320 px and the right ~140 px, and
 * the profile grid shows the middle 3:4 (y 240 to 1680), and the story's
 * bars cover the top 260 and bottom 330 px, so every word sits in x 60–940,
 * y 270–1590 (checked before the file is written, with the font-fallback
 * check). VIEWS=<folder> also writes the grid's crop and the
 * picture at 360 px wide.
 */
import { chromium, type Page } from "@playwright/test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ARENAS, CHARACTERS } from "../../packages/shared/src/index";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { POSTER_FONTS } from "../shared/poster-fonts.mjs";
import { figureFile } from "../tiktok/figures";
import { COVER, GRID_CROP, outsideKeep, type Box } from "../tiktok/safe-zone";
import { elementColour, token } from "../tiktok/tokens";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const OUT = path.join(ROOT, "apps/site/social/25-duel-reel-cover.jpg");
const TMP = mkdtempSync(path.join(tmpdir(), "reel-cover-"));
const url = (p: string) => "file://" + path.resolve(ROOT, p);

/**
 * Where words may go: inside the grid's 3:4 (y 240 to 1680), clear of the
 * Reel's buttons (the right 140 px, the bottom ~320 px) and, since the same
 * file is the Reel's story, of the story's bars (the top 260 px, the bottom
 * 330 px: docs/instagram.md).
 */
const KEEP = { left: 60, top: 270, right: 940, bottom: 1590 };

type Champion = (typeof CHARACTERS)[keyof typeof CHARACTERS];
const champion = (id: string): Champion => {
  const c = (CHARACTERS as Record<string, Champion>)[id];
  if (!c) throw new Error(`reel cover: no champion "${id}" in packages/shared`);
  return c;
};
const arenaName = (id: string) => {
  const a = (ARENAS as Record<string, { name: string }>)[id];
  if (!a) throw new Error(`reel cover: no arena "${id}" in packages/shared`);
  return a.name;
};

/** Reel 25: Sunbara against Cindrake on Neon Rooftop (scripts/pvp-video). */
const LEFT = champion("sunbara");
const RIGHT = champion("cindrake");
const COURT = arenaName("neon-rooftop");

const esc = (s: string) =>
  s.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!,
  );

/**
 * The kicker's parts joined by " · ", each part with the dot before it held
 * together, so a line can break only before a dot, never after it (LEAD,
 * 14 Dec: no line ends on the separator); DROP_DOTS then hides the dot of a
 * part that starts a line.
 */
const kicker = (parts: string[]) =>
  parts
    .map((p, i) => `<span>${i ? "<i>· </i>" : ""}${esc(p)}</span>`)
    .join(" ");

/** The split's slant: the ink edge runs from (TOP_X, 0) to (BOTTOM_X, 1920). */
const TOP_X = 610;
const BOTTOM_X = 370;

function page(): string {
  const left = figureFile({ champion: LEFT.id }, TMP);
  const right = figureFile({ champion: RIGHT.id }, TMP);
  const label = (c: Champion, side: "l" | "r") =>
    `<div class="label ${side}" data-keep="${c.id}"><b>${esc(c.name)}</b><span>${esc(c.element)} · ${esc(c.role)}</span></div>`;
  return `<!doctype html><meta charset="utf-8"><style>
${POSTER_FONTS}
* { box-sizing: border-box; }
:root { --ink: ${token("--ink")}; --paper: ${token("--paper")}; font-synthesis: none; }
html, body { margin: 0; overflow: hidden; background: var(--ink); }
.page { position: relative; width: ${COVER.width}px; height: ${COVER.height}px; overflow: hidden; }
.side { position: absolute; inset: 0; background: radial-gradient(circle, rgba(0,0,0,.16) 2.8px, transparent 3.6px) 0 0 / 18px 18px, var(--c); }
.side.r { clip-path: polygon(${TOP_X}px 0, 100% 0, 100% 100%, ${BOTTOM_X}px 100%); }
.edge { position: absolute; inset: 0; background: var(--ink); clip-path: polygon(${TOP_X - 9}px 0, ${TOP_X + 9}px 0, ${BOTTOM_X + 9}px 100%, ${BOTTOM_X - 9}px 100%); }
/* A cream spotlight behind each fighter, as cover 3's. */
.spot { position: absolute; width: 760px; height: 760px; border-radius: 50%; background: radial-gradient(closest-side, var(--paper) 0%, var(--paper) 55%, color-mix(in srgb, var(--paper) 40%, transparent) 75%, transparent 100%); }
.fig { position: absolute; width: auto; filter: drop-shadow(12px 12px 0 rgba(0,0,0,.28)); }
.flow { position: absolute; left: ${KEEP.left}px; top: ${KEEP.top}px; width: ${KEEP.right - KEEP.left}px; display: flex; flex-direction: column; align-items: flex-start; gap: 22px; }
.brand { display: block; height: 160px; width: auto; }
.kicker span { white-space: nowrap; }
.kicker i { font-style: normal; }
.kicker { max-width: 480px; font: 800 30px/1.2 Archivo; text-transform: uppercase; letter-spacing: .05em; color: var(--ink); }
.punch { margin-left: 14px; background: var(--ink); padding: 14px 32px 18px 26px; transform: skewX(-10deg); box-shadow: 10px 10px 0 rgba(0,0,0,.3); }
.punch span { display: block; transform: skewX(10deg); font: 400 100px/1 Anton; text-transform: uppercase; color: var(--paper); white-space: nowrap; }
.vs { position: absolute; left: 540px; top: 1180px; transform: translate(-50%, -50%) rotate(-8deg); background: var(--paper); border: 8px solid var(--ink); box-shadow: 12px 12px 0 rgba(0,0,0,.3); padding: 6px 26px 12px; font: 400 130px/1 Anton; color: var(--ink); }
.label { position: absolute; top: 1470px; display: flex; flex-direction: column; gap: 6px; }
.label.l { left: ${KEEP.left}px; }
.label.r { right: ${COVER.width - KEEP.right}px; align-items: flex-end; }
.label b { font: 400 64px/1 Anton; text-transform: uppercase; color: var(--ink); }
.label span { font: 800 28px/1.1 Archivo; text-transform: uppercase; letter-spacing: .04em; color: var(--ink); }
</style>
<div class="page">
  <div class="side" style="--c:${elementColour(LEFT.element)}"></div>
  <div class="side r" style="--c:${elementColour(RIGHT.element)}"></div>
  <div class="edge"></div>
  <div class="spot" style="left:-150px;top:760px"></div>
  <div class="spot" style="left:470px;top:760px"></div>
  <img class="fig" src="${url(left)}" style="left:-60px;top:760px;height:700px">
  <img class="fig" src="${url(right)}" style="left:430px;top:720px;height:740px">
  <div class="vs" data-keep="vs">VS</div>
  ${label(LEFT, "l")}
  ${label(RIGHT, "r")}
  <div class="flow">
    <img class="brand" data-keep="wordmark" src="${url("apps/client/public/assets/wordmark.svg")}" alt="TussleTails">
    <div class="kicker" data-keep="kicker">${kicker(["1v1 duel", COURT, "full match"])}</div>
    <div class="punch" data-keep="hook"><span>Bet on the healer?</span></div>
  </div>
</div>`;
}

/** In the page: hides the leading dot of each kicker part that starts a line. */
const DROP_DOTS = () => {
  const parts = [...document.querySelectorAll<HTMLElement>(".kicker span")];
  parts.forEach((part, i) => {
    if (i && part.offsetTop > parts[i - 1].offsetTop)
      part.querySelector("i")?.remove();
  });
};

async function keptBoxes(p: Page) {
  return p.$$eval("[data-keep]", (els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        what: (el as HTMLElement).dataset.keep!,
        box: { x: r.x, y: r.y, width: r.width, height: r.height } as Box,
      };
    }),
  );
}

async function show(p: Page, name: string, html: string) {
  const file = path.join(TMP, `${name}.html`);
  writeFileSync(file, html);
  await p.goto("file://" + file, { waitUntil: "load" });
  await p.evaluate(() =>
    Promise.all([
      document.fonts.load("400 100px Anton", "A"),
      document.fonts.load("800 30px Archivo", "A"),
    ]).then(() => document.fonts.ready.then(() => undefined)),
  );
}

const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
try {
  const p = await browser.newPage();
  await p.setViewportSize(COVER);
  await show(p, "cover", page());
  await p.evaluate(DROP_DOTS);
  const past = outsideKeep("25-duel-reel-cover", await keptBoxes(p), KEEP);
  if (past.length) throw new Error(past.join("\n"));
  await assertNoFontFallback(p, path.relative(ROOT, OUT));
  await p.screenshot({ path: OUT, type: "jpeg", quality: 92 });
  console.log(path.relative(ROOT, OUT));
  const views = process.env.VIEWS && path.resolve(process.env.VIEWS);
  if (views) {
    mkdirSync(views, { recursive: true });
    const src = "file://" + OUT;
    for (const [name, size, body] of [
      [
        "grid",
        { width: 270, height: 360 },
        `<img src="${src}" style="position:absolute;width:270px;top:${(-GRID_CROP.y * 270) / COVER.width}px">`,
      ],
      [
        "feed-360",
        { width: 360, height: 640 },
        `<img src="${src}" style="width:360px">`,
      ],
      [
        "reel-ui",
        { width: 540, height: 960 },
        `<img src="${src}" style="position:absolute;width:540px"><i style="position:absolute;left:0;right:0;bottom:0;height:160px;background:rgba(224,20,58,.45)"></i><i style="position:absolute;right:0;top:0;bottom:0;width:70px;background:rgba(224,20,58,.45)"></i><i style="position:absolute;left:0;right:0;top:${GRID_CROP.y / 2}px;height:${GRID_CROP.height / 2}px;outline:2px dashed #000"></i>`,
      ],
    ] as const) {
      await p.setViewportSize(size);
      await show(
        p,
        name,
        `<!doctype html><style>html,body{margin:0;overflow:hidden}</style><div style="position:relative;width:${size.width}px;height:${size.height}px;overflow:hidden">${body}</div>`,
      );
      await p.screenshot({ path: path.join(views, `reel25-${name}.png`) });
    }
  }
} finally {
  await browser.close();
}
