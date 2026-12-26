/**
 * Reel 28: the App Store preview's iPad cut, approved by the owner on 18 Dec
 * ("Duyệt video preview"), set in a 9:16 Instagram Reel (owner, 19 Dec:
 * "Dựng bản Reel"; docs/instagram.md, "Post 28, the iPad preview as a Reel").
 *
 *   SRC=<tussletails-preview-ipad.mp4> TIMELINE=<timeline.json> \
 *     npx tsx scripts/instagram/ipad-reel.ts
 *   # -> instagram/28-ipad-reel.mp4 and 28-ipad-reel-cover.jpg (also its story)
 *
 * The preview is not filmed again: the game only runs held sideways (a
 * portrait window shows the turn-your-phone gate), and the cut is the one
 * the owner approved. So the 4:3 picture sits whole, full width
 * (1080 × 810), in the middle of the Reel, untouched by any word. Above
 * it, the TUSSLETAILS wordmark the preview itself uses; below it, the name
 * of the mode on screen, as PLAY and the Lobby call it, beside a block in
 * that mode's colour (the same --mode-* edge the preview's caption plates
 * carry). The preview's own lines ("Cute creatures. Zero chill." …) are
 * burned into the picture and read at this size, so they are not said
 * twice. The top wordmark waits until the preview's own small one in the
 * picture's corner is gone (2.55 s), and fades out under the end card's
 * big one, so two logos never show at once; the band below stays empty
 * during the end card.
 *
 * The bands are drawn in Chromium, each checked for font fallback and for
 * the Reel's and the story's safe zone before anything is written; ffmpeg
 * lays the picture over them. The sound is the preview's own (the match
 * song, cleared for promotion on 18 Dec: "Nhạc dùng được"), copied as is.
 * VIEWS=<folder> also writes each band layer as a PNG.
 */
import { chromium, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fighters } from "../../apps/client/src/i18n/areas/fighters/en";
import { hub } from "../../apps/client/src/i18n/areas/hub/en";
import { spire } from "../../apps/client/src/i18n/areas/spire/en";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
// The preview's own type: Poster's fonts plus Barlow for the wordmark's
// tagline (#1077), read relative to the repo root.
import { FONT_FACES } from "../app-store/fonts";
import { COVER, GRID_CROP, outsideKeep, type Box } from "../tiktok/safe-zone";
import { token } from "../tiktok/tokens";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
if (process.cwd() !== ROOT)
  throw new Error(
    `ipad-reel: run from the repo root (${ROOT}): the fonts are read from there`,
  );
const OUT_DIR = path.resolve(process.env.OUT ?? path.join(ROOT, "instagram"));
const OUT = path.join(OUT_DIR, "28-ipad-reel.mp4");
const OUT_COVER = path.join(OUT_DIR, "28-ipad-reel-cover.jpg");
const TMP = mkdtempSync(path.join(tmpdir(), "ipad-reel-"));

function need(name: string): string {
  const v = process.env[name];
  if (!v || !existsSync(v))
    throw new Error(
      `ipad-reel: set ${name} to the approved preview's file (got ${v ?? "nothing"}); it is on the branch claude/app-preview-outputs, .coordinator-shots/app-preview/ipad/`,
    );
  return path.resolve(v);
}
const SRC = need("SRC");
const TIMELINE = need("TIMELINE");

/** The source as the owner approved it: 1600 × 1200, 30 fps, 29 s. */
const SOURCE = { width: 1600, height: 1200, fps: 30, seconds: 29 } as const;

/** The picture in the Reel: full width, 4:3, in the middle. */
const PICTURE = {
  width: COVER.width,
  height: (COVER.width * SOURCE.height) / SOURCE.width,
} as const;
const PICTURE_TOP = (COVER.height - PICTURE.height) / 2;
const PICTURE_BOTTOM = PICTURE_TOP + PICTURE.height;

