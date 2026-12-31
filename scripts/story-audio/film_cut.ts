/**
 * The A/B film the owner compares: today's sound (A), then the direction's (B),
 * on the same picture (docs/story-audio/README.md, "The film").
 *
 *   PW_CHROMIUM=... npx tsx scripts/story-audio/film_cut.ts <film> <mix> <out.mp4>
 *
 * <film> holds scripts/comic-clip's clips, <mix> what film_mix.py wrote. Both
 * soundtracks are lifted by the same amount (LIFT), so B is never the louder
 * one by trick. The comic keeps its own size; the label sits in a bar over it.
 */
import { execFileSync } from "node:child_process";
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
/** dB both sides rise from the game's level to a film's. */
const LIFT = Number(process.env.LIFT ?? 12);
const INK = "#0d0b0a";
const CREAM = "#f6ead0";

const SIDES = [
  {
    wav: "A.wav",
    label: "A · Hiện tại",
    note: "Âm thanh như trong game bây giờ",
  },
  {
    wav: "B.wav",
    label: "B · Đề xuất",
    note: "Ít tiếng hơn, cốt truyện có nhạc riêng",
  },
] as const;
const BETWEEN = "Trận đấu ở giữa được lược bớt";

const [film, mix, out] = process.argv.slice(2);
if (!film || !mix || !out)
  throw new Error("film_cut.ts <film folder> <mix folder> <out.mp4>");
const { cut, total } = JSON.parse(
  readFileSync(join(mix, "cut.json"), "utf8"),
) as { cut: { comic: string; at: number; seconds: number }[]; total: number };
const folder = mkdtempSync(join(tmpdir(), "story-ab-"));

/** Words on ink, the size asked for. */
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
    await tab.screenshot({ path: join(folder, `${name}.png`) });
  };
  try {
    for (const [i, { label, note }] of SIDES.entries()) {
      await draw(
        `card-${i}`,
        SIZE.height + BAR,
        `<h1>${label}</h1><p>${note}</p>`,
      );
      await draw(`bar-${i}`, BAR, `<p>${label}</p>`);
    }
    await draw("between", SIZE.height, `<p>${BETWEEN}</p>`);
  } finally {
    await browser.close();
  }
}

const ffmpeg = (...args: string[]) =>
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);
const X264 = ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", String(FPS)];

/** The picture both sides share: each comic, words over the fight between. */
function cutPicture() {
  const clips = readdirSync(film!);
  const inputs: string[] = [];
  const chain: string[] = [];
  for (const [i, { comic, seconds }] of cut.entries()) {
    const clip = clips.find(
      (f) => f.startsWith(`${comic}-en-`) && f.endsWith(".mp4"),
    );
    if (!clip) throw new Error(`${film}: no clip of ${comic}`);
    const next = cut[i + 1];
    const after = next
      ? next.at - cut[i]!.at - seconds
      : total - cut[i]!.at - seconds;
    inputs.push("-t", String(seconds), "-i", join(film!, clip));
    const still = next ? join(folder, "between.png") : undefined;
    if (still) inputs.push("-loop", "1", "-t", String(after), "-i", still);
    else
      inputs.push(
        ...["-f", "lavfi", "-t", String(after)],
        ...["-i", `color=${INK}:s=${SIZE.width}x${SIZE.height}:r=${FPS}`],
      );
    for (const j of [2 * i, 2 * i + 1])
      chain.push(`[${j}:v]fps=${FPS},setsar=1,format=yuv420p[v${j}]`);
  }
  const all = cut.flatMap((_, i) => [`[v${2 * i}]`, `[v${2 * i + 1}]`]);
  chain.push(`${all.join("")}concat=n=${all.length}:v=1[v]`);
  const file = join(folder, "picture.mp4");
  ffmpeg(
    ...inputs,
    ...["-filter_complex", chain.join(";"), "-map", "[v]"],
    ...X264,
    ...["-preset", "veryfast", "-crf", "14", file],
  );
  return file;
}

await drawWords();
const picture = cutPicture();
const inputs = SIDES.flatMap(({ wav }, i) => [
  ...["-loop", "1", "-t", String(CARD), "-i", join(folder, `card-${i}.png`)],
  ...["-loop", "1", "-t", String(total), "-i", join(folder, `bar-${i}.png`)],
  ...["-i", picture, "-i", join(mix, wav)],
]);
const sides = SIDES.flatMap((_, i) => [
  `[${4 * i}:v]fps=${FPS},setsar=1,format=yuv420p[card${i}]`,
  `[${4 * i + 1}:v]fps=${FPS},setsar=1,format=yuv420p[bar${i}]`,
  `[bar${i}][${4 * i + 2}:v]vstack[pic${i}]`,
  `anullsrc=r=48000:cl=stereo,atrim=duration=${CARD}[quiet${i}]`,
  `[${4 * i + 3}:a]volume=${LIFT}dB,aresample=48000[sound${i}]`,
]);
ffmpeg(
  ...inputs,
  "-filter_complex",
  [
    ...sides,
    `${SIDES.map((_, i) => `[card${i}][quiet${i}][pic${i}][sound${i}]`).join("")}concat=n=${2 * SIDES.length}:v=1:a=1[v][a]`,
  ].join(";"),
  ...["-map", "[v]", "-map", "[a]", ...X264, "-crf", "26"],
  ...["-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out],
);
console.log(`${out}: words in ${folder}`);
