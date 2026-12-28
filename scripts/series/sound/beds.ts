/**
 * What is heard all along, behind everything: the weather, the birds, the
 * night. A bed plays on over a cut, dips a little under a voice, and holds its
 * breath round a knock.
 */
import type { SceneScript, Sound } from "../engine/scene";
import { fromDb, RATE, samples } from "./dsp";
import { makeSound } from "./foley";
import { isWeather, weatherSound } from "./weather";

/** How loud each bed is in the whole, in dB over how it is made; and how much
 *  lower round a knock: rain only thins out, birds fall silent. */
export const BEDS = {
  rain: { loud: 3, hush: 9 },
  "thunder-near": { loud: 3, hush: 8 },
  "thunder-far": { loud: 3, hush: 8 },
  wind: { loud: 3, hush: 8 },
  birds: { loud: 8.5, hush: 22 },
  crickets: { loud: 11, hush: 22 },
} as const satisfies Record<string, { loud: number; hush: number }>;
export type Bed = keyof typeof BEDS;
export const isBed = (kind: string): kind is Bed => kind in BEDS;

/** Under a voice a bed is this much lower, in dB. */
const UNDER_VOICE = 3;
/** Lines closer than this are one talk: a bed does not bob between them. */
const ONE_TALK_S = 0.7;
/** It steps back this fast, and comes back this slowly, in seconds. */
const STEPS_BACK_S = 0.25;
const COMES_BACK_S = 0.6;
/** The hush before a knock, and after it. */
const HUSH = { before: 1.1, after: 0.9 } as const;

/** A stretch of the film in which a bed is lower. */
interface Dip {
  from: number;
  to: number;
  db: number;
}
function dipsOf(
  kind: Bed,
  script: SceneScript,
  talks: readonly { from: number; to: number }[],
): Dip[] {
  const talked = [...talks]
    .sort((a, b) => a.from - b.from)
    .reduce<{ from: number; to: number }[]>((all, talk) => {
      const last = all.at(-1);
      if (!last || talk.from - last.to > ONE_TALK_S) return [...all, talk];
      return [
        ...all.slice(0, -1),
        { from: last.from, to: Math.max(last.to, talk.to) },
      ];
    }, []);
  const knocks = script.sounds.filter((s) => s.kind.endsWith("-knock"));
  return [
    ...talked.map((it) => ({ ...it, db: UNDER_VOICE })),
    ...knocks.map(({ at }) => ({
      from: at - HUSH.before,
      to: at + HUSH.after,
      db: BEDS[kind].hush,
    })),
  ];
}
/** How many dB lower at `t`: the deepest dip there, never two at once. */
const lowerAt = (dips: readonly Dip[], t: number) =>
  dips.reduce((deepest, { from, to, db }) => {
    const down = (t - (from - STEPS_BACK_S)) / STEPS_BACK_S,
      up = (to + COMES_BACK_S - t) / COMES_BACK_S;
    const k = Math.max(0, Math.min(1, down, up));
    return Math.max(deepest, db * (0.5 - 0.5 * Math.cos(Math.PI * k)));
  }, 0);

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
/** Loudness is worked out this often, and drawn straight between. */
const STEP = 240;

/** Every bed of the film, laid into both ears of `into`. */
export function layBeds(
  into: readonly [Float32Array, Float32Array],
  script: SceneScript,
  talks: readonly { from: number; to: number }[],
) {
  for (const run of runsOf(script.sounds)) {
    const { kind, at, to } = run;
    const dips = dipsOf(kind, script, talks);
    const ears = soundOf(kind, at, to === undefined ? undefined : to - at);
    const start = samples(at),
      made = fromDb(BEDS[kind].loud);
    const gainAt = (i: number) => {
      const t = at + i / RATE;
      return made * loudAt(run, t) * fromDb(-lowerAt(dips, t));
    };
    ears.forEach((ear, side) => {
      let now = gainAt(0);
      for (let i = 0; i < ear.length; i += STEP) {
        const next = gainAt(i + STEP);
        for (let n = 0; n < STEP && i + n < ear.length; n++) {
          const place = start + i + n;
          if (place >= into[side].length) break;
          into[side][place] += ear[i + n] * (now + ((next - now) * n) / STEP);
        }
        now = next;
      }
    });
  }
}
