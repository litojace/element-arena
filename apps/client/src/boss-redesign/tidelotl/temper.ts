// Tidelotl's anger, chapter by chapter: how it holds its face and gills at
// rest, the deeper water in its skin, and what churns up round it. Looks
// only: an attack's own pose takes over from the moment it winds up.
import { clamp, lerp, smooth } from "../kit/color";
import { grown, roaring } from "../kit/ladder";
import type { Riser } from "../kit/riser";
import type { LotlCue, LotlPose } from "../../boss-tidelotl";

export interface LotlTemper {
  /** Brings a calm pose to the chapter's temper. */
  settle(pose: LotlPose, cue: LotlCue & { gilded?: boolean }): void;
  /** The color its skin is seen through, `turned` of the way into a chapter. */
  tint(phase: number, turned: number): number;
  /** Is this piece skin? Gills, eyes and pearl keep their colors. */
  skin(piece: string): boolean;
  /** Its head with its spots alight, in a view: the last chapter's. */
  litHead(view: number): string;
  /** What leaves it, by chapter, from the middle of its waterline. */
  risers(phase: number): Riser[];
}

const FACES: Record<
  number,
  Partial<Record<LotlPose["expr"], LotlPose["expr"]>>
> = { 2: { idle: "annoyed" }, 3: { idle: "furious", glare: "furious" } };
const MOUTHS: Record<
  number,
  Partial<Record<LotlPose["mouth"], LotlPose["mouth"]>>
> = { 2: { smile: "pout" }, 3: { smile: "snarl", grin: "snarl" } };
/** Its eyes as it roars into each chapter, and how long that takes. */
const ROARS: Record<number, LotlPose["expr"]> = { 2: "annoyed", 3: "furious" };
const ROAR = 1.6;
/** Gills raised and quivering, the head carried low, the tail lashing. */
const POSTURE: Record<
  number,
  { flare: number; amp: number; crouch: number; lash: number; beat: number }
> = {
  2: { flare: 0.5, amp: 1.7, crouch: 2, lash: 0.12, beat: 2.6 },
  3: { flare: 1.35, amp: 2.6, crouch: 4, lash: 0.24, beat: 3.8 },
};
/** Deeper water each chapter, multiplied over the turquoise. */
const TINTS: Record<number, [number, number, number]> = {
  1: [255, 255, 255],
  2: [205, 232, 246],
  3: [158, 190, 255],
};
/** The last chapter's water, which its lit head is painted in already. */
export const FURY = TINTS[3];
export const litHead = (view: number) => `lit_${view}`;

/** Under the surface: its gills fold after it, and it is lost in the deep. */
const FOLDED = 0.9,
  DEEPER = 50;
/** How high it lies at rest, which it falls back to as its burst up ends. */
const AFLOAT = 20;
/** It sinks whole and comes up whole, what is under seen less with its depth. */
function goUnder(P: LotlPose, c: LotlCue) {
  if (c.seen !== undefined) P.alpha *= c.seen;
  const down = c.dead ? 0 : Math.max(c.dive ?? 0, 1 - clamp(c.rise));
  if (down > 0) {
    P.h -= DEEPER * down;
    P.droop = Math.max(P.droop, FOLDED * down);
    P.flare *= 1 - down;
    P.alpha *= 1 - smooth(0.7, 1, down);
  }
  if (!c.dead && c.rise < 1) {
    const landing = smooth(0.7, 1, c.rise);
    P.h = lerp(P.h, AFLOAT, landing);
    P.sx = lerp(P.sx, 1, landing);
    P.sy = lerp(P.sy, 1, landing);
  }
  if (down > 0 || c.dead) P.sunk = clamp((16 - P.h) / 24);
}
function settle(P: LotlPose, c: LotlCue & { gilded?: boolean }) {
  goUnder(P, c);
  P.gilt = c.gilded;
  P.turned = c.reduced ? 1 : smooth(0.05, 0.6, c.roarAge);
  P.stir = c.dead || c.reduced || !c.lavish ? 0 : 1;
  if (c.dead) return;
  const phase = Math.round(c.phase),
    at = POSTURE[phase];
  P.expr = FACES[phase]?.[P.expr] ?? P.expr;
  P.mouth = MOUTHS[phase]?.[P.mouth] ?? P.mouth;
  const roar = roaring(ROARS, phase, c.roarAge, P.mouth === "open", ROAR);
  if (roar && !c.stranded && !c.stagger) [P.expr, P.mouth] = [roar, "roar"];
  if (!at || c.stranded || c.stagger) return;
  const rest =
    (1 - smooth(0, 0.25, Math.max(c.windup, c.hurt))) *
    smooth(0.5, 0.9, c.castAge);
  const has = (of: (rung: typeof at) => number) =>
    grown(POSTURE, phase, P.turned!, of);
  P.flare = Math.max(
    P.flare,
    has((at) => at.flare),
  );
  P.gillAmp = Math.max(
    P.gillAmp,
    has((at) => at.amp),
  );
  P.hdy += has((at) => at.crouch) * rest;
  if (!c.reduced)
    P.trot +=
      has((at) => Math.tanh(2 * Math.sin(P.clock * at.beat)) * at.lash) * rest;
}

const channel = (phase: number, turned: number, i: number) => {
  const [from, to] = [TINTS[Math.max(1, phase - 1)], TINTS[phase]];
  return Math.round(from[i] + (to[i] - from[i]) * clamp(turned));
};
export const TEMPER: LotlTemper = {
  settle,
  tint: (phase, turned) =>
    (channel(phase, turned, 0) << 16) |
    (channel(phase, turned, 1) << 8) |
    channel(phase, turned, 2),
  skin: (piece) => /^(head|body|leg|stalk)/.test(piece),
  litHead,
  risers: (phase) =>
    [-74, 66, -30, 88, 20]
      .slice(0, phase === 3 ? 5 : phase === 2 ? 2 : 0)
      .map((x, i): Riser => ({
        key: `spout${i}`,
        piece: `drop`,
        from: { x, y: 4 + (i % 2) * 8 },
        drift: { x: Math.sign(x) * (5 + i * 2), y: -34 - (i % 3) * 12 },
        size: [1.1, 0.5],
        strong: 0.95,
        every: 1.7 + (i % 3) * 0.35,
        lasts: 1.2,
        late: (i * 0.37) % 1,
      })),
};
