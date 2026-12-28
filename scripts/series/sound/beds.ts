/**
 * What is heard all along, behind everything: the weather, the birds, the
 * night. A bed plays on over a cut, dips a little under a voice, and holds its
 * breath round a knock.
 */
import type { SceneScript, Sound } from "../engine/scene";
import { fromDb, samples } from "./dsp";
import { makeSound } from "./foley";
import { eachGain, lowerAt, talksOf, type Dip, type Stretch } from "./give-way";
import { isWeather, weatherSound } from "./weather";

/** How loud each bed is in the whole, in dB over how it is made; and how much
 *  lower round a knock: rain only thins out, birds fall silent. All of them as
 *  quiet as in the first cut (asked by the owner on 28 Dec): check-mix.mts
 *  keeps them there. */
export const BEDS = {
  rain: { loud: -4, hush: 7 },
  "thunder-near": { loud: -4, hush: 8 },
  "thunder-far": { loud: -5, hush: 8 },
  wind: { loud: -3, hush: 6 },
  birds: { loud: -3, hush: 18 },
  crickets: { loud: -3, hush: 18 },
} as const satisfies Record<string, { loud: number; hush: number }>;
export type Bed = keyof typeof BEDS;
export const isBed = (kind: string): kind is Bed => kind in BEDS;

/** Under a voice a bed is this much lower, in dB. */
const UNDER_VOICE = 3;
/** The hush before a knock, and after it. */
const HUSH = { before: 1.1, after: 0.9 } as const;

const dipsOf = (
  kind: Bed,
  script: SceneScript,
  lines: readonly Stretch[],
): Dip[] => [
  ...talksOf(lines).map((it) => ({ ...it, db: UNDER_VOICE })),
  ...script.sounds
    .filter((s) => s.kind.endsWith("-knock"))
    .map(({ at }) => ({
      from: at - HUSH.before,
      to: at + HUSH.after,
      db: BEDS[kind].hush,
    })),
];

/** One bed from its start to its end, over the cuts between. */
interface Run {
  kind: Bed;
  at: number;
  /** Its end; one that ends by itself has none. */
  to?: number;
  /** How loud it is from when. */
  loud: { from: number; k: number }[];
}
/** This close, one scene's bed goes on in the next. */
const JOINS_S = 0.06;
function runsOf(sounds: readonly Sound[]): Run[] {
  const runs: Run[] = [];
  for (const { kind, at, for: lasts, loud: k = 1 } of sounds) {
    // A scene cut off right at its bed's end leaves nothing of it.
    if (!isBed(kind) || lasts === 0) continue;
    const to = lasts === undefined ? undefined : at + lasts;
    const goesOn = runs.find(
      (r) => r.kind === kind && r.to !== undefined && at <= r.to + JOINS_S,
    );
    if (goesOn && to !== undefined) {
      goesOn.to = Math.max(goesOn.to!, to);
      goesOn.loud.push({ from: at, k });
    } else runs.push({ kind, at, to, loud: [{ from: at, k }] });
  }
  return runs;
}
/** From one loudness to the next, and from nothing and back. */
const TURNS_S = 0.12;
const EDGE_S = 0.05;
function loudAt({ at, to, loud }: Run, t: number) {
  let k = loud[0].k;
  for (const mark of loud.slice(1))
    k += (mark.k - k) * Math.max(0, Math.min(1, (t - mark.from) / TURNS_S));
  const edge = Math.min(t - at, to === undefined ? Infinity : to - t) / EDGE_S;
  return k * Math.max(0, Math.min(1, edge));
}
/** A bed as it is, for each ear. */
function soundOf(kind: Bed, at: number, lasts?: number) {
  if (isWeather(kind)) return weatherSound(kind, at, lasts);
  const mono = makeSound({ kind, at, for: lasts });
  return [mono, mono] as const;
}
/** Every bed of the film, laid into both ears of `into`. */
export function layBeds(
  into: readonly [Float32Array, Float32Array],
  script: SceneScript,
  lines: readonly Stretch[],
) {
  for (const run of runsOf(script.sounds)) {
    const { kind, at, to } = run;
    const dips = dipsOf(kind, script, lines);
    const ears = soundOf(kind, at, to === undefined ? undefined : to - at);
    const start = samples(at),
      made = fromDb(BEDS[kind].loud);
    const gainAt = (t: number) =>
      made * loudAt(run, at + t) * fromDb(-lowerAt(dips, at + t));
    ears.forEach((ear, side) =>
      eachGain(ear.length, gainAt, (i, gain) => {
        if (start + i < into[side].length)
          into[side][start + i] += ear[i] * gain;
      }),
    );
  }
}