/**
 * Where words may go (docs/instagram.md): inside the grid's 3:4 (y 240 to
 * 1680), clear of the Reel's buttons (the right 140 px, the bottom ~320 px)
 * and, since the cover is also the story, of the story's bars (the top
 * 260 px, the bottom 330 px). And never on the picture.
 */
const KEEP = { left: 60, top: 270, right: 940, bottom: 1590 };
const TOP_BAND = { ...KEEP, bottom: PICTURE_TOP - 16 };
const BOTTOM_BAND = { ...KEEP, top: PICTURE_BOTTOM + 16 };

/** The cover's frame: the preview's approved alternative poster frame
 * (Chestnut Storm raining on Frost; README of the preview outputs). */
const COVER_AT = 7.6;

/**
 * Each shot's mode, named as the game names it (English, the account's
 * language) and coloured as the game colours it: --mode-* as on PLAY and
 * on the preview's caption plates; the Plaza in its presence colour
 * (--st-plaza, "in the Plaza"); the Wardrobe, which has no colour of its
 * own, in --r-legendary, the edge the preview's "Fits for days" plate uses.
 * The end card has none.
 */
const SHOT_MODE: Record<string, { name: string; colour: string } | null> = {
  ffa: { name: hub["hub.modes.ffa"], colour: token("--mode-ffa") },
  duel: { name: hub["hub.modes.duel"], colour: token("--mode-duel") },
  teams: { name: hub["hub.modes.teams"], colour: token("--mode-teams") },
  raid: { name: hub["hub.modes.raid"], colour: token("--mode-raids") },
  spire: { name: spire["spire.name"], colour: token("--mode-spire") },
  plaza: { name: hub["hub.world.plaza"], colour: token("--st-plaza") },
  fitting: {
    name: fighters["fighters.wardrobe"],
    colour: token("--r-legendary"),
  },
  end: null,
};

type Cut = { shot: string; from: number; start: number; end: number };
const timeline = JSON.parse(readFileSync(TIMELINE, "utf8")) as {
  total: number;
  cuts: Cut[];
};
if (timeline.total !== SOURCE.seconds)
  throw new Error(
    `ipad-reel: ${TIMELINE} says ${timeline.total} s; the approved cut is ${SOURCE.seconds} s`,
  );
for (const c of timeline.cuts)
  if (!(c.shot in SHOT_MODE))
    throw new Error(`ipad-reel: no mode for the shot "${c.shot}" in SHOT_MODE`);
const endCut = timeline.cuts.find((c) => c.shot === "end");
if (!endCut) throw new Error(`ipad-reel: ${TIMELINE} has no end card`);

/** Every crossfade in the preview, so the bands change with the picture. */
const FADE = 0.25;

/**
 * The preview opens with its own small wordmark in the picture's top-left
 * corner, over the first cut: edit.py fades it out to end DISSOLVE (0.25 s)
 * + 0.1 s before that cut ends, 2.55 s here (measured on the approved file:
 * last visible at frame 75, gone at frame 76, 2.533 s). The top band's
 * wordmark fades in only after it is gone, so two logos never show at once
 * (LEAD, 19 Dec); the band is bare backdrop until then.
 */
const OPENING_MARK_GONE = timeline.cuts[0].end - (0.25 + 0.1);
const MARK_FADE_IN = 0.4;

const INK = token("--ink");
const PAPER = token("--paper");
const FIRE = token("--el-fire");
const WORDMARK = readFileSync(
  path.join(ROOT, "scripts/app-store/wordmark.svg"),
  "utf8",
).replace("<svg ", '<svg width="100%" height="100%" ');

const esc = (s: string) =>
  s.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!,
  );

