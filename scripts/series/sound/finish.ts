/** The last step of every mix: raised to its level, no peak over the ceiling. */
import { execFileSync } from "node:child_process";
import { RATE } from "./dsp";
import { RAISED_DB } from "./loudness";

/** The peak nothing passes (dBFS). */
const CEILING_DB = -2;

export function finish(raw: string, out: string) {
  execFileSync("ffmpeg", [
    ...["-v", "error", "-y", "-i", raw, "-af"],
    [
      `volume=${RAISED_DB}dB`,
      // Limited four times as fine, so no peak hides between two samples.
      `aresample=${RATE * 4}`,
      `alimiter=limit=${CEILING_DB}dB:attack=2:release=60:level=false`,
      `aresample=${RATE}`,
    ].join(","),
    ...["-c:a", "pcm_f32le", out],
  ]);
}
