/**
 * A ring on the floor that reads on any court: its colour on an edge of
 * ink. On the root court's paving a violet line alone stands 1.5:1 from
 * the stone; beside its ink every note's colour stands over 3.7:1
 * (tests/unit/inked-ring.test.ts).
 */
import type Phaser from "phaser";

/** The ink, how far it shows past the colour (px), and how dark it is. */
export const RING_INK = { colour: 0x1c1712, past: 1.5, alpha: 0.7 };
/** Points round a ring: with Phaser's 32 a wide one shows its corners. */
const POINTS = { small: 32, wide: 96, from: 90 };

export interface InkedRing {
  x: number;
  y: number;
  /** Its reach across; `flat` is how much of that it reaches up and down. */
  radius: number;
  flat?: number;
  colour: number;
  width: number;
  alpha: number;
}
export function inkedRing(
  g: Phaser.GameObjects.Graphics,
  { x, y, radius, flat = 1, colour, width, alpha }: InkedRing,
) {
  const w = radius * 2,
    h = w * flat,
    points = radius > POINTS.from ? POINTS.wide : POINTS.small;
  return g
    .lineStyle(
      width + RING_INK.past * 2,
      RING_INK.colour,
      RING_INK.alpha * alpha,
    )
    .strokeEllipse(x, y, w, h, points)
    .lineStyle(width, colour, alpha)
    .strokeEllipse(x, y, w, h, points);
}
