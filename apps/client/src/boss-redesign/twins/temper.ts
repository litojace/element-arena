// The twins' anger, chapter by chapter, each in its own way: Fizz stops
// laughing, Crackle stops pretending not to care. Their jelly darkens to a
// storm, the lightning in them runs faster and leaps off their skin, and the
// cloud on their heads stands on end. Looks only: an attack's own pose takes
// over as it winds up.
import type {
  TwinCue,
  TwinLook,
  TwinMouth,
  TwinPose,
} from "../../boss-vector-twins";
import { clamp, smooth } from "../kit/color";
import type { Tuft } from "./knot";
import type { Mood } from "./palette";

export interface TwinTemper {
  /** Brings a calm pose to the chapter's temper. */
  settle(pose: TwinPose, cue: TwinCue): void;
}
export interface Chapter {
  mood: Mood;
  tuft: Tuft;
  /** How bright the lightning in them is, and how often it finds a new way. */
  veins: number;
  every: number;
  /** How much of it leaps off their skin. */
  arcs: number;
}
export const CHAPTERS: Chapter[] = [
  { mood: "calm", tuft: "soft", veins: 0.6, every: 1.5, arcs: 0 },
  { mood: "charged", tuft: "wild", veins: 0.85, every: 1.05, arcs: 0.65 },
  { mood: "storm", tuft: "wild", veins: 1, every: 0.7, arcs: 1 },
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
  2: { tall: 0.015, lean: 0.06, spread: 0.22, shake: 0.04 },
  3: { tall: 0.03, lean: 0.12, spread: 0.46, shake: 0.07 },
};

export const TEMPER: TwinTemper = {
  settle(q, c) {
    const phase = clamp(Math.round(c.phase), 1, 3);
    q.phase = phase;
    q.turned = c.reduced ? 1 : smooth(0.05, 0.7, c.roarAge);
    q.stir = !c.reduced && !!c.lavish;
    const at = POSTURE[phase];
    if (c.dead || c.down) return;
    const rest =
      (1 - smooth(0, 0.25, clamp(Math.max(c.windup, c.hurt)))) *
      smooth(0.4, 0.8, c.castAge) *
      q.turned;
    // Today's sparks in the last chapter are the arcs' job here.
    if (rest > 0.99) q.spark = 0;
    if (!at) return;
    q.look = LOOKS[phase][q.look] ?? q.look;
    q.mouth = MOUTHS[phase][q.mouth] ?? q.mouth;
    if (c.stagger || c.exposed) return;
    q.squash *= 1 - at.tall * rest;
    q.pitch += at.lean * rest;
    q.spread = Math.max(q.spread, at.spread * rest);
    if (q.stir)
      q.spread += at.shake * rest * Math.sin(q.clock * 9 + c.twin * 2);
  },
};
