// Lumiwick's anger, chapter by chapter: merry; then put out, its paper singed
// at the rim and its flame wider; then burning through, a crown of fire on
// it. Looks only: an attack's own pose takes over as it winds up.
import { GROUND_H, type LumiCue, type LumiPose } from "../../boss-lumiwick";
import { clamp, lerp, smooth } from "../kit/color";
import { grown, roaring } from "../kit/ladder";
import type { Riser } from "../kit/riser";
import { giltTint } from "./gilt";
import type { ExprName, MouthName } from "./face";
import type { Mood } from "./paper";

export interface LumiTemper {
  /** Brings a calm pose to the chapter's temper. */
  settle(pose: LumiPose, cue: LumiCue & { gilded?: boolean }): void;
  /** The color a gilded one's piece is seen through. */
  gilt(piece: string): number;
}
/**
 * Its paper in each chapter, and the flame on its crown: how tall and how wide,
 * and how big the two beside it are. In the air its crown is close under the
 * hint line, so its anger spreads the fire out rather than up.
 */
export interface Chapter {
  mood: Mood;
  tall: number;
  wide: number;
  beside: number;
}
export const CHAPTERS: Chapter[] = [
  { mood: "calm", tall: 0.74, wide: 0.74, beside: 0 },
  { mood: "singed", tall: 0.4, wide: 1.1, beside: 0.42 },
  { mood: "burning", tall: 0.42, wide: 1.4, beside: 0.6 },
];
/** Its merry flame while it flies, as an Ascendant one does from the start. */
export const CALM_ALOFT = { tall: 0.44, wide: 0.92 };
/**
 * How high it hovers at rest, and how much lower than today's a redesigned one
 * does: its fire clear of the hint line on a phone.
 */
const HOVER = 150;
export const LOWER = 28;
/** The same before it has flown up, so that it still reads as down there. */
export const LOWER_DOWN = 18;
/** Its resting faces in each chapter, by the calm one they replace. */
const FACES: Record<number, Partial<Record<string, ExprName>>> = {
  2: { idle: "annoyed" },
  3: { idle: "furious", glare: "furious" },
};
const MOUTHS: Record<number, Partial<Record<string, MouthName>>> = {
  2: { smirk: "pout" },
  3: { smirk: "snarl" },
};
/** Its eyes as it roars into each chapter, and how long that takes. */
const ROARS: Record<number, ExprName> = { 2: "annoyed", 3: "furious" };
const ROAR = 2.3;
/** Drawn up tall, leaning at you, its ribbons lifted and how they lash. */
const POSTURE: Record<
  number,
  {
    tall: number;
    lean: number;
    lift: number;
    lash: number;
    speed: number;
  }
> = {
  2: { tall: 0.02, lean: 0.03, lift: 0.22, lash: 0.05, speed: 4 },
  3: { tall: 0.04, lean: 0.06, lift: 0.5, lash: 0.1, speed: 6.5 },
};

/** 0-1: how far it is from any attack: none wound up, none just cast. */
const idling = (c: LumiCue) =>
  c.stagger || c.exposed || c.dead
    ? 0
    : (1 - smooth(0, 0.25, clamp(c.windup))) * smooth(0.5, 0.9, c.castAge);
/** How much lower than today's it hovers at a height; nothing on the floor. */
const lowerAt = (h: number, aloft: number) =>
  lerp(LOWER_DOWN * clamp((h - GROUND_H) / 28), LOWER, aloft);

export const TEMPER: LumiTemper = {
  gilt: giltTint,
  settle(P, c) {
    P.gilt = c.gilded;
    // A hit makes it flinch where it hovers: its height leaves hits alone.
    const idle = idling(c),
      rest = idle * (1 - smooth(0, 0.25, clamp(c.hurt))),
      aloft = clamp((P.h - (HOVER - 30)) / 30);
    P.aloft = idle * aloft;
    P.h -= idle * lowerAt(P.h, aloft);
    const at = POSTURE[P.phase];
    if (!at || c.dead) return;
    P.turned = c.reduced ? 1 : smooth(0.05, 0.7, c.roarAge);
    P.stir = !c.reduced && !!c.lavish;
    P.expr = FACES[P.phase][P.expr] ?? P.expr;
    P.mouth = MOUTHS[P.phase][P.mouth] ?? P.mouth;
    if (c.stagger || c.exposed) return;
    const roar = roaring(ROARS, P.phase, c.roarAge, P.mouth === "grin", ROAR);
    if (roar) [P.expr, P.mouth] = [roar, "roar"];
    const has = (of: (rung: typeof at) => number) =>
        grown(POSTURE, P.phase, P.turned!, of),
      lash = P.stir ? has((at) => at.lash * Math.sin(P.clock * at.speed)) : 0;
    P.sy *= 1 + has((at) => at.tall) * rest;
    P.sx *= 1 - has((at) => at.tall) * 0.7 * rest;
    P.pitch += has((at) => at.lean) * rest;
    P.liftL += (has((at) => at.lift) + lash) * rest;
    P.liftR += (has((at) => at.lift) - lash) * rest;
  },
};
/** Embers off its crown and its burned hem in the last chapter. */
export const EMBERS: Riser[] = [
  { x: -20, y: -112, dx: -16, dy: -52, late: 0, size: 1.1 },
  { x: 17, y: -116, dx: 20, dy: -60, late: 0.37, size: 0.9 },
  { x: -62, y: 34, dx: -26, dy: -66, late: 0.62, size: 0.8 },
  { x: 64, y: 26, dx: 24, dy: -72, late: 0.83, size: 1 },
].map(({ x, y, dx, dy, late, size }, i) => ({
  key: `ember${i}`,
  piece: "ember",
  from: { x, y },
  drift: { x: dx, y: dy },
  size: [size, size * 0.35],
  strong: 0.95,
  every: 2.1,
  lasts: 1.9,
  late,
  glow: true,
}));
