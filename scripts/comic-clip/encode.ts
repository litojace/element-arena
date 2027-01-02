/**
 * Frames and a soundtrack into what a reviewer opens: a clip, or sheets of
 * frames laid side by side. Shared by the clips of scripts/comic-clip.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FPS } from "./stepped";

const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
/** Frames across a strip's sheet, and down it. */
const SHEET = { across: 5, down: 6 };

const ffmpeg = (...args: string[]) =>
  execFileSync(FFMPEG, ["-y", "-loglevel", "error", ...args]);

export interface Sound {
  rate: number;
  /** 16-bit samples of two channels in turn, in base64. */
  pcm: string;
}
/** ffmpeg's arguments to read a soundtrack, kept in `folder`. */
function readsSound(folder: string, { rate, pcm }: Sound) {
  const raw = join(folder, "sound.pcm");
  writeFileSync(raw, Buffer.from(pcm, "base64"));
  const how = ["-f", "s16le", "-ar", String(rate), "-ac", "2"];
  return [...how, "-i", raw];
}
const AAC = ["-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"];

/** The frames in folder `frames` (0000.jpg on), with their sound if any. */
export const encodeClip = (frames: string, file: string, sound?: Sound) =>
  ffmpeg(
    ...["-framerate", String(FPS), "-i", join(frames, "%04d.jpg")],
    ...(sound ? readsSound(frames, sound) : []),
    ...["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20"],
    ...["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2"],
    ...[...AAC, file],
  );

/** The clip already filmed, with this sound under it. */
export function replaceSound(folder: string, file: string, sound: Sound) {
  const out = join(folder, "clip.mp4");
  ffmpeg(
    ...["-i", file, ...readsSound(folder, sound)],
    ...["-map", "0:v", "-map", "1:a", "-c:v", "copy", ...AAC, out],
  );
  copyFileSync(out, file);
}

/** The frames on sheets: `file` has a %02d for the sheet's number. */
export const encodeStrip = (
  frames: string,
  file: string,
  { across, down } = SHEET,
) =>
  ffmpeg(
    ...["-framerate", "1", "-i", join(frames, "%04d.jpg")],
    "-vf",
    `scale=560:-2:flags=lanczos,tile=${across}x${down}:padding=6:color=magenta`,
    ...["-q:v", "3", file],
  );
