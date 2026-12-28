/** How loud the film is as a whole, by ffmpeg's measure, and is to be. */
import { spawnSync } from "node:child_process";

/** Loudness of the whole (LUFS): a phone's feed. */
const TARGET_LUFS = -16;

export function loudnessOf(file: string) {
  const { stderr } = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-nostats", "-i", file].concat([
      ...["-af", "ebur128", "-f", "null", "-"],
    ]),
    { encoding: "utf8" },
  );
  const lufs = [...stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)?.[1];
  if (!lufs) throw new Error(`${file}: ffmpeg measured no loudness`);
  return Number(lufs);
}
/** What a mix is raised by to be as loud as it should, in dB. */
export const raiseOf = (file: string) => TARGET_LUFS - loudnessOf(file);
