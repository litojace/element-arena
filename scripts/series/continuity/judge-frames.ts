/** Judges a shot by its frames, drawn small into a folder (look-through.ts):
 *  what is there, gone or elsewhere at once (pops.ts), and where the picture
 *  stops before the frame does. */
import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { FPS } from "../engine/scene";
import type { Bare } from "./bare";
import { parted, popsIn, type Gray, type Pop } from "./pops";

export const BARE = "bare.json";
/** How large a frame is kept, and what ffmpeg calls them all. */
export const LOOK = { wide: 270, high: 480 } as const;
export const FRAMES = "%04d.jpg";
export const frameFile = (frame: number) =>
  `${String(frame).padStart(4, "0")}.jpg`;
const GRID = { wide: 90, high: 160 } as const,
  /** Less of the picture than this in one frame isn't named. */
  SMALL = 0.002;

const run = promisify(execFile);
/** Its frames, small and gray. */
async function graysIn(folder: string): Promise<Gray[]> {
  const { stdout } = await run(
      "ffmpeg",
      [
        ...["-v", "error", "-i", join(folder, FRAMES)],
        ...["-vf", `scale=${GRID.wide}:${GRID.high}:flags=area`],
        ...["-f", "rawvideo", "-pix_fmt", "gray", "-"],
      ],
      { encoding: "buffer", maxBuffer: 1 << 28 },
    ),
    points = GRID.wide * GRID.high;
  if (!stdout.length) throw new Error(`No frames in ${folder}`);
  return Array.from({ length: stdout.length / points }, (_, i) =>
    stdout.subarray(i * points, (i + 1) * points),
  );
}
const percent = (it: number) => `${(100 * it).toFixed(0)}%`;
const placeTold = ({ from, to }: Pop) =>
  `${percent(from.x)} to ${percent(to.x)} across, ${percent(from.y)} to ${percent(to.y)} down`;
/** All that popped in one frame, in a line. */
function frameTold(pops: readonly Pop[]) {
  const share = pops.reduce((sum, it) => sum + it.share, 0),
    [most, ...more] = [...pops].sort((a, b) => b.share - a.share),
    { frame } = most;
  if (share < SMALL) return [];
  return [
    `  POP    frame ${frame} (${(frame / FPS).toFixed(2)} s): ${(100 * share).toFixed(1)}% of the picture, most at ${placeTold(most)}${more.length ? `, and ${more.length} more` : ""}`,
  ];
}
const byFrame = (pops: readonly Pop[]) =>
  [...new Set(pops.map((it) => it.frame))].map((frame) =>
    pops.filter((it) => it.frame === frame),
  );
/** The same said of frame after frame is said once: "3 to 9". */
function spans(frames: readonly number[]) {
  const found: [number, number][] = [];
  for (const it of frames) {
    const last = found.at(-1);
    if (last && it <= last[1] + 1) last[1] = it;
    else found.push([it, it]);
  }
  return found
    .map(([from, to]) => (from === to ? `${from}` : `${from} to ${to}`))
    .join(", ");
}
/** What a look at that shot's frames says, a line each. */
export async function judged(folder: string, shot: string) {
  const its = join(folder, shot),
    grays = await graysIn(its),
    { once, again } = parted(popsIn(grays, GRID)),
    // (Without it the frames were not drawn to their end.)
    bare: Bare = existsSync(join(its, BARE))
      ? JSON.parse(readFileSync(join(its, BARE), "utf8"))
      : { "drawn in part only: up to here": [grays.length - 1] };
  return [
    `shot ${shot}: ${grays.length} frames`,
    ...byFrame(once).flatMap(frameTold),
    ...again.map(
      (pops) =>
        `  again  up to ${(100 * Math.max(...pops.map((it) => it.share))).toFixed(1)}% of the picture, ${placeTold(pops[0])}: frames ${spans(pops.map((it) => it.frame))}`,
    ),
    ...Object.entries(bare).map(
      ([what, frames]) => `  EDGE   ${what}: frames ${spans(frames)}`,
    ),
  ].join("\n");
}
