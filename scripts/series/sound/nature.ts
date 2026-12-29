/**
 * Thunder, rain and birds, from recordings: each cut to where it starts,
 * without the lows no phone gives, and leveled, so that another take can stand
 * in for it.
 */
import { fileURLToPath } from "node:url";
import { filter, fromDb, RATE, samples } from "./dsp";
import { onPhone, together, windows } from "./heard";
import type { Stereo } from "./mix";
import { readRecording } from "./recordings";

/** Under this there is only a rumble that eats up the room there is. */
const LOWEST_HZ = 40;
interface Recorded {
  /** Which recording it is. */
  take: string;
  /** How loud it is on a phone, in dB: what strikes and what calls at its
   *  loudest, what goes on as a whole. */
  level: number;
  /** One that strikes once, thunder, starts where it is within so many dB of
   *  its loudest: with the crack when it is near, with the first of its roll
   *  when it is far. Without this it goes on, over and over. */
  startsWithin?: number;
  /** Calls, with nothing between them. */
  calls?: true;
}
/** The two kinds of thunder are the owner's choice (29 Dec 2026), for every
 *  episode; a script that needs a third asks for it. */
const RECORDED = {
  "thunder-near": { take: "near2", level: -15, startsWithin: 12 },
  "thunder-far": { take: "far1", level: -15, startsWithin: 10 },
  // (Brighter than the one before it, so nearer the voices: a little lower.)
  rain: { take: "rain3", level: -27.9 },
  birds: { take: "birds1", level: -25, calls: true },
  /** One, far off, now and then. */
  "lone-bird": { take: "lone1", level: -30, calls: true },
  /** Of a kitchen: a big oven's roar, and the room itself at night. */
  "oven-fire": { take: "oven-fire", level: -28 },
  "night-kitchen": { take: "night-kitchen", level: -38 },
} as const satisfies Record<string, Recorded>;
export type Nature = keyof typeof RECORDED;
export const isNature = (kind: string): kind is Nature => kind in RECORDED;
const recordedAs = (kind: Nature): Recorded => RECORDED[kind];
/** The recording a sound is cut from, by its file's name. */
export const takeOf = (kind: Nature) => recordedAs(kind).take;
/** Whether it is calls: how loud it is, is how loud those are. */
export const callsOut = (kind: string) =>
  isNature(kind) && !!recordedAs(kind).calls;
/** What is kept from before that, so that nothing starts with a click. */
const LEAD_S = 0.03;
const FADES_OUT_S = 1;
/** A loop's end runs into its start for this long. */
const CROSSES_S = 1.5;

const bothEars = (sound: Stereo, change: (ear: Float32Array) => Float32Array) =>
  sound.map(change) as unknown as Stereo;
function withoutRumble(ear: Float32Array) {
  const steep = [
    filter("high", LOWEST_HZ, 0.54),
    filter("high", LOWEST_HZ, 1.31),
  ];
  return ear.map((v) => steep.reduce((x, f) => f.run(x), v));
}
const phoneWindows = (sound: Stereo) =>
  windows(bothEars(sound, onPhone), 0, sound[0].length / RATE);
const loudest = (all: readonly { db: number }[]) =>
  Math.max(...all.map((w) => w.db));

/** The sample at which thunder starts, looked for in both ears. */
const LOOK = samples(0.01);
function startOf([left, right]: Stereo, within: number) {
  const power: number[] = [];
  for (let i = 0; i + LOOK <= left.length; i += LOOK) {
    let sum = 0;
    for (let n = i; n < i + LOOK; n++) sum += left[n] ** 2 + right[n] ** 2;
    power.push(sum);
  }
  const enough = Math.max(...power) * fromDb(-within) ** 2;
  return power.findIndex((p) => p >= enough) * LOOK;
}
function cutThunder(sound: Stereo, within: number): Stereo {
  const from = Math.max(0, startOf(sound, within) - samples(LEAD_S));
  return bothEars(sound, (ear) => {
    const kept = ear.slice(from),
      fades = samples(FADES_OUT_S);
    return kept.map(
      (v, i) =>
        v *
        Math.min(1, i / samples(LEAD_S)) *
        Math.min(1, (kept.length - i) / fades),
    );
  });
}

/** One recording as it would be used: cut and leveled. */
export function natureFrom(kind: Nature, take: string): Stereo {
  const file = fileURLToPath(
    new URL(`./recordings/${take}.mp3`, import.meta.url),
  );
  const { level, startsWithin, calls } = recordedAs(kind),
    clear = bothEars(readRecording(file), withoutRumble),
    strikes = startsWithin !== undefined;
  const cut = strikes ? cutThunder(clear, startsWithin) : clear,
    heard = phoneWindows(cut);
  const gain = fromDb(
    level - (strikes || calls ? loudest(heard) : together(heard)),
  );
  return bothEars(cut, (ear) => ear.map((v) => v * gain));
}
const made = new Map<Nature, Stereo>();
/** The one that is used, made once. */
function recorded(kind: Nature): Stereo {
  const sound = made.get(kind) ?? natureFrom(kind, recordedAs(kind).take);
  made.set(kind, sound);
  return sound;
}

/** Over and over, each time with its ears changed round, so that the same
 *  drops are not heard coming back. `from`: how far into it this one starts. */
function looped(sound: Stereo, seconds: number, from: number): Stereo {
  const crosses = samples(CROSSES_S),
    round = sound[0].length - crosses,
    first = round + (samples(from) % round);
  const side = (ear: number) =>
    Float32Array.from({ length: samples(seconds) }, (_, i) => {
      const turn = Math.floor((first + i) / round),
        n = (first + i) % round;
      const now = sound[(ear + turn) % 2][n];
      if (n >= crosses) return now;
      const before = sound[(ear + turn + 1) % 2][n + round];
      const angle = ((n / crosses) * Math.PI) / 2;
      return now * Math.sin(angle) + before * Math.cos(angle);
    });
  return [side(0), side(1)];
}
/** `at`: when it is heard in the film; what goes on needs `seconds`, how
 *  long. */
export function natureSound(
  kind: Nature,
  at: number,
  seconds?: number,
): Stereo {
  if (recordedAs(kind).startsWithin !== undefined) return recorded(kind);
  if (seconds === undefined)
    throw new Error(`${kind} at ${at} s: say for how long`);
  return looped(recorded(kind), seconds, Math.abs(at));
}
