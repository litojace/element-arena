import type { Redesign, RedesignView } from "./registry";

/** What it draws with: a rig's effects, or a test's record of them. */
interface Brush {
  fillStyle(color: number, alpha: number): Brush;
  fillCircle(x: number, y: number, radius: number): Brush;
}
type Point = readonly [x: number, y: number];

/** The near paw of the soft build at rest, on the arm part (art units). */
const PAW: Record<RedesignView, Point> = {
  down: [112, 148],
  left: [81, 147],
  up: [112, 148],
};
/** Where the casting hand is in a view, on the `armR` part. */
export const castingHand = (design: Redesign, view: RedesignView): Point =>
  design.castHand?.[view] ?? PAW[view];

/** The light falls off in this many steps, too fine to see at battle size. */
const STEPS = 9;
/** How far it reaches, of the move's radius, and how solid each step is. */
const REACH = 1.55,
  THIN = 0.07,
  DENSE = 0.55;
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
  { color, radius, lit }: { color: number; radius: number; lit: number },
) {
  const reach = radius * REACH * (0.7 + 0.3 * lit);
  for (let step = 0; step < STEPS; step++) {
    const inward = step / (STEPS - 1),
      pale = Math.max(0, (inward - PALE_FROM) / (1 - PALE_FROM));
    g.fillStyle(
      paler(color, pale),
      (THIN + (DENSE - THIN) * inward) * lit,
    ).fillCircle(x, y, reach * (1 - 0.86 * inward));
  }
}
