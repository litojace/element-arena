/**
 * The TikTok covers (docs/tiktok.md): 1080 × 1920 JPEGs in docs/tiktok/,
 * drawn in Chromium from the game's own art, fonts and colour tokens.
 *
 *   SCENES=ffa npx playwright test --config scripts/site-clips/playwright.config.ts \
 *     scripts/site-clips/scenes.spec.ts   # the battle backdrops
 *   npx tsx scripts/tiktok/make-covers.ts
 *
 * Before writing a cover it checks that everything marked `data-keep` sits
 * in TikTok's safe zone (safe-zone.ts) and that no letter falls back to a
 * font the page didn't load (tests/visual/font-fallback.ts); either failing
 * stops the bake. COVERS=1-game-intro,… makes only those. VIEWS=<folder>
 * also writes, for looking over, each cover as the profile grid crops it,
 * at phone-feed size (360 px wide) and with TikTok's UI zones shaded.
 * PW_CHROMIUM points at a Chromium already on the machine.
 */
import { chromium, type Page } from "@playwright/test";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { COVERS, type Cover } from "./covers";
import { figureFile } from "./figures";
import { coverPage } from "./layout";
import {
  COVER,
  FEED_UI,
  GRID_CROP,
  KEEP,
  outsideKeep,
  type Box,
} from "./safe-zone";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const OUT = path.join(ROOT, "docs/tiktok");
const TMP = mkdtempSync(path.join(tmpdir(), "tiktok-"));

/** Loads a page from a file, so it may read the repo's files, and waits for its fonts and pictures. */
async function load(page: Page, name: string, html: string) {
  const file = path.join(TMP, `${name}.html`);
  writeFileSync(file, html);
  await page.goto("file://" + file, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  // The cover page fits its words once its fonts are in (layout.ts FIT_SCRIPT).
  await page.evaluate(() => (window as { __fitted?: Promise<void> }).__fitted);
}

async function keptBoxes(page: Page) {
  return page.$$eval("[data-keep]", (els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        what: (el as HTMLElement).dataset.keep!,
        box: { x: r.x, y: r.y, width: r.width, height: r.height } as Box,
      };
    }),
  );
}

/** Draws one cover and writes it, or throws saying what is wrong. */
async function makeCover(page: Page, cover: Cover) {
  const b = cover.backdrop;
  if (b.kind === "battle" && !existsSync(path.join(ROOT, b.frame.file)))
    throw new Error(
      `${cover.file}: ${b.frame.file} missing (record it first, docs/tiktok.md)`,
    );
  await page.setViewportSize(COVER);
  const html = coverPage(cover, (f) => figureFile(f.art, TMP));
  await load(page, cover.file, html);
  const past = outsideKeep(cover.file, await keptBoxes(page));
  if (past.length) throw new Error(past.join("\n"));
  await assertNoFontFallback(page, `docs/tiktok/${cover.file}.jpg`);
  const file = path.join(OUT, `${cover.file}.jpg`);
  await page.screenshot({ path: file, type: "jpeg", quality: 92 });
  return file;
}

/** The cover as people meet it: the grid's crop, the phone's feed, and TikTok's UI shaded. */
async function writeViews(page: Page, cover: Cover, file: string, dir: string) {
  const src = "file://" + file;
  const shade = "rgba(224,20,58,.45)";
  const views: [string, { width: number; height: number }, string][] = [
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
      "safe-zone",
      { width: 540, height: 960 },
      `<img src="${src}" style="position:absolute;width:540px">
       <i style="position:absolute;left:0;right:0;top:0;height:${FEED_UI.top / 2}px;background:${shade}"></i>
       <i style="position:absolute;left:0;right:0;bottom:0;height:${FEED_UI.bottom / 2}px;background:${shade}"></i>
       <i style="position:absolute;right:0;top:0;bottom:0;width:${FEED_UI.right / 2}px;background:${shade}"></i>
       <i style="position:absolute;left:0;right:0;top:${GRID_CROP.y / 2}px;height:${GRID_CROP.height / 2}px;outline:2px dashed #000"></i>
       <i style="position:absolute;left:${KEEP.left / 2}px;top:${KEEP.top / 2}px;width:${(KEEP.right - KEEP.left) / 2}px;height:${(KEEP.bottom - KEEP.top) / 2}px;outline:2px solid #0f0"></i>`,
    ],
  ];
  for (const [name, size, body] of views) {
    await page.setViewportSize(size);
    await load(
      page,
      `${cover.file}-${name}`,
      `<!doctype html><style>html,body{margin:0;overflow:hidden}</style><div style="position:relative;width:${size.width}px;height:${size.height}px;overflow:hidden">${body}</div>`,
    );
    await page.screenshot({
      path: path.join(dir, `${cover.file}-${name}.png`),
    });
  }
}

const only = process.env.COVERS?.split(",");
const views = process.env.VIEWS && path.resolve(process.env.VIEWS);
mkdirSync(OUT, { recursive: true });
if (views) mkdirSync(views, { recursive: true });
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
try {
  const page = await browser.newPage();
  for (const cover of COVERS.filter((c) => !only || only.includes(c.file))) {
    const file = await makeCover(page, cover);
    if (views) await writeViews(page, cover, file, views);
    console.log(
      `${path.relative(ROOT, file)}: ${cover.hook} / ${cover.accent ?? ""}`,
    );
  }
} finally {
  await browser.close();
}
