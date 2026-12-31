// The twins' anger, chapter by chapter, each in its own way: Fizz stops
// laughing, Crackle stops pretending not to care. Their jelly darkens to a
// storm, the lightning in them runs faster and leaps off their skin, and the
// cloud on their heads stands on end. Looks only: an attack's own pose takes
// over as it winds up.
import type {
  TwinCue,
  TwinIndex,
  TwinLook,
  TwinMouth,
  TwinPose,
} from "../../boss-vector-twins";
import { clamp, smooth } from "../kit/color";
import { grown, roaring } from "../kit/ladder";
import { giltTint } from "./gilt";
import type { Tuft } from "./knot";
import { mixed } from "../kit/tint";
import { COLORS, type Mood } from "./palette";

export interface TwinTemper {
  /** Brings a calm pose to the chapter's temper. */
  settle(pose: TwinPose, cue: TwinCue & { gilded?: boolean }): void;
  /** What a piece is seen through this far into a chapter. */
  tint(piece: string, twin: TwinIndex, phase: number, turned: number): number;
  /** The color a gilded one's piece is seen through. */
  gilt(piece: string): number;
}
export interface Chapter {
  mood: Mood;
  tuft: Tuft;
  /** How bright the lightning in them is. */
  veins: number;
  /** How much of it leaps off their skin, at each place it does. */
  arcs: number[];
}
export const CHAPTERS: Chapter[] = [
  { mood: "calm", tuft: "soft", veins: 0.75, arcs: [] },
  { mood: "calm", tuft: "soft", veins: 0.95, arcs: [0.7, 0.7] },
  { mood: "storm", tuft: "wild", veins: 1, arcs: [1, 1, 1, 1] },
];
const LOOKS: Record<number, Partial<Record<TwinLook, TwinLook>>> = {
  2: { idle: "annoyed" },
  3: { idle: "furious", glare: "furious" },
};
const MOUTHS: Record<number, Partial<Record<TwinMouth, TwinMouth>>> = {
  2: { smile: "pout" },
  3: { smile: "snarl" },
};
/** Drawn up, leaning at you, its tentacles spread, and how they tremble. */
const POSTURE: Record<
  number,
  { tall: number; lean: number; spread: number; shake: number }
> = {
  2: { tall: 0.015, lean: 0.06, spread: 0.15, shake: 0.03 },
  3: { tall: 0.03, lean: 0.12, spread: 0.32, shake: 0.05 },
};

/** Their eyes as they roar into each chapter. */
const ROARS: Record<number, TwinLook> = { 2: "annoyed", 3: "furious" };
/** Seconds a roar and its own sparks last. */
const ROAR = 1.1;

const WHITE = 0xffffff;
const CALM_JELLY = /_(bell|frill|tent|knot)_.*calm/;
export const TEMPER: TwinTemper = {
  // The storm has its own drawing, laid over the charged one as it comes.
  tint: (piece, twin, phase, turned) =>
    phase > 1 && CALM_JELLY.test(piece)
      ? mixed(
          WHITE,
          COLORS[twin ? "ck" : "fz"].charged,
          phase === 2 ? turned : 1,
        )
      : WHITE,
  gilt: giltTint,
  settle(q, c) {
    q.gilt = c.gilded;
    const phase = clamp(Math.round(c.phase), 1, 3);
    q.phase = phase;
    q.turned = c.reduced ? 1 : smooth(0.05, 0.7, c.roarAge);
    q.stir = !c.reduced && !!c.lavish;
    const at = POSTURE[phase];
    if (q.gray > 0.5) return;
    const rest =
      (1 - (c.stance?.sunk ?? 0)) *
      (1 - smooth(0, 0.25, clamp(Math.max(c.windup, c.hurt)))) *
      smooth(0.4, 0.8, c.castAge);
    // At rest today's last chapter sparks all the time: a moving extra, like
    // the arcs that take its place here.
    if (!q.stir && rest > 0.99 && c.roarAge > ROAR) q.spark = 0;
    if (!at) return;
    q.look = LOOKS[phase][q.look] ?? q.look;
    q.mouth = MOUTHS[phase][q.mouth] ?? q.mouth;
    if (c.stagger || c.exposed) return;
    const roar = roaring(ROARS, phase, c.roarAge, q.mouth === "open", ROAR);
    if (roar) [q.look, q.mouth] = [roar, "roar"];
    const has = (of: (rung: typeof at) => number) =>
      grown(POSTURE, phase, q.turned!, of);
    q.squash *= 1 - has((at) => at.tall) * rest;
    q.pitch += has((at) => at.lean) * rest;
    q.spread = Math.max(q.spread, has((at) => at.spread) * rest);
    if (q.stir)
      q.spread +=
        has((at) => at.shake) * rest * Math.sin(q.clock * 9 + c.twin * 2);
  },
};
