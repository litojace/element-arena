import { mix, pop, span } from "../fx-timing";
import {
  curveAt,
  disc,
  limb,
  solidShape,
  type G,
  type Pt,
} from "../signature/shapes";

/** A date palm, as they stand in a palace garden at the foot of Sun Dynasty's
 *  pyramid (sun-pyramid.ts). */
const BARK = { ink: 0x4a2a10, base: 0xb0743a, lit: 0xe0a860 };
const FROND = {
  ink: 0x14412f,
  far: 0x1f7a4d,
  near: 0x35a863,
  lit: 0x7fdc8c,
};
const DATE = { ink: 0x6a2b0a, base: 0xe8842a, lit: 0xffc46a };

/** The trunk, from its foot; it leans the way it faces. */
const TRUNK: Pt[] = [
  { x: 0, y: 0 },
  { x: 1, y: -18 },
  { x: 4, y: -36 },
  { x: 9, y: -52 },
];
const TOP = TRUNK[3];
/** Its fronds, the far ones first: where each points from the crown, how long
 *  it is, how far its tip hangs. */
const FRONDS = [
  { a: -2.5, long: 33, hang: 9, near: false },
  { a: -0.62, long: 33, hang: 9, near: false },
  { a: -1.55, long: 24, hang: 0, near: false },
  { a: -2.95, long: 34, hang: 19, near: true },
  { a: -0.18, long: 33, hang: 19, near: true },
  { a: -2.08, long: 30, hang: 4, near: true },
  { a: -1.04, long: 30, hang: 4, near: true },
];

/**
 * `at`: its own space, x the way it leans, y up from its foot. `open`: how far
 * its fronds are open (0 to 1); `sway` turns them, in radians.
 */
export function drawDatePalm(
  g: G,
  at: (x: number, y: number) => Pt,
  u: number,
  open: number,
  sway: number,
  plain: boolean,
) {
  const trunk = TRUNK.map((p) => at(p.x, p.y));
  solidShape(
    g,
    limb(trunk, (k) => mix(5, 3.4, k) * u, plain ? 6 : 10),
    BARK.base,
    BARK.ink,
    1.5 * u,
  );
  // The stumps of old fronds ring it, lit on their left.
  const rings = plain ? 4 : 7;
  for (let i = 1; i <= rings; i++) {
    const p = curveAt(trunk, i / (rings + 1)),
      w = mix(4.6, 3.2, i / rings) * u;
    g.lineStyle(1.2 * u, BARK.ink, 0.7).strokePoints([
      { x: p.x - w, y: p.y - 1.4 * u },
      { x: p.x, y: p.y + 1.2 * u },
      { x: p.x + w, y: p.y - 1.4 * u },
    ]);
    if (!plain)
      g.lineStyle(1.3 * u, BARK.lit).strokePoints([
        { x: p.x - w * 0.8, y: p.y + 0.8 * u },
        { x: p.x - w * 0.1, y: p.y + 2.8 * u },
      ]);
  }
  for (const [i, f] of FRONDS.entries()) {
    const k = pop(span(open, 0.07 * i, 0.07 * i + 0.58));
    if (k > 0.04) frond(g, at, u, f, k, sway * (1 + 0.2 * i), plain);
  }
  // Dates hang under the crown.
  const ripe = span(open, 0.5, 0.9);
  if (ripe > 0)
    for (const [x, y] of plain
      ? [[-3, 5]]
      : [
          [-5, 4],
          [4, 5],
          [0, 8],
        ]) {
      const p = at(TOP.x + x, TOP.y + y);
      g.fillStyle(DATE.ink);
      disc(g, p.x, p.y, 4 * ripe * u);
      g.fillStyle(DATE.base);
      disc(g, p.x, p.y, 3 * ripe * u);
      g.fillStyle(DATE.lit);
      disc(g, p.x - 0.9 * u, p.y - 0.9 * u, 1.2 * ripe * u);
    }
}

function frond(
  g: G,
  at: (x: number, y: number) => Pt,
  u: number,
  { a, long, hang, near }: (typeof FRONDS)[number],
  k: number,
  sway: number,
  plain: boolean,
) {
  // Shut, they all stand upright together.
  const turn = mix(-Math.PI / 2, a, k) + sway,
    l = long * mix(0.45, 1, k),
    rib = Array.from({ length: 7 }, (_, i) => {
      const q = i / 6;
      return {
        x: TOP.x + Math.cos(turn) * l * q,
        y: TOP.y + Math.sin(turn) * l * q + hang * k * q * q,
      };
    }),
    // Leaflets hang off both sides of the rib and point to its tip.
    n = plain ? 4 : 6,
    side = (way: number) =>
      Array.from({ length: n * 2 }, (_, i) => {
        const tooth = i % 2,
          q = Math.min(1, (i + 1.6) / (n * 2 + 0.6)),
          p = curveAt(rib, q),
          b = curveAt(rib, Math.max(0, q - 0.05)),
          m = Math.hypot(p.x - b.x, p.y - b.y) || 1,
          w = (tooth ? 7 : 3) * Math.sin(Math.PI * mix(0.24, 0.94, q));
        return at(
          p.x - ((p.y - b.y) / m) * w * way,
          p.y + ((p.x - b.x) / m) * w * way,
        );
      }),
    tip = curveAt(rib, 1),
    shape = [at(TOP.x, TOP.y), ...side(1), at(tip.x, tip.y)];
  solidShape(
    g,
    [...shape, ...side(-1).reverse()],
    near ? FROND.near : FROND.far,
    FROND.ink,
    1.3 * u,
  );
  if (!plain || near)
    g.lineStyle(1.3 * u, near ? FROND.lit : FROND.near).strokePoints(
      rib.map((p) => at(p.x, p.y)),
    );
}
