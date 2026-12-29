/**
 * Looks for a picture that stops before its frame does, in a finished video:
 *   npx tsx scripts/series/check-edges.mts <video.mp4>
 * On all four sides of every frame, no flat strip may lie along the edge
 * where the ground or the sky should go on (edge-strips.ts). Lists each
 * stretch that has one, and fails if there is any.
 */
import { execFileSync, spawn } from "node:child_process";
import { stripAt, type Band } from "./edge-strips";

const [video] = process.argv.slice(2);
if (!video) throw new Error("Say the video");
/** How far in from an edge it looks, in pixels. */
const DEEP = 64;
const { width, height, fps } = (() => {
  const { streams } = JSON.parse(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-of",
        "json",
        "-select_streams",
        "v",
        "-show_streams",
        video,
      ],
      { encoding: "utf8" },
    ),
  );
  const [frames, seconds] = streams[0].r_frame_rate.split("/").map(Number);
  return { ...streams[0], fps: frames / seconds } as Record<
    "width" | "height" | "fps",
    number
  >;
})();

/** The line `deep` in from a side, as places in the frame's pixels. */
const SIDES = {
  top: { length: width, at: (x: number, deep: number) => deep * width + x },
  bottom: {
    length: width,
    at: (x: number, deep: number) => (height - 1 - deep) * width + x,
  },
  left: { length: height, at: (y: number, deep: number) => y * width + deep },
  right: {
    length: height,
    at: (y: number, deep: number) => y * width + width - 1 - deep,
  },
} as const;
type Side = keyof typeof SIDES;
function bandOf(frame: Uint8Array, side: Side): Band {
  const { length, at } = SIDES[side],
    gray = new Uint8Array(length * DEEP);
  for (let deep = 0; deep < DEEP; deep++)
    for (let i = 0; i < length; i++)
      gray[deep * length + i] = frame[at(i, deep)];
  return { gray, length, depth: DEEP };
}

interface Stretch {
  side: Side;
  from: number;
  to: number;
  deepest: number;
}
const stretches: Stretch[] = [];
const open = new Map<Side, Stretch>();
function look(frame: Uint8Array, n: number) {
  for (const side of Object.keys(SIDES) as Side[]) {
    const deep = stripAt(bandOf(frame, side));
    const now = open.get(side);
    if (!deep) open.delete(side);
    else if (now) {
      now.to = n;
      now.deepest = Math.max(now.deepest, deep);
    } else {
      const stretch = { side, from: n, to: n, deepest: deep };
      stretches.push(stretch);
      open.set(side, stretch);
    }
  }
}

const film = spawn(
  "ffmpeg",
  ["-v", "error", "-i", video, "-f", "rawvideo", "-pix_fmt", "gray", "-"],
  { stdio: ["ignore", "pipe", "inherit"] },
);
const frame = new Uint8Array(width * height);
let filled = 0,
  frames = 0;
for await (const chunk of film.stdout as AsyncIterable<Buffer>)
  for (let read = 0; read < chunk.length;) {
    const some = chunk.subarray(read, read + frame.length - filled);
    frame.set(some, filled);
    filled += some.length;
    read += some.length;
    if (filled < frame.length) continue;
    look(frame, frames++);
    filled = 0;
  }
if (!frames) throw new Error(`No frame could be read from ${video}`);
for (const { side, from, to, deepest } of stretches)
  console.log(
    `EMPTY ${side}, ${(from / fps).toFixed(2)} to ${(to / fps).toFixed(2)} s: up to ${deepest} px`,
  );
console.log(
  `${frames} frames, ${stretches.length} stretches where the picture stops before the frame`,
);
process.exit(stretches.length ? 1 : 0);
