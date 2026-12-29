// What this Prismell does that today's has no part for: its stalks sway, its
// glasses slide, its mirrors turn or come loose. Read off the battle's cue;
// each comes on and goes with a slide or a fade, never at once.
import type { PrismellCue, PrismellPose } from "../../boss-prismell";
import { clamp, lerp, smooth } from "../kit/color";
import { TEMPER } from "../prismell/temper";
import type { PrismellTemper } from "../prismell/temper";
import type { Side } from "./solids";

export interface DiscoMoves {
  /** How far each stalk leans from rest (radians, + to the right). */
  stalks: Record<Side, number>;
  /** Its glasses: 0 worn low, 1 pushed up over its eyes; and how askew. */
  shades: number;
  askew: number;
  /** How much of its stalks it has drawn in, 0-1. */
  drawn: number;
  /** Every mirror turned one way: the lance's aim. */
  aimed: number;
  /** Mirrors off the ball: how far they have risen, and how much they show. */
  risen: number;
  loose: number;
  /** On Low: its blazing ball does without the light over its band. */
  plain: boolean;
}
export const AT_EASE: DiscoMoves = {
  stalks: { 1: 0, [-1]: 0 },
  shades: 0,
  askew: 0,
  drawn: 0,
  aimed: 0,
  risen: 0,
  loose: 0,
  plain: false,
};
const LANCES = ["prism-lance", "refraction"];
/**
 * It winces at its own Glare: that much shorter, its eyes stay below the sign
 * that tells raiders to look away.
 */
const WINCE = 0.16;
/** Seconds after a cast until what it held up has gone. */
const GONE = { aimed: 0.35, loose: 0.4, shades: [0.55, 0.95] } as const;

function movesOf(P: PrismellPose, c: PrismellCue): DiscoMoves {
  const still = c.reduced,
    wind = clamp(c.windup || 0),
    lance = LANCES.includes(c.windKind ?? ""),
    lanced = LANCES.includes(c.castKind ?? ""),
    // Under Reduce motion too: what fades out is calm, what vanishes is not.
    fading = (seconds: number) => 1 - smooth(0, seconds, c.castAge);
  // Together, so the glasses stay on: the tips a little later than the head.
  const sway = P.motion * 0.03 * Math.sin(P.t * 1.25 + 0.7) - P.hrot * 0.5,
    /** Up on end, a little apart. */
    perked = c.exposed ? 0.05 : 0.04 * P.shine,
    lolling = c.stagger ? (P.motion ? 0.15 * Math.sin(c.clock * 2.3) : 0.1) : 0;
  const lean = (side: Side) =>
    sway + side * perked + lolling + (P.motion ? 0.08 * c.hurt * side : 0);
  const glaring = c.windKind === "glare" ? smooth(0, 0.3, wind) : 0,
    glared =
      c.castKind === "glare"
        ? 1 - smooth(GONE.shades[0], GONE.shades[1], c.castAge)
        : 0,
    halo = c.windKind === "halo-crush" ? wind : 0,
    crushed = c.castKind === "halo-crush" ? fading(GONE.loose) : 0;
  const shades = c.stagger || c.exposed ? 0 : Math.max(glaring, glared);
  return {
    stalks: { 1: lean(1), [-1]: lean(-1) },
    shades,
    drawn: WINCE * shades,
    askew: c.stagger ? 0.24 : c.exposed ? 0.08 : 0.1 * c.hurt * P.motion,
    aimed: Math.max(
      lance ? smooth(0, 0.6, wind) : 0,
      lanced ? fading(GONE.aimed) : 0,
    ),
    risen: still
      ? 0.6
      : Math.max(halo, lerp(1.5, 1, crushed) * Math.sign(crushed)),
    loose: Math.max(smooth(0, 0.35, halo), crushed),
    plain: !c.lavish,
  };
}
export const DISCO_TEMPER: PrismellTemper = {
  settle(P, c) {
    TEMPER.settle(P, c);
    P.disco = c.dead ? AT_EASE : movesOf(P, c);
  },
  seams: TEMPER.seams,
};