/** A page of the Reel's size; `body` lays out on it. */
const shell = (body: string, background = "transparent") =>
  `<!doctype html><meta charset="utf-8"><style>
${FONT_FACES}
* { box-sizing: border-box; }
:root { font-synthesis: none; }
html, body { margin: 0; overflow: hidden; background: ${background}; }
.page { position: relative; width: ${COVER.width}px; height: ${COVER.height}px; overflow: hidden; }
</style><div class="page">${body}</div>`;

/**
 * The backdrop: the end card's fire (Pyranda's element, which leads the
 * preview) deepened with ink, under Poster's halftone, so the end card
 * opens out of the frame; an ink rule above and below the picture.
 */
const backdropPage = () =>
  shell(
    `<div style="position:absolute;inset:0;background:radial-gradient(ellipse 90% 60% at 50% 50%, color-mix(in srgb, ${FIRE} 62%, ${INK}) 0, color-mix(in srgb, ${FIRE} 30%, ${INK}) 100%)"></div>
     <div style="position:absolute;inset:0;background:radial-gradient(circle, rgba(0,0,0,.16) 2.8px, transparent 3.6px) 0 0 / 18px 18px"></div>
     <div style="position:absolute;left:0;right:0;top:${PICTURE_TOP - 10}px;height:${PICTURE.height + 20}px;background:${INK}"></div>`,
    INK,
  );

const MARK_HEIGHT = 230;
/** The wordmark, centred in the band above the picture. */
const wordmarkPage = () =>
  shell(
    `<div data-keep="wordmark" style="position:absolute;left:50%;top:${(TOP_BAND.top + TOP_BAND.bottom - MARK_HEIGHT) / 2}px;transform:translateX(-50%);height:${MARK_HEIGHT}px;width:${(MARK_HEIGHT * 640) / 380}px;filter:drop-shadow(8px 10px 0 ${INK}99)">${WORDMARK}</div>`,
  );

/**
 * A mode's name in the band below the picture: bare cream Anton with the
 * ink edge (Poster's bare recipe, a word only read), after a skewed block
 * in the mode's colour.
 */
const modePage = (m: { name: string; colour: string }) =>
  shell(
    `<div style="position:absolute;left:0;right:0;top:${BOTTOM_BAND.top}px;height:${BOTTOM_BAND.bottom - BOTTOM_BAND.top}px;display:flex;align-items:center;justify-content:center">
       <div data-keep="mode" style="display:flex;align-items:center;gap:26px;padding:24px 0">
         <i style="display:block;width:34px;height:84px;background:${m.colour};border:6px solid ${INK};transform:skewX(-10deg);box-shadow:5px 6px 0 rgba(0,0,0,.55)"></i>
         <span style="font:400 96px/1.2 Anton;text-transform:uppercase;letter-spacing:.03em;color:${PAPER};white-space:nowrap;-webkit-text-stroke:4px ${INK};paint-order:stroke fill;text-shadow:4px 6px 0 rgba(0,0,0,.55)">${esc(m.name)}</span>
       </div>
     </div>`,
  );

/** The cover (also the story): the frame, the wordmark, and the end card's
 * FREE TO PLAY plate and In-App Purchases line, as the preview draws them. */
const coverPage = (frame: string) =>
  shell(
    `<img src="file://${path.join(TMP, "backdrop.png")}" style="position:absolute;inset:0">
     <img src="file://${frame}" style="position:absolute;left:0;top:${PICTURE_TOP}px;width:${PICTURE.width}px;height:${PICTURE.height}px">
     <img src="file://${path.join(TMP, "wordmark.png")}" style="position:absolute;inset:0">
     <div style="position:absolute;left:0;right:0;top:${BOTTOM_BAND.top}px;height:${BOTTOM_BAND.bottom - BOTTOM_BAND.top}px;display:flex;flex-direction:column;align-items:center;justify-content:center">
       <div data-keep="free" style="font:400 76px/1.18 Anton;text-transform:uppercase;letter-spacing:.03em;color:${INK};background:${PAPER};padding:18px 46px 12px;border:7px solid ${INK};border-radius:16px;box-shadow:10px 12px 0 ${INK};transform:rotate(-2deg);white-space:nowrap">Free to play</div>
       <div data-keep="iap" style="margin-top:30px;font:600 30px/1.3 Archivo;letter-spacing:.02em;color:${PAPER};text-shadow:0 2px 4px ${INK}cc">In-App Purchases</div>
     </div>`,
    INK,
  );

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

