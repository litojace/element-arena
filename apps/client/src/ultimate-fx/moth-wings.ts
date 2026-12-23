import { mixColour } from "../animation/colour-cycle";
import type { G } from "../fx-kits";
import { StillDrawings } from "../graphics-list/still-drawings";

/**
 * A pair of moth's wings, drawn in light: a dark rim with gold spots, the
 * wing, a pale root, two veins and an eyespot on each. Radiant Flare's
 * lantern wears them small and opens them over the floor when it bursts.
 */
type Pt = { x: number; y: number };

/** Corners cut twice, so a few points make a soft edge (Chaikin). */
function soft(pts: Pt[]): Pt[] {
  let line = pts;
  for (let pass = 0; pass < 2; pass++)
    line = line.flatMap((p, i) => {
      const q = line[(i + 1) % line.length];
      return [
        { x: p.x * 0.75 + q.x * 0.25, y: p.y * 0.75 + q.y * 0.25 },
        { x: p.x * 0.25 + q.x * 0.75, y: p.y * 0.25 + q.y * 0.75 },
      ];
    });
  return line;
}
const at = (pairs: number[][]) => pairs.map(([x, y]) => ({ x, y }));
/** The right-hand wings, body at the origin, the furthest tip 1 away. */
const UPPER = soft(
  at([
    [0.02, 0.06],
    [0.06, -0.2],
    [0.34, -0.62],
    [0.72, -0.74],
    [0.98, -0.6],
    [0.96, -0.3],
    [0.84, -0.14],
    [0.86, 0.02],
    [0.6, 0.14],
    [0.24, 0.12],
  ]),
);
const LOWER = soft(
  at([
    [0.02, 0.02],
    [0.4, 0.1],
    [0.7, 0.16],
    [0.76, 0.42],
    [0.6, 0.62],
    [0.52, 0.9],
    [0.36, 0.72],
    [0.14, 0.52],
  ]),
);
/**
 * An outline without the points nobody misses: it stays within `off` of it
 * (Douglas-Peucker). Its ends stay.
 */
function sparser(line: Pt[], off: number): Pt[] {
  const a = line[0],
    b = line[line.length - 1],
    long = Math.hypot(b.x - a.x, b.y - a.y);
  let far = 0,
    most = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const p = line[i],
      d = long
        ? Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / long
        : Math.hypot(p.x - a.x, p.y - a.y);
    if (d > most) [most, far] = [d, i];
  }
  if (most <= off) return [a, b];
  return [
    ...sparser(line.slice(0, far + 1), off).slice(0, -1),
    ...sparser(line.slice(far), off),
  ];
}
/** The widest of the small moths (`span`): their rims take fewer points. */
const SMALL = 12;
/** A small moth's rim, a quarter of a pixel off at most at the 2 to 3 screen
 * pixels a unit that phones draw. */
const smallRim = (shape: Pt[]) =>
  sparser([...shape, shape[0]], 0.25 / (3 * SMALL)).slice(0, -1);
const RIMS = new Map([
  [UPPER, smallRim(UPPER)],
  [LOWER, smallRim(LOWER)],
]);
const EYES = { upper: { x: 0.66, y: -0.38 }, lower: { x: 0.48, y: 0.42 } };

export interface WingLook {
  ink: number;
  /** The wing's own colour; its rim and root are mixed from it. */
  wing: number;
  light: number;
  gold: number;
}

/** The wings' colours, each wing 1 long: a few champions' and the lantern's. */
const wings = new StillDrawings<string>(24);
/** One wing inside its rim: dark at the edge, pale at the root. */
function wingFill(
  g: G,
  shape: Pt[],
  { ink, wing, light }: WingLook,
  alpha: number,
) {
  for (const [color, k] of [
    [mixColour(wing, ink, 0.35), 1],
    [wing, 0.86],
    [mixColour(wing, light, 0.6), 0.5],
  ])
    g.fillStyle(color, alpha).fillPoints(
      shape.map((p) => ({ x: p.x * k, y: p.y * k })),
      true,
    );
}

/**
 * The pair round (x, y), `span` from body to tip. `open`: 0 shut to 1 flat;
 * `flat`: how much the ground's view squashes them (1 in the air).
 */
export function mothWings(
  g: G,
  x: number,
  y: number,
  span: number,
  open: number,
  look: WingLook,
  alpha: number,
  flat = 1,
) {
  if (alpha <= 0 || open <= 0) return;
  const deep = mixColour(look.wing, look.ink, 0.35),
    own = `${look.wing} ${look.ink} ${look.light}`;
  for (const side of [-1, 1]) {
    const put = (p: Pt, k = 1, from: Pt = { x: 0, y: 0 }): Pt => ({
      x: x + side * open * span * (from.x + (p.x - from.x) * k),
      y: y + span * flat * (from.y + (p.y - from.y) * k),
    });
    for (const [shape, eye] of [
      [LOWER, EYES.lower],
      [UPPER, EYES.upper],
    ] as const) {
      const rim = span <= SMALL ? RIMS.get(shape)! : shape,
        edge = rim.map((p) => put(p));
      g.lineStyle(Math.max(2.4, span * 0.045), look.ink, alpha).strokePoints(
        edge,
        true,
      );
      wings.put(
        g,
        shape === UPPER ? `upper ${own}` : `lower ${own}`,
        x,
        y,
        alpha,
        (g, alpha) => wingFill(g, shape, look, alpha),
        side * open * span,
        span * flat,
      );
      // Light spots along the dark rim, when it is big enough to see them.
      if (span > 80)
        for (let i = 8; i < shape.length * 0.72; i += 4) {
          const spot = put(shape[i], 0.93);
          g.fillStyle(look.gold, 0.9 * alpha).fillCircle(
            spot.x,
            spot.y,
            span * 0.017,
          );
        }
      const root = put({ x: 0.04, y: 0 });
      g.lineStyle(Math.max(1, span * 0.016), deep, 0.8 * alpha);
      for (const k of [2, Math.floor(shape.length * 0.42)]) {
        const tip = put(shape[Math.floor(shape.length * 0.3) + k], 0.84);
        g.lineBetween(root.x, root.y, tip.x, tip.y);
      }
      const e = put(eye),
        r = span * 0.13;
      for (const [k, color] of [
        [1, look.ink],
        [0.78, look.gold],
        [0.5, look.ink],
      ] as const)
        g.fillStyle(color, alpha).fillEllipse(
          e.x,
          e.y,
          2 * r * k * Math.max(0.3, open),
          2 * r * k * flat,
        );
      g.fillStyle(0xffffff, alpha).fillCircle(
        e.x - r * 0.18 * open,
        e.y - r * 0.22 * flat,
        r * 0.2,
      );
    }
  }
}
