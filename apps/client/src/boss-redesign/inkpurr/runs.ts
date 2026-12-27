// Ink that runs off Inkpurr: a bead swells where it hangs, its neck stretches,
// it lets go, falls and lands with a splash and a ring. Slow and lazy at
// first, quicker as he grows angry, streaming in the last chapter. What shows
// of one follows from the clock alone, so nothing is remembered.
import { smooth } from "../kit/color";
import type { Pt } from "../kit/view";
import type { InkRuns } from "./skeleton";

/** Pictures of a bead from its first swell until it lets go. */
export const HANGS = 12;
/** What is left of its neck, drawing back in. */
export const RECOILS = 2;
export const SPLASHES = 7;
/** Where the falling drop starts: this far below the root of its neck. */
export const LETS_GO = 21;

/** One place that drips, in units off the floor under him. */
export interface Run {
  key: string;
  at: Pt;
  /** The height of the floor it lands on. */
  floor: number;
  /** How far into its round it starts (0..1), so they don't all go at once. */
  late: number;
  /** Its depth among his pieces while it hangs and falls. */
  z: number;
  /** It takes this many times as long as the others. */
  slow?: number;
  /** It lands on bare floor: a spot of ink stays there a while. */
  stains?: boolean;
}
export interface Shown extends Pt {
  key: string;
  piece: string;
  z: number;
  alpha: number;
  size?: number;
}
/** Seconds from one drop to the next, by chapter, and to its letting go. */
const PACE: Record<number, { every: number; hangs: number }> = {
  1: { every: 3, hangs: 1.9 },
  2: { every: 1.9, hangs: 1.2 },
  3: { every: 1.15, hangs: 0.72 },
};
/** Units a second, a second: a slow, heavy ink. */
const FALL = 460;
const RECOIL = 0.16;
const SPLASH = 0.5;
const STAIN = 1.3;
/** On the floor: over the puddle, under him. */
export const ON_FLOOR = -98;
/** Dried on the floor: under everything of his, his far tail too. */
const IN_FLOOR = -1000;
/** The picture of a round that shows how it hangs when nothing is to move. */
const STILL = 7;

/** Where ink gathers on a limb, in his own space. */
interface Hanging {
  key: string;
  at: Pt;
  z: number;
}
/** How he stands this moment, for the ink to run off him. */
export interface Stance {
  view: number;
  phase: number;
  /** His copies are out: less runs off each, and alike. */
  crowd?: boolean;
  /** From a point of his hem, or of the rest of him, to units off the floor. */
  hem(p: Pt): Pt;
  rest(p: Pt): Pt;
  tail: Hanging;
  paws: Hanging[];
}
/** Every place that drips now. */
export function runsNow(runs: InkRuns, s: Stance): Run[] {
  const paw = runs.paw;
  const hem = runs.hem[s.view]
    .filter(({ from }) => from <= (s.crowd ? Math.min(s.phase, 2) : s.phase))
    .map(({ at, lands }, i, all): Run => ({
      key: `run${i}`,
      at: s.hem(at),
      floor: lands,
      late: (i * 0.618) % 1,
      z: 0.002 + i / all.length / 1000,
    }));
  if (s.crowd) return hem;
  return [
    ...hem,
    {
      ...s.tail,
      at: s.rest(s.tail.at),
      floor: runs.tailLands[s.view],
      late: 0.35,
      slow: 1.6,
      stains: true,
    },
    ...s.paws.map((p, i): Run => ({
      ...p,
      at: s.rest({ x: p.at.x + paw.x, y: p.at.y + paw.y }),
      floor: 6,
      late: 0.15 + i * 0.5,
      slow: 2.1,
      stains: true,
    })),
  ];
}

export function running(
  run: Run,
  clock: number,
  phase: number,
  still = false,
): Shown[] {
  const { key, at, floor, z } = run;
  if (still)
    return [{ key: `${key}-hang`, piece: `run_${STILL}`, ...at, z, alpha: 1 }];
  const slow = run.slow ?? 1,
    every = PACE[phase].every * slow,
    hangs = PACE[phase].hangs * Math.min(slow, 1.5),
    now = ((clock / every + run.late) % 1) * every,
    shown: Shown[] = [],
    down = Math.max(0, floor - at.y - LETS_GO),
    falls = Math.sqrt((2 * down) / FALL);
  if (now < hangs)
    shown.push({
      key: `${key}-hang`,
      piece: `run_${Math.floor((now / hangs) * HANGS)}`,
      ...at,
      z,
      alpha: smooth(0, 0.2, now),
    });
  // The last one may still be landing while the next one swells.
  for (const since of [now - hangs, now + every - hangs]) {
    if (since < 0) continue;
    if (since < RECOIL)
      shown.push({
        key: `${key}-recoil`,
        piece: `recoil_${Math.floor((since / RECOIL) * RECOILS)}`,
        ...at,
        z,
        alpha: 1 - smooth(0.5, 1, since / RECOIL),
      });
    if (since < falls)
      shown.push({
        key: `${key}-drop`,
        piece: "drop",
        x: at.x,
        y: at.y + LETS_GO + (FALL * since * since) / 2,
        z,
        alpha: 1,
      });
    const landed = since - falls;
    if (landed < 0) continue;
    if (landed < SPLASH)
      shown.push({
        key: `${key}-splash`,
        piece: `splash_${Math.floor((landed / SPLASH) * SPLASHES)}`,
        x: at.x,
        y: floor,
        z: ON_FLOOR + 0.5,
        alpha: 1 - smooth(0.7, 1, landed / SPLASH),
      });
    if (run.stains && landed < STAIN)
      shown.push(stain(`${key}-spot`, at.x, floor, landed / STAIN));
  }
  return shown;
}
/**
 * A spot of ink on bare floor, `gone` of the way (0..1) to dry. It dries from
 * its edge in and stays dark: fading whole, it lay there as a pale gray disc
 * that nothing seemed to have dropped.
 */
export const stain = (
  key: string,
  x: number,
  y: number,
  gone: number,
): Shown => ({
  key,
  piece: "spot",
  x,
  y,
  z: IN_FLOOR,
  alpha: smooth(0, 0.08, gone) * (1 - smooth(0.86, 1, gone)) * 0.9,
  size: 0.75 + 0.35 * smooth(0, 0.2, gone) - 0.85 * smooth(0.35, 1, gone),
});