/** Opens `html`, then stops if a kept box leaves `keep` or a letter falls
 * back to another font. */
async function show(p: Page, name: string, html: string, keep = KEEP) {
  const file = path.join(TMP, `${name}.html`);
  writeFileSync(file, html);
  await p.goto("file://" + file, { waitUntil: "load" });
  await p.evaluate(() =>
    Promise.all([
      document.fonts.load("400 96px Anton", "A"),
      document.fonts.load("800 30px Archivo", "A"),
      document.fonts.load("800 30px Barlow", "A"),
    ]).then(() => document.fonts.ready.then(() => undefined)),
  );
  const past = outsideKeep(name, await keptBoxes(p), keep);
  if (past.length) throw new Error(past.join("\n"));
  await assertNoFontFallback(p, `28-ipad-reel ${name}`);
}

const run = (cmd: string, args: string[]) =>
  execFileSync(cmd, args, { stdio: ["ignore", "pipe", "inherit"] }).toString();

function probe(file: string) {
  const out = JSON.parse(
    run("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "stream=codec_type,codec_name,profile,width,height,r_frame_rate,sample_rate,channels:format=duration",
      "-of",
      "json",
      file,
    ]),
  );
  return out as {
    streams: Record<string, string | number>[];
    format: { duration: string };
  };
}

const src = probe(SRC);
const v = src.streams.find((s) => s.codec_type === "video");
if (
  !v ||
  v.width !== SOURCE.width ||
  v.height !== SOURCE.height ||
  v.r_frame_rate !== `${SOURCE.fps}/1`
)
  throw new Error(
    `ipad-reel: ${SRC} is not the approved 1600 × 1200 at 30 fps (${JSON.stringify(v)})`,
  );

/** The layers the edit lays over the picture, by file. */
const layers: { file: string; start: number; end: number }[] = [];

const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
try {
  const p = await browser.newPage();
  await p.setViewportSize(COVER);
  const shoot = async (name: string, html: string, keep = KEEP) => {
    await show(p, name, html, keep);
    const file = path.join(TMP, `${name}.png`);
    await p.screenshot({ path: file, omitBackground: true });
    return file;
  };
  await shoot("backdrop", backdropPage());
  await shoot("wordmark", wordmarkPage(), TOP_BAND);
  const modes = new Map<string, string>();
  for (const [shot, m] of Object.entries(SHOT_MODE))
    if (m)
      modes.set(shot, await shoot(`mode-${shot}`, modePage(m), BOTTOM_BAND));
  for (const c of timeline.cuts) {
    const file = modes.get(c.shot);
    if (file) layers.push({ file, start: c.start, end: c.end });
  }

  // The cover, from the source's own frame at COVER_AT.
  const frame = path.join(TMP, "cover-frame.png");
  run("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-ss",
    String(COVER_AT),
    "-i",
    SRC,
    "-frames:v",
    "1",
    frame,
  ]);
  mkdirSync(OUT_DIR, { recursive: true });
  await show(p, "cover", coverPage(frame));
  await p.screenshot({ path: OUT_COVER, type: "jpeg", quality: 92 });

  const views = process.env.VIEWS && path.resolve(process.env.VIEWS);
  if (views) {
    mkdirSync(views, { recursive: true });
    for (const name of [
      "backdrop",
      "wordmark",
      ...[...modes.keys()].map((s) => `mode-${s}`),
    ])
      copyFileSync(
        path.join(TMP, `${name}.png`),
        path.join(views, `${name}.png`),
      );
  }
} finally {
  await browser.close();
}

