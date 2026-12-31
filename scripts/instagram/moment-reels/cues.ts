/**
 * The game's own short recordings a Reel adds to its fight's sound (README.md
 * here): a pop as the count goes up, the coach's whistle as a photo is taken, a
 * photo's words as they come.
 */
import { renameSync } from "node:fs";
import { loudness } from "../level";
import { run } from "../reel-page";
import { comesOn, type Shown } from "./edit-list";
import { photosOf } from "./photo";
import { FPS } from "./plan";
import type { Reel } from "./reel";

/** apps/client/src/sounds/<name>.m4a (CREDITS.md there). */
export type Recording = "story-pop" | "story-bonk" | "story-whistle";
export type Cue = { recording: Recording; frame: number };

/** A cue's peak over the sound's loudness (dB): heard, under the voice. */
const OVER = 8;

export const cuesOf = (
  { counter, photoSound }: Pick<Reel, "counter" | "photoSound">,
  shown: Shown[],
): Cue[] => [
  ...(counter?.ticks ?? []).map((tick) => ({
    recording: "story-pop" as const,
    frame: comesOn(shown, tick),
  })),
  ...(photoSound
    ? photosOf(shown).map(({ from }) => ({
        recording: photoSound,
        frame: from,
      }))
    : []),
  ...photosOf(shown).flatMap(({ from }) =>
    (shown[from].close?.tags ?? []).flatMap(({ at, sound }) =>
      sound ? [{ recording: sound, frame: from + Math.round(at * FPS) }] : [],
    ),
  ),
];

const fileOf = (recording: Recording) =>
  `apps/client/src/sounds/${recording}.m4a`;

/** A recording's highest peak (dB). */
function peakOf(file: string) {
  // prettier-ignore
  const said = run("sh", ["-c", `ffmpeg -hide_banner -nostats -i "${file}" -af volumedetect -f null - 2>&1`]);
  const peak = String(said).match(/max_volume: (-?[\d.]+) dB/)?.[1];
  if (!peak) throw new Error(`cues: no peak in ${file}`);
  return Number(peak);
}

/** Lays the cues over a WAV, in place. */
export function addCues(wav: string, cues: Cue[]) {
  if (!cues.length) return;
  const level = loudness(wav) + OVER;
  const inputs = cues.flatMap(({ recording }) => ["-i", fileOf(recording)]);
  const each = cues.map(
    ({ recording, frame }, i) =>
      `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${(level - peakOf(fileOf(recording))).toFixed(2)}dB,adelay=${Math.round((frame / FPS) * 1000)}:all=1[c${i}]`,
  );
  const all = cues.map((_, i) => `[c${i}]`).join("");
  const out = wav.replace(/\.wav$/, "-cues.wav");
  // prettier-ignore
  run("ffmpeg", [
    "-v", "error", "-y", "-i", wav, ...inputs, "-filter_complex",
    `${each.join(";")};[0:a]${all}amix=inputs=${cues.length + 1}:normalize=0:duration=first[out]`,
    "-map", "[out]", "-c:a", "pcm_s16le", out,
  ]);
  renameSync(out, wav);
}
