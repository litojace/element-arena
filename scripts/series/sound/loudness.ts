/** How loud the film is as a whole: by ffmpeg's measure, and as it is to be. */
import { spawnSync } from "node:child_process";

/** Loudness of the whole (LUFS): a phone's feed, about. */
export const TARGET = { lufs: -16, within: 1 } as const;
/** What the mix is raised by to be that loud, in dB. The same for every cut,
 *  so that a voice stays as loud as it was when what is behind it changes. */
export const RAISED_DB = -0.2;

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