// The edit: the backdrop, the picture scaled to full width, the wordmark
// (fading in once the preview's own corner wordmark is gone, out as the
// end card comes in), and each shot's mode, crossfading
// with the picture's own cuts.
const inputs = [
  "-loop",
  "1",
  "-framerate",
  String(SOURCE.fps),
  "-i",
  path.join(TMP, "backdrop.png"),
  "-i",
  SRC,
  "-loop",
  "1",
  "-framerate",
  String(SOURCE.fps),
  "-i",
  path.join(TMP, "wordmark.png"),
  ...layers.flatMap((l) => [
    "-loop",
    "1",
    "-framerate",
    String(SOURCE.fps),
    "-i",
    l.file,
  ]),
];
const T = SOURCE.seconds;
const chain = [
  `[1:v]scale=${PICTURE.width}:${PICTURE.height}:flags=lanczos,setsar=1[pic]`,
  `[0:v][pic]overlay=0:${PICTURE_TOP}:shortest=1[s0]`,
  `[2:v]format=rgba,fade=t=in:st=${OPENING_MARK_GONE.toFixed(3)}:d=${MARK_FADE_IN}:alpha=1,fade=t=out:st=${endCut.start}:d=${FADE}:alpha=1[wm]`,
  `[s0][wm]overlay=0:0:shortest=1[s1]`,
];
layers.forEach((l, i) => {
  const fades = [
    l.start > 0 ? `fade=t=in:st=${l.start}:d=${FADE}:alpha=1` : null,
    l.end < T
      ? `fade=t=out:st=${(l.end - FADE).toFixed(3)}:d=${FADE}:alpha=1`
      : null,
  ].filter(Boolean);
  chain.push(
    `[${i + 3}:v]format=rgba,trim=0:${T},${fades.join(",") || "null"}[m${i}]`,
    `[s${i + 1}][m${i}]overlay=0:0:enable='between(t,${l.start},${l.end})'[s${i + 2}]`,
  );
});
const last = `s${layers.length + 1}`;
chain.push(`[${last}]format=yuv420p[out]`);

run("ffmpeg", [
  "-v",
  "error",
  "-y",
  ...inputs,
  "-filter_complex",
  chain.join(";"),
  "-map",
  "[out]",
  "-map",
  "1:a",
  "-t",
  String(T),
  "-r",
  String(SOURCE.fps),
  "-c:v",
  "libx264",
  "-profile:v",
  "high",
  "-level:v",
  "4.1",
  "-preset",
  "slow",
  "-crf",
  "17",
  "-pix_fmt",
  "yuv420p",
  "-c:a",
  "copy",
  "-movflags",
  "+faststart",
  OUT,
]);

const out = probe(OUT);
const ov = out.streams.find((s) => s.codec_type === "video");
const oa = out.streams.find((s) => s.codec_type === "audio");
const seconds = Number(out.format.duration);
if (
  !ov ||
  ov.codec_name !== "h264" ||
  ov.width !== COVER.width ||
  ov.height !== COVER.height ||
  ov.r_frame_rate !== `${SOURCE.fps}/1` ||
  !oa ||
  oa.codec_name !== "aac" ||
  Math.abs(seconds - T) > 0.1
)
  throw new Error(`ipad-reel: ${OUT} came out wrong: ${JSON.stringify(out)}`);
console.log(
  `${path.relative(ROOT, OUT)}: ${ov.width} × ${ov.height}, ${ov.codec_name} ${ov.profile}, ${ov.r_frame_rate} fps, ${seconds.toFixed(3)} s, ${oa.codec_name} ${oa.sample_rate} Hz × ${oa.channels}`,
);
console.log(path.relative(ROOT, OUT_COVER));
console.log(`grid crop: y ${GRID_CROP.y} to ${GRID_CROP.y + GRID_CROP.height}`);
