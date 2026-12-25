import type { CreaturePart } from "../creature-design";
import type { RaisedArms } from "./rig-limbs";
import type { CastHand, Redesign, RedesignView } from "./registry";

type Point = readonly [x: number, y: number];

/** The near paw of the soft build at rest. */
export const SOFT_PAW: Record<RedesignView, CastHand> = {
  down: { part: "armR", at: [112, 148] },
  left: { part: "armR", at: [81, 147] },
  up: { part: "armR", at: [112, 148] },
};
/** Where a redesigned champion casts from in a view. */
export const castingHand = (design: Redesign, view: RedesignView): CastHand =>
  design.castHand?.[view] ?? SOFT_PAW[view];
const OTHER_HAND: Partial<Record<CreaturePart, CreaturePart>> = {
  armL: "armR",
  armR: "armL",
};
/** The hands its light starts between: one, or both when both rise. */
export function castingHands(design: Redesign, view: RedesignView): CastHand[] {
  const hand = castingHand(design, view),
    other = hand.both && OTHER_HAND[hand.part];
  const across = ([x, y]: Point): Point => [200 - x, y];
  return other
    ? [
        hand,
        {
          part: other,
          at: across(hand.at),
          raised: hand.raised && across(hand.raised),
        },
      ]
    : [hand];
}
/** Where a hand is in the drawing its arm shows now. */
export const handAt = (
  { part, at, raised }: CastHand,
  arms: RaisedArms,
): Point =>
  ((part === "armL" || part === "armR") && arms[part] && raised) || at;
/** The point in the middle of some. */
export const midpoint = (
  points: readonly { x: number; y: number }[],
): Point => [
  points.reduce((sum, { x }) => sum + x, 0) / points.length,
  points.reduce((sum, { y }) => sum + y, 0) / points.length,
];
/** A hand coming out from behind the body takes its light over in this far. */
const COMING_OUT = 3;
/**
 * How much of a cast's light lies over the body (0..1), the rest behind it,
 * with the hand `off` the midline (rig units).
 */
export function lightOver(
  { out = Infinity }: CastHand,
  view: RedesignView,
  off: number,
) {
  if (view !== "up") return 1;
  return Math.min(1, Math.max(0, (Math.abs(off) - out) / COMING_OUT));
}

/** How far it reaches, of the move's radius. */
const REACH = 1.7;
/**
 * It is laid down in this many ever smaller discs, too fine to see: the outer
 * ones almost nothing, together as solid as its middle.
 */
const DISCS = 24;
/** How much its outermost disc counts for, of its innermost. */
const EDGE = 0.1;
/** From this disc in, the light turns from the champion's color to white. */
const PALE_FROM = 0.2;

/** Which of a cast's lights: they differ in how solid they are. */
export type CastLightKind = "round" | "behind" | "over";
/** How solid each light's middle is, once every disc is laid on it. */
const MIDDLE: Record<CastLightKind, number> = {
  /** Glowing round the body from behind, with the hand before it. */
  round: 0.92,
  /** At a hand that is itself behind the body. */
  behind: 0.97,
  /** Over the paw it comes from: the paw's outline reads through it. */
  over: 0.41,
};

type Rgb = readonly [red: number, green: number, blue: number];
const channels = (color: number): Rgb => [
  (color >> 16) & 0xff,
  (color >> 8) & 0xff,
  color & 0xff,
];

/**
 * What a light shows at `out` of the way from its middle (0) to its edge (1):
 * its discs there laid over each other.
 */
export function castLightShade(
  color: number,
  kind: CastLightKind,
  out: number,
): { rgb: Rgb; alpha: number } {
  const own = channels(color),
    // What the discs count for on average: together they make the middle.
    average = (EDGE + 1) / 2;
  let alpha = 0,
    sum = [0, 0, 0];
  for (let disc = 0; disc < DISCS * (1 - out); disc++) {
    const inward = disc / (DISCS - 1),
      pale = Math.max(0, (inward - PALE_FROM) / (1 - PALE_FROM)),
      // The last one it reaches counts for as much of it as is there.
      share = Math.min(1, DISCS * (1 - out) - disc),
      counts = ((EDGE + (1 - EDGE) * inward) / average) * share,
      a = 1 - (1 - MIDDLE[kind]) ** (counts / DISCS);
    sum = sum.map(
      (was, i) => was * (1 - a) + (own[i]! + (255 - own[i]!) * pale) * a,
    );
    alpha += a * (1 - alpha);
  }
  const [r, g, b] = alpha ? sum.map((part) => part / alpha) : own;
  return { rgb: [r!, g!, b!], alpha };
}

/** Over the body, a light reaches no further than a basic attack's: it marks
 * the hand and leaves the costume in sight. */
const AT_HAND = 6;
/** Behind the body, how much wider the move's own light glows round it. */
const ROUND_BODY = 1.57;

/** One of a cast's lights this frame: how far it reaches, how lit it is. */
export interface CastLight {
  kind: CastLightKind;
  reach: number;
  lit: number;
}

/**
 * A cast is starting: one soft light in the champion's color at its hand,
 * in place of the pale ring and glyph in front of it. It says the same to an
 * opponent (`radius`: the bigger the move, the wider it glows from behind the
 * body), and only fades in and out (`lit`, 0..1), with no pulse to calm.
 * `over` of it is before the body (`lightOver`).
 */
export function handLights(
  over: number,
  { radius, lit, unit }: { radius: number; lit: number; unit: number },
): CastLight[] {
  const light = (kind: CastLightKind, wide: number, lit: number) => ({
    kind,
    // It swells a little as it lights.
    reach: wide * unit * REACH * (0.7 + 0.3 * lit),
    lit,
  });
  return [
    light("round", radius * ROUND_BODY, lit * over),
    light("over", Math.min(radius, AT_HAND), lit * over),
    light("behind", radius, lit * (1 - over)),
  ].filter(({ lit }) => lit > 0);
}
