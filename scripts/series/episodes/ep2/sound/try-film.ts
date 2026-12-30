/** The frames draw-cut.mts drew of some shots, joined with a sound. */
import { execFileSync } from "node:child_process";
import { readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";

interface Try {
  /** draw-cut.mts's work folder. */
  frames: string;
  sound: string;
  out: string;
  first: number;
  last: number;
}
export function filmTry({ frames, sound, out, first, last }: Try) {
  const shots = timedShots().filter(
      ({ number }) => number >= first && number <= last,
    ),
    seconds = shots.reduce((sum, { lasts }) => sum + lasts, 0),
    files = shots.flatMap(({ number }) => {
      const folder = resolve(
        frames,
        `shot-${labelOf(number).padStart(2, "0")}`,
      );
      return readdirSync(folder)
        .sort()
        .map((file) => join(folder, file));
    }),
    list = `${out}.txt`,
    // (They are drawn on the film's clock, evenly.)
    fps = Math.round(files.length / seconds);
  if (Math.abs(files.length - seconds * fps) > 2)
    throw new Error(
      `${frames}: ${files.length} frames for ${seconds.toFixed(2)} s: drawn from another cut`,
    );
  writeFileSync(
    list,
    files.map((file) => `file '${file}'\nduration ${1 / fps}`).join("\n"),
  );
  execFileSync("ffmpeg", [
    ...["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list],
    ...["-i", sound, "-r", String(fps), "-t", String(seconds)],
    ...["-vf", "scale=720:-2:in_range=full:out_range=tv,format=yuv420p"],
    ...["-c:v", "libx264", "-crf", "21", "-c:a", "aac", "-b:a", "192k"],
    ...["-movflags", "+faststart", out],
  ]);
}
