/**
 * The season's music library (docs/series/music-library.md): pieces made
 * outside, cut on their own beats and laid under a film.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { filter, fromDb, RATE, samples, semitones } from "./dsp";
import type { Stereo } from "./mix";
import { readWav } from "./wav";

const FOLDER = fileURLToPath(
  new URL(
    "../../../docs/art/story-voices/film-elevenlabs/music",
    import.meta.url,
  ),
);
/** Every piece, and its tempo: a cut falls on one of its beats. */
export const THEMES = {
  chase: { file: "theme-chase.mp3", bpm: 152 },
  everyday: { file: "theme-everyday.mp3", bpm: 120 },
  sneaking: { file: "theme-sneaking.mp3", bpm: 96 },
  dread: { file: "theme-dread.mp3", bpm: 60 },
} as const;
export type Theme = keyof typeof THEMES;

/** A stretch of a theme under a stretch of the film, both in seconds. */
export interface LibraryCue {
  theme: Theme;
  from: number;
  to: number;
  /** Where in the theme it starts. */
  starts: number;
  /** How much louder than the file is, in dB: [second of the cue, dB]. The
   *  first one holds from the start, a later one from its second on. */
  levels: readonly (readonly [number, number])[];
  /** It sinks like a stopping tape, over its last so many seconds. */
  sinks?: number;
  /** How many semitones higher it plays, and faster by as much. */
  tuned?: number;
  /** Only what lies above this is heard, in Hz (of the theme as it is). */
  above?: number;
  /** It swells and sinks: [second of the cue, how much of it], in straight
   *  lines from one to the next. */
  swells?: readonly (readonly [number, number])[];
}
const speedOf = ({ tuned = 0 }: LibraryCue) => semitones(tuned);

/** No click where it comes in; no note cut in half where it stops. */
const COMES_IN_S = 0.004;
const STOPS_S = 0.05;

function read(theme: Theme): Stereo {
  const folder = mkdtempSync(join(tmpdir(), "library-")),
    wav = join(folder, "theme.wav");
  try {
    execFileSync("ffmpeg", [
      ...["-v", "error", "-i", join(FOLDER, THEMES[theme].file)],
      ...["-ar", `${RATE}`, "-ac", "2", "-c:a", "pcm_f32le", wav],
    ]);
    return readWav(wav);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

/** How far into the theme it is, `t` seconds after the cue's start. */
function placeIn(cue: LibraryCue, t: number) {
  const { from, to, starts, sinks = 0 } = cue,
    steady = to - from - sinks;
  if (!sinks || t <= steady) return starts + t * speedOf(cue);
  const sinking = t - steady;
  // (Its speed falls evenly from 1 to 0.)
  return (
    starts + (steady + sinking - sinking ** 2 / (2 * sinks)) * speedOf(cue)
  );
}
/** Where in the theme it stops. */
export const endsIn = (cue: LibraryCue) => placeIn(cue, cue.to - cue.from);
const levelAt = ({ levels }: LibraryCue, second: number) =>
  levels.reduce((now, [from, db]) => (second >= from ? db : now), levels[0][1]);

function swellAt({ swells }: LibraryCue, second: number) {
  if (!swells?.length) return 1;
  const next = swells.findIndex(([at]) => at > second);
  if (next < 0) return swells.at(-1)![1];
  if (!next) return swells[0][1];
  const [a, low] = swells[next - 1],
    [b, high] = swells[next];
  return low + ((high - low) * (second - a)) / (b - a);
}
/** Without what lies under `cue.above`: steep, or a plucked bass shows. */
function onlyAbove(cue: LibraryCue, ear: Float32Array) {
  if (!cue.above) return ear;
  const hz = cue.above * speedOf(cue);
  return [1, 2].reduce((it) => {
    const { run } = filter("high", hz);
    return it.map((v) => run(v));
  }, ear);
}

/** How far a cut lies off its theme's beats, in seconds. */
export function offBeat({ theme }: LibraryCue, place: number) {
  const beats = (place * THEMES[theme].bpm) / 60;
  return (Math.abs(beats - Math.round(beats)) * 60) / THEMES[theme].bpm;
}

/** All cues on one track, as long as the film, nothing stepping back yet. */
export function playLibrary(
  cues: readonly LibraryCue[],
  seconds: number,
): Stereo {
  const length = samples(seconds),
    out: Stereo = [new Float32Array(length), new Float32Array(length)],
    themes = new Map<Theme, Stereo>();
  for (const cue of cues) {
    const theme = themes.get(cue.theme) ?? read(cue.theme);
    themes.set(cue.theme, theme);
    const lasts = cue.to - cue.from,
      start = samples(cue.from);
    if (placeIn(cue, lasts) > theme[0].length / RATE)
      throw new Error(`${cue.theme} at ${cue.from} s: the theme is too short`);
    theme.forEach((ear, side) => {
      const cut = Float32Array.from({ length: samples(lasts) }, (_, i) => {
        const place = placeIn(cue, i / RATE) * RATE,
          whole = Math.floor(place),
          a = ear[whole] ?? 0,
          b = ear[whole + 1] ?? 0;
        return a + (b - a) * (place - whole);
      });
      onlyAbove(cue, cut).forEach((v, i) => {
        const t = i / RATE,
          gain =
            fromDb(levelAt(cue, t)) *
            swellAt(cue, t) *
            Math.min(1, t / COMES_IN_S, (lasts - t) / STOPS_S);
        if (start + i < length) out[side][start + i] += v * gain;
      });
    });
  }
  return out;
}
