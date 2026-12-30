/**
 * What is heard all along, behind everything: the weather, the birds, the
 * night. A bed plays on over a cut, dips a little under a voice, and holds its
 * breath round a knock.
 */
import type { SceneScript, Sound, Stretch } from "../engine/scene";
import { fromDb, samples } from "./dsp";
import { makeSound } from "./foley";
import { dipsUnder, eachGain, lowerAt, type Dip, type Talk } from "./give-way";
import { holdPeaks } from "./hold-peaks";
import { isNature, natureSound } from "./nature";

interface Level {
  /** How loud it is in the whole, in dB over how it is made. */
  loud: number;
  /** So much lower under a voice, in dB. */
  under: number;
  /** And round a knock: rain only thins out, birds fall silent. */
  hush: number;
}
/** All as quiet as the owner wants them (28 Dec); check-mix.mts keeps them
 *  there. */
export const BEDS = {
  rain: { loud: -2, under: 1.5, hush: 9 },
  "thunder-near": { loud: -4, under: 3, hush: 8 },
  "thunder-far": { loud: -5, under: 3, hush: 8 },
  wind: { loud: -2.3, under: 1.5, hush: 6.7 },
  birds: { loud: -3, under: 3, hush: 18 },
  "lone-bird": { loud: -3, under: 3, hush: 18 },
  crickets: { loud: -3, under: 3, hush: 18 },
  brook: { loud: -3, under: 3, hush: 18 },
  // What is left when all of them hold their breath (about -60 dB in all).
  "trace-of-air": { loud: -19, under: 0, hush: 0 },
} as const satisfies Record<string, Level>;
export type Bed = keyof typeof BEDS;
export const isBed = (kind: string): kind is Bed => kind in BEDS;

/** The hush before a knock, and after it. */
const HUSH = { before: 1.1, after: 0.9 } as const;
/** From when to when everything behind the picture holds its breath: round
 *  each knock. */
export const hushesOf = (sounds: readonly Sound[]): Stretch[] =>
  sounds
    .filter((s) => s.kind.endsWith("-knock"))
    .map(({ at, quietFor = HUSH.after }) => ({
      from: at - HUSH.before,
      to: at + quietFor,
    }));

const dipsOf = (
  { kind, underMore = 0 }: Run,
  script: SceneScript,
  lines: readonly Talk[],
): Dip[] => [
  ...dipsUnder(lines, BEDS[kind].under + underMore),
  ...hushesOf(script.sounds).map((it) => ({ ...it, db: BEDS[kind].hush })),
];

/** One bed from its start to its end, over the cuts between. */
interface Run {
  kind: Bed;
  at: number;
  /** Its end; one that ends by itself has none. */
  to?: number;
  /** So long until it is all there, in seconds. */
  risesFor: number;
  /** So much further down under a voice than its kind, in dB. */
  underMore?: number;
  rolls?: Sound["rolls"];
  /** No peak of it over this, in dBFS. */
  peaks?: number;
  /** How loud it is from when. */
  loud: { from: number; k: number }[];
}
/** From one loudness to the next, and from nothing and back. */
const TURNS_S = 0.12;
const EDGE_S = 0.05;
/** This close, one scene's bed goes on in the next. */
const JOINS_S = 0.06;
function runsOf(sounds: readonly Sound[]): Run[] {
  const runs: Run[] = [];
  for (const {
    kind,
    at,
    for: lasts,
    loud: k = 1,
    risesFor = EDGE_S,
    underMore,
    peaks,
    rolls,
  } of sounds) {
    // A scene cut off right at its bed's end leaves nothing of it.
    if (!isBed(kind) || lasts === 0) continue;
    const to = lasts === undefined ? undefined : at + lasts;
    const goesOn = runs.find(
      (r) => r.kind === kind && r.to !== undefined && at <= r.to + JOINS_S,
    );
    if (goesOn && to !== undefined) {
      goesOn.to = Math.max(goesOn.to!, to);
      goesOn.loud.push({ from: at, k });
    } else
      runs.push({
        kind,
        at,
        to,
        risesFor,
        underMore,
        peaks,
        rolls,
        loud: [{ from: at, k }],
      });
  }
  return runs;
}
function loudAt({ at, to, risesFor, loud }: Run, t: number) {
  let k = loud[0].k;
  for (const mark of loud.slice(1))
    k += (mark.k - k) * Math.max(0, Math.min(1, (t - mark.from) / TURNS_S));
  const edge = Math.min(
    (t - at) / risesFor,
    to === undefined ? Infinity : (to - t) / EDGE_S,
  );
  return k * Math.max(0, Math.min(1, edge));
}
/** How much louder it is made so long after its start, in dB. */
function rolledAt(rolls: Run["rolls"], after: number) {
  if (!rolls) return 0;
  const next = rolls.findIndex((mark) => mark.after > after);
  if (next < 0) return rolls.at(-1)!.db;
  if (next === 0) return rolls[0].db;
  const [a, b] = [rolls[next - 1], rolls[next]];
  return a.db + ((b.db - a.db) * (after - a.after)) / (b.after - a.after);
}
/** A bed as it is, for each ear. */
function soundOf(kind: Bed, at: number, lasts?: number) {
  if (isNature(kind)) return natureSound(kind, at, lasts);
  const mono = makeSound({ kind, at, for: lasts });
  return [mono, mono] as const;
}
/** Every bed of the film, laid into both ears of `into`. */
export function layBeds(
  into: readonly [Float32Array, Float32Array],
  script: SceneScript,
  lines: readonly Talk[],
) {
  for (const run of runsOf(script.sounds)) {
    const { kind, at, to } = run;
    const dips = dipsOf(run, script, lines);
    const ears = soundOf(kind, at, to === undefined ? undefined : to - at);
    const start = samples(at),
      made = fromDb(BEDS[kind].loud);
    const gainAt = (t: number) =>
      made *
      loudAt(run, at + t) *
      fromDb(rolledAt(run.rolls, t) - lowerAt(dips, at + t));
    const heard = ears.map((ear) => {
      const as = new Float32Array(ear.length);
      eachGain(ear.length, gainAt, (i, gain) => (as[i] = ear[i] * gain));
      return as;
    });
    if (run.peaks !== undefined) holdPeaks(heard, run.peaks);
    heard.forEach((ear, side) => {
      const rest = into[side].length - start;
      for (let i = 0; i < ear.length && i < rest; i++)
        into[side][start + i] += ear[i];
    });
  }
}
