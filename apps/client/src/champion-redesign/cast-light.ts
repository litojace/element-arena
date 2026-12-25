import type { CreaturePart } from "../creature-design";
import type { RaisedArms } from "./rig-limbs";
import type { CastHand, Redesign, RedesignView } from "./registry";

/** What it draws with: a rig's effects, or a test's record of them. */
interface Brush {
  fillStyle(color: number, alpha: number): Brush;
  fillCircle(x: number, y: number, radius: number): Brush;
}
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

/** The light falls off in steps this wide (game units), too fine to see. */
const STEP = 0.75;
/** How far it reaches, of the move's radius. */
const REACH = 1.7;
/** How solid its edge is, and its middle once every step is laid on it. */
const EDGE = 0.015,
  MIDDLE = 0.96;
/** The same over the paw it comes from: the paw's outline reads through it. */
const MIDDLE_OVER = 0.36;
/** From this step in, the light turns from the champion's color to white. */
const PALE_FROM = 0.2;

/** A color on its way to white (0 to 1). */
const paler = (color: number, t: number) =>
  [16, 8, 0].reduce((sum, shift) => {
    const part = (color >> shift) & 0xff;
    return sum | (Math.round(part + (0xff - part) * t) << shift);
  }, 0);

/**
 * A cast is starting: one soft light in the champion's color at its hand,
 * in place of the pale ring and glyph in front of it. It says the same to an
 * opponent (`radius`: the bigger the move, the bigger the light), and only
 * fades in and out (`lit`, 0..1), with no pulse to calm.
 */
export function drawCastLight(
  g: Brush,
  [x, y]: Point,
  {
    color,
    radius,
    lit,
    middle = MIDDLE,
  }: { color: number; radius: number; lit: number; middle?: number },
) {
  const reach = radius * REACH * (0.7 + 0.3 * lit),
    steps = Math.ceil(reach / STEP),
    // Laid over each other, this many of these make the middle's solidity.
    dense = 2 * (1 - (1 - middle) ** (1 / steps)),
    edge = Math.min(EDGE, dense);
  for (let step = 0; step < steps; step++) {
    const inward = step / (steps - 1),
      pale = Math.max(0, (inward - PALE_FROM) / (1 - PALE_FROM));
    g.fillStyle(
      paler(color, pale),
      (edge + (dense - edge) * inward) * lit,
    ).fillCircle(x, y, reach * (1 - step / steps));
  }
}

/** Over the body, a light reaches no further than a basic attack's: it marks
 * the hand and leaves the costume in sight. */
const AT_HAND = 6;
/** Behind the body, how much wider the move's own light glows round it, and
 * how strong it is. */
const ROUND_BODY = 1.7,
  ROUND_BODY_LIT = 0.75;

/**
 * A cast's light on the layers before and behind the body, `over` of it
 * before (`lightOver`). The bigger the move, the wider it glows from behind.
 */
export function drawHandLight(
  before: Brush,
  behind: Brush,
  hand: Point,
  over: number,
  light: { color: number; radius: number; lit: number; unit: number },
) {
  const { color, lit, unit } = light,
    radius = light.radius * unit;
  if (over > 0) {
    drawCastLight(behind, hand, {
      color,
      radius: radius * ROUND_BODY,
      lit: lit * over * ROUND_BODY_LIT,
    });
    drawCastLight(before, hand, {
      color,
      radius: Math.min(radius, AT_HAND * unit),
      lit: lit * over,
      middle: MIDDLE_OVER,
    });
  }
  if (over < 1)
    drawCastLight(behind, hand, { color, radius, lit: lit * (1 - over) });
}
