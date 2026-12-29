/** Looks along all four sides of every frame of a finished video for a picture
 *  that stops before its frame does (edge-strips.ts). */
import { execFileSync, spawn } from "node:child_process";
import { stripAt, type Band } from "./edge-strips";

/** How far in from an edge it looks, in pixels. */
const DEEP = 64;
const SIDES = ["top", "bottom", "left", "right"] as const;
type Side = (typeof SIDES)[number];
/** Seconds of one side with such a strip, and how deep it gets, in pixels. */
export interface EmptyStretch {
  side: Side;
  from: number;
  to: number;
  deepest: number;
}
/** A drawn dark line may pass along an edge as the picture moves: so thin, in
 *  pixels, a strip is only a gap if it stays, in seconds (episode 2 at 0:39.75
 *  and 2:39; the gap in cut 8b was as thin for 0.9 s). */
const THIN = 2,
  STAYS = 0.4;
export const isGap = ({ from, to, deepest }: EmptyStretch) =>
  deepest > THIN || to - from >= STAYS;
interface Size {
  width: number;
  height: number;
}

function sizeOf(video: string): Size & { fps: number } {
  const probe = execFileSync(
    "ffprobe",
    [
      ...["-v", "error", "-of", "json"],
      ...["-select_streams", "v", "-show_streams", video],
    ],
    { encoding: "utf8" },
  );
  const [stream] = JSON.parse(probe).streams;
  if (!stream) throw new Error(`No picture in ${video}`);
  const [frames, seconds] = stream.r_frame_rate.split("/").map(Number);
  return {
    width: stream.width,
    height: stream.height,
    fps: frames / seconds,
  };
}
/** Every frame of it, gray, one after the other in the same memory. */
async function* framesOf(video: string, { width, height }: Size) {
  const film = spawn(
    "ffmpeg",
    [
      ...["-v", "error", "-i", video],
      ...["-f", "rawvideo", "-pix_fmt", "gray", "-"],
    ],
    { stdio: ["ignore", "pipe", "inherit"] },
  );
  const frame = new Uint8Array(width * height);
  let filled = 0;
  for await (const chunk of film.stdout as AsyncIterable<Buffer>)
    for (let read = 0; read < chunk.length;) {
      const some = chunk.subarray(read, read + frame.length - filled);
      frame.set(some, filled);
      filled += some.length;
      read += some.length;
      if (filled < frame.length) continue;
      yield frame;
      filled = 0;
    }
}
/** What lies along that side, the outermost line first. */
function bandOf(frame: Uint8Array, side: Side, { width, height }: Size): Band {
  const flat = side === "top" || side === "bottom",
    length = flat ? width : height,
    gray = new Uint8Array(length * DEEP);
  // The outermost spot of the first line, and the ways along and in.
  const start =
    side === "bottom" ? (height - 1) * width : side === "right" ? width - 1 : 0;
  const along = flat ? 1 : width,
    inward = { top: width, bottom: -width, left: 1, right: -1 }[side];
  for (let deep = 0; deep < DEEP; deep++)
    for (let i = 0; i < length; i++)
      gray[deep * length + i] = frame[start + i * along + deep * inward];
  return { gray, length, depth: DEEP };
}

export async function emptyEdges(video: string) {
  const { fps, ...size } = sizeOf(video);
  const stretches: EmptyStretch[] = [];
  const open = new Map<Side, EmptyStretch>();
  let frames = 0;
  for await (const frame of framesOf(video, size)) {
    const at = frames++ / fps;
    for (const side of SIDES) {
      const deepest = stripAt(bandOf(frame, side, size));
      const now = open.get(side);
      if (!deepest) open.delete(side);
      else if (now) {
        now.to = at;
        now.deepest = Math.max(now.deepest, deepest);
      } else {
        const stretch = { side, from: at, to: at, deepest };
        stretches.push(stretch);
        open.set(side, stretch);
      }
    }
  }
  if (!frames) throw new Error(`No frame could be read from ${video}`);
  return { frames, stretches: stretches.filter(isGap) };
}
export const told = ({ side, from, to, deepest }: EmptyStretch) =>
  `${side}, ${from.toFixed(2)} to ${to.toFixed(2)} s, up to ${deepest} px`;
