/**
 * What steps back under a voice, or round a knock: how many dB lower, when.
 * The same for the music and for the beds, so that neither ever pumps.
 */
import type { Stretch } from "../engine/scene";
import { fromDb, RATE } from "./dsp";

/** A stretch of the film in which something is lower. */
export interface Dip extends Stretch {
  db: number;
}
/** Lines closer than this are one talk: nothing bobs up between them. */
const ONE_TALK_S = 1.1;
/** It steps back this fast, and comes back this slowly, in seconds. */
const STEPS_BACK_S = 0.35;
const COMES_BACK_S = 0.9;

/** The same lines, those close to each other as one. */
export const talksOf = (lines: readonly Stretch[]) =>
  [...lines]
    .sort((a, b) => a.from - b.from)
    .reduce<Stretch[]>((all, talk) => {
      const last = all.at(-1);
      if (!last || talk.from - last.to > ONE_TALK_S) return [...all, talk];
      return [
        ...all.slice(0, -1),
        { from: last.from, to: Math.max(last.to, talk.to) },
      ];
    }, []);

/** A line as what is behind it hears it. */
export interface Talk extends Stretch {
  /** It is hard to hear: everything steps back further under it. */
  faint?: boolean;
}
/** So much further, in dB. */
const FAINT_DB = 2;
/** Everything `db` lower under those lines, and more under a faint one. */
export const dipsUnder = (lines: readonly Talk[], db: number): Dip[] => [
  ...talksOf(lines).map((it) => ({ ...it, db })),
  ...lines
    .filter((it) => it.faint)
    .map(({ from, to }) => ({ from, to, db: db + FAINT_DB })),
];

/** How many dB lower at `t`: the deepest dip there, never two at once. */
export const lowerAt = (dips: readonly Dip[], t: number) =>
  dips.reduce((deepest, { from, to, db }) => {
    const down = (t - (from - STEPS_BACK_S)) / STEPS_BACK_S,
      up = (to + COMES_BACK_S - t) / COMES_BACK_S;
    const k = Math.max(0, Math.min(1, down, up));
    return Math.max(deepest, db * (0.5 - 0.5 * Math.cos(Math.PI * k)));
  }, 0);

/** Loudness is worked out this often, and drawn straight between. */
const STEP = 240;
/** Goes over a track of `length` samples, with how loud it is at each. */
export function eachGain(
  length: number,
  gainAt: (second: number) => number,
  use: (i: number, gain: number) => void,
) {
  let now = gainAt(0);
  for (let i = 0; i < length; i += STEP) {
    const next = gainAt((i + STEP) / RATE);
    for (let n = 0; n < STEP && i + n < length; n++)
      use(i + n, now + ((next - now) * n) / STEP);
    now = next;
  }
}
/** One ear, lower wherever `dips` says. */
export function stepBack(ear: Float32Array, dips: readonly Dip[]) {
  eachGain(
    ear.length,
    (t) => fromDb(-lowerAt(dips, t)),
    (i, gain) => (ear[i] *= gain),
  );
}
