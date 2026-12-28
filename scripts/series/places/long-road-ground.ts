/**
 * The lie of the land from their own front door: numbers only. The eye is
 * five champions up, over the road, so the forest does not hide how far it
 * goes. Its units are the frame's own pixels.
 */
import type { Point } from "../engine/arms";

export const EYE = { x: 540, y: 560, high: 5 } as const;
/** How strongly things shrink with distance: a champion a champion's height
 *  away would be this tall. */
const LENS = 1300;

/** A champion's height with its feet at `y`. */
export const tallAt = (y: number) => (y - EYE.y) / EYE.high;
/** A spot of the picture as a spot on the ground, in champions: how far to
 *  the right, and how far away. */
const onGround = ({ x, y }: Point) => {
  const s = tallAt(y);
  return { across: (x - EYE.x) / s, away: LENS / s };
};
const inPicture = (across: number, away: number): Point => {
  const s = LENS / away;
  return { x: EYE.x + across * s, y: EYE.y + EYE.high * s };
};

/** The road's middle from the porch's step to the hills, bend after bend. */
const BENDS: readonly Point[] = [
  { x: 288, y: 1516 },
  { x: 302, y: 1540 },
  { x: 356, y: 1562 },
  { x: 470, y: 1576 },
  { x: 600, y: 1580 },
  { x: 740, y: 1570 },
  { x: 880, y: 1536 },
  { x: 968, y: 1440 },
  { x: 900, y: 1330 },
  { x: 700, y: 1244 },
  { x: 560, y: 1164 },
  { x: 600, y: 1080 },
  { x: 760, y: 1014 },
  { x: 850, y: 954 },
  { x: 770, y: 896 },
  { x: 630, y: 852 },
  { x: 590, y: 812 },
  { x: 670, y: 776 },
  { x: 750, y: 746 },
  { x: 712, y: 718 },
  { x: 626, y: 694 },
  { x: 610, y: 672 },
  { x: 672, y: 652 },
  { x: 700, y: 634 },
  { x: 650, y: 618 },
  { x: 604, y: 604 },
  { x: 628, y: 590 },
  { x: 660, y: 578 },
];
/** Half the road's width, in champions; at the porch it starts as a path. */
const HALF_WIDE = 0.72;
const widens = (i: number) => 0.4 + 0.6 * Math.min(1, i / (STEPS * 1.4));
const STEPS = 14;
/** One smooth line through all of them. */
function smooth(points: readonly Point[]): Point[] {
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))];
  const spline = (a: number, b: number, c: number, d: number, k: number) =>
    b +
    0.5 *
      k *
      (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)));
  return points.slice(0, -1).flatMap((_, i) =>
    Array.from({ length: STEPS }, (_, j) => {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
        k = j / STEPS;
      return {
        x: spline(a.x, b.x, c.x, d.x, k),
        y: spline(a.y, b.y, c.y, d.y, k),
      };
    }),
  );
}
export const MIDDLE = smooth(BENDS);

/** How high in the picture the road's middle is, on the stretch that runs
 *  across it before the door: whoever walks there goes along it. */
export function roadAt(x: number) {
  const next = MIDDLE.findIndex((it) => it.x >= x),
    b = MIDDLE[next],
    a = MIDDLE[next - 1];
  if (!a || !b) throw new Error(`The road does not run across at x ${x}`);
  return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x || 1);
}

/** The road between two lines, each so far off its middle: -1 its left edge,
 *  1 its right one. */
export function strip(from: number, to: number): Point[] {
  const ground = MIDDLE.map(onGround);
  const side = (off: number) =>
    ground.map((g, i) => {
      const next = ground[Math.min(ground.length - 1, i + 1)],
        last = ground[Math.max(0, i - 1)];
      const dx = next.across - last.across,
        dz = next.away - last.away,
        long = Math.hypot(dx, dz) || 1;
      return inPicture(
        g.across + (dz / long) * off * HALF_WIDE * widens(i),
        g.away - (dx / long) * off * HALF_WIDE * widens(i),
      );
    });
  return [...side(from), ...side(to).reverse()];
}
