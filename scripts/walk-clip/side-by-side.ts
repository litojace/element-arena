/**
 * Two films of one scene beside each other, "Hiện tại | Mới": at their real
 * speed, then at half of it, closer up (README.md beside this file).
 *
 *   npx tsx scripts/walk-clip/side-by-side.ts <out.mp4> <what it shows>
 *     <today's frames> <the new frames> <crop> [<close-up crop>]
 *
 * A crop is WxH+X+Y in the frames' own pixels.
 */
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { label } from "../facing-clip/film";

const [out, shows, today, renewed, crop, close = crop] = process.argv.slice(2);
if (!crop)
  throw new Error(
    "side-by-side: <out.mp4> <what it shows> <today> <new> <crop> [<close-up>]",
  );
const FPS = Number(process.env.FPS ?? 60),
  PANEL = { w: 960, h: 740 },
  GAP = 8;

const cut = (geometry: string) => {
  const [w, h, x, y] = geometry.match(/\d+/g)!.map(Number);
  return `crop=${w}:${h}:${x}:${y},scale=${PANEL.w}:${PANEL.h}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${PANEL.w}:${PANEL.h}:(ow-iw)/2:(oh-ih)/2,setsar=1`;
};

const folder = mkdtempSync(join(tmpdir(), "side-by-side-"));
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
const words = {
  today: "Hiện tại",
  renewed: "Mới",
  real: `${shows} · tốc độ thật`,
  half: `${shows} · chậm một nửa`,
};
for (const [name, text] of Object.entries(words))
  await label(browser, text, join(folder, `${name}.png`));
await browser.close();

/** Both films at `slow` times their length, named, as stream `[to]`. */
const pair = (geometry: string, slow: number, says: number, to: string) => `
  [0:v]${cut(geometry)},setpts=${slow}*PTS,fps=${FPS},pad=iw+${GAP}:ih:0:0[a${to}];
  [1:v]${cut(geometry)},setpts=${slow}*PTS,fps=${FPS}[b${to}];
  [a${to}][b${to}]hstack=shortest=1[p${to}];
  [p${to}][2:v]overlay=12:6[q${to}];
  [q${to}][3:v]overlay=${PANEL.w + GAP + 12}:6[r${to}];
  [r${to}][${says}:v]overlay=12:H-h-4[${to}]`;

const frames = (from: string) => [
  ..."-framerate".split(" "),
  String(FPS),
  "-i",
  join(from, "%04d.jpg"),
];
const images = Object.keys(words).flatMap((name) => [
  "-i",
  join(folder, `${name}.png`),
]);
execFileSync(process.env.FFMPEG ?? "ffmpeg", [
  ..."-y -loglevel error".split(" "),
  ...frames(today),
  ...frames(renewed),
  ...images,
  "-filter_complex",
  `${pair(crop, 1, 4, "real")};${pair(close, 2, 5, "half")};[real][half]concat=n=2:v=1[film]`,
  ..."-map [film] -c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart".split(
    " ",
  ),
  out,
]);
rmSync(folder, { recursive: true });
