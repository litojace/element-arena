/**
 * The film the owner compares two soundtracks with: one side, then the other,
 * on the same picture (docs/story-audio/README.md, "The films").
 *
 *   PW_CHROMIUM=... npx tsx scripts/story-audio/film_cut.ts <film> <mix> <out.mp4>
 *
 * <film> holds scripts/comic-clip's clips, <mix> what film_mix.py wrote: each
 * side's soundtrack, and cut.json, which says what to show and the words. The
 * sides are evened to one loudness, so neither wins by being louder. The comic
 * keeps its own size; the label sits in a bar over it.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { FONT_FACES } from "../app-store/fonts";

const SIZE = { width: 1688, height: 780 };
const BAR = 72;
const FPS = 30;
/** Seconds a side's card stands before it. */
const CARD = 3;
/** What the sides are evened to, LUFS, unless a peak would pass PEAK. */
const LOUD = -22;
const PEAK = -1.5;
const INK = "#0d0b0a";
const CREAM = "#f6ead0";

interface Cut {
  /** Pieces of comics: where each sits in the film and in its own clip (s). */
  cut: {
    comic: string;
    at: number;
    start: number;
    seconds: number;
    /** Words on the black before it, and beside the side's label. */
    before: string | null;
    bar: string | null;
  }[];
  total: number;
  sides: { name: string; label: string; note: string }[];
}

const [film, mix, out] = process.argv.slice(2);
if (!film || !mix || !out)
  throw new Error("film_cut.ts <film folder> <mix folder> <out.mp4>");
const { cut, total, sides } = JSON.parse(
  readFileSync(join(mix, "cut.json"), "utf8"),
) as Cut;
const folder = mkdtempSync(join(tmpdir(), "story-ab-"));
const picture = (name: string) => join(folder, `${name}.png`);
const FULL = SIZE.height + BAR;

/** Words on ink: a card for each side, a bar for each comic, the gaps. */
async function drawWords() {
  const browser = await chromium.launch({
    executablePath: process.env.PW_CHROMIUM,
  });
  const tab = await browser.newPage();
  const draw = async (name: string, height: number, body: string) => {
    await tab.setViewportSize({ width: SIZE.width, height });
    await tab.setContent(`<!doctype html><style>${FONT_FACES}
      body { margin: 0; height: ${height}px; background: ${INK}; color: ${CREAM};
             display: grid; place-content: center; text-align: center;
             font-family: Archivo; font-weight: 700; line-height: 1.4; }
      h1 { margin: 0 0 20px; font-family: Anton; font-weight: 400; font-size: 104px; text-transform: uppercase; }
      p { margin: 0; font-size: 40px; }</style>${body}`);
    await tab.evaluate(() => document.fonts.ready.then(() => undefined));
    await assertNoFontFallback(tab, name);
    await tab.screenshot({ path: picture(name) });
  };
  try {
    for (const { name, label, note } of sides) {
      await draw(`card-${name}`, FULL, `<h1>${label}</h1><p>${note}</p>`);
      for (const [i, { bar }] of cut.entries())
        await draw(
          `bar-${name}-${i}`,
          BAR,
          `<p>${bar ? `${label.split(" · ")[0]} · ${bar}` : label}</p>`,
        );
    }
    for (const [i, { before }] of cut.entries())
      await draw(`before-${i}`, FULL, `<p>${before ?? ""}</p>`);
    await draw("end", FULL, "");
  } finally {
    await browser.close();
  }
}

/** Integrated loudness (LUFS) and highest sample (dBFS) of a soundtrack. */
function loudness(file: string) {
  const { stderr } = spawnSync(
    "ffmpeg",
    [
      ...["-nostats", "-hide_banner", "-i", file],
      ...["-af", "ebur128=peak=sample:framelog=quiet", "-f", "null", "-"],
    ],
    { encoding: "utf8" },
  );
  const read = (what: RegExp) => {
    const found = what.exec(stderr)?.[1];
    if (!found) throw new Error(`loudness: ${file}: no ${what} in ffmpeg's`);
    return Number(found);
  };
  return {
    lufs: read(/ I:\s+(-?[\d.]+) LUFS/),
    peak: read(/Peak:\s+(-?[\d.]+) dBFS/),
  };
}

const inputs: string[] = [];
const chain: string[] = [];
const strip: string[] = [];
let count = 0;
const input = (...args: string[]) => {
  inputs.push(...args);
  return count++;
};
const PLAIN = `fps=${FPS},setsar=1,format=yuv420p`;
function still(name: string, seconds: number) {
  const i = input("-loop", "1", "-t", String(seconds), "-i", picture(name));
  chain.push(`[${i}:v]${PLAIN}[v${i}]`);
  strip.push(`[v${i}]`);
}
function comic(side: string, n: number) {
  const { comic, start, seconds } = cut[n]!;
  const clip = readdirSync(film!).find(
    (f) => f.startsWith(`${comic}-en-`) && f.endsWith(".mp4"),
  );
  if (!clip) throw new Error(`${film}: no clip of ${comic}`);
  const long = ["-t", String(seconds)];
  const bar = input("-loop", "1", ...long, "-i", picture(`bar-${side}-${n}`));
  const i = input("-ss", String(start), ...long, "-i", join(film!, clip));
  chain.push(`[${bar}:v]${PLAIN}[b${i}]`, `[${i}:v]${PLAIN}[p${i}]`);
  chain.push(`[b${i}][p${i}]vstack[v${i}]`);
  strip.push(`[v${i}]`);
}

await drawWords();
const heard = sides.map(({ name }) => loudness(join(mix, `${name}.wav`)));
const target = Math.min(LOUD, ...heard.map((h) => h.lufs + PEAK - h.peak));
const sounds = sides.map(({ name }, s) => {
  still(`card-${name}`, CARD);
  cut.forEach(({ at, seconds }, n) => {
    comic(name, n);
    const next = cut[n + 1];
    still(next ? `before-${n + 1}` : "end", (next?.at ?? total) - at - seconds);
  });
  const i = input("-i", join(mix, `${name}.wav`));
  const gain = target - heard[s]!.lufs;
  console.log(`${name}: ${heard[s]!.lufs} LUFS, raised ${gain.toFixed(1)} dB`);
  chain.push(
    `[${i}:a]volume=${gain}dB,adelay=${CARD * 1000}:all=1,apad,atrim=duration=${CARD + total}[a${i}]`,
  );
  return `[a${i}]`;
});
chain.push(`${strip.join("")}concat=n=${strip.length}:v=1[v]`);
chain.push(`${sounds.join("")}concat=n=${sounds.length}:v=0:a=1[a]`);
execFileSync("ffmpeg", [
  ...["-y", "-loglevel", "error", ...inputs],
  ...["-filter_complex", chain.join(";"), "-map", "[v]", "-map", "[a]"],
  ...["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "26"],
  ...["-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out],
]);
console.log(
  `${out}: both sides at ${target.toFixed(1)} LUFS, words in ${folder}`,
);
