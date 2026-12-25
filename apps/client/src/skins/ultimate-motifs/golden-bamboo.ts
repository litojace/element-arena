import type { Frame } from "../epic-signature-fx";

/**
 * Cindrake's ultimate in Hồn Việt: the golden bamboo Thánh Gióng pulled up by
 * the roots stands up behind it, the earth still on it, on the side its own
 * paw doesn't hold one (tailored/props/golden-bamboo.ts, drawn small).
 */
const INK = 0x5a3110,
  GOLD = 0xf0c238,
  LIT = 0xfff0a0,
  LEAF = 0x5fae3c,
  LEAF_LIT = 0xa4d85a,
  EARTH = 0x6e4529;
/** Leaves in one shape: [turn in degrees, length], all from one stem. */
type Leaves = readonly (readonly [number, number])[];
const CROWN: Leaves = [
  [-165, 13],
  [-125, 16],
  [-88, 18],
  [-50, 16],
  [-14, 13],
];
const NEAR: Leaves = [
  [-146, 13],
  [-106, 15],
  [-68, 15],
  [-32, 12],
];

export function goldenBambooMotif(f: Frame) {
  const g = f.under,
    { s } = f;
  const side = f.fy < -0.5 || f.fx > 0.5 ? -1 : 1;
  const sway = Math.sin(f.t / 420) * 1.6 * s;
  const foot = { x: f.x + side * 19 * s, y: f.ground - 3 * s };
  const top = {
    x: f.x + side * 29 * s + sway,
    y: f.headY - 14 * s * f.boost,
  };
  const on = (u: number, out = 0) => ({
    x: foot.x + (top.x - foot.x) * u + out * s,
    y: foot.y + (top.y - foot.y) * u,
  });
  /** A strip of the culm, from `a` to `b` across it. */
  const strip = (a: number, b: number) => [
    on(0, a),
    on(1, a * 0.72),
    on(1, b * 0.72),
    on(0, b),
  ];
  const fan = (leaves: Leaves, u: number, reach = 1) =>
    leaves.flatMap(([degrees, long]) => {
      const turn = (degrees * Math.PI) / 180 + sway / (30 * s),
        stem = on(u),
        at = (along: number, off: number) => ({
          x: stem.x + Math.cos(turn + off) * along * reach * s,
          y: stem.y + Math.sin(turn + off) * along * reach * s,
        });
      return [stem, at(long * 0.45, -0.3), at(long, 0), at(long * 0.45, 0.3)];
    });
  g.fillStyle(LEAF, 1).fillPoints(fan(CROWN, 1), true);
  g.fillStyle(INK, 1).fillPoints(strip(-3.4, 3.4), true);
  g.fillStyle(GOLD, 1).fillPoints(strip(-2.4, 2.4), true);
  if (f.full) g.fillStyle(LIT, 1).fillPoints(strip(-1.5, -0.3), true);
  g.lineStyle(1.3 * s, INK, 1);
  for (const u of [0.24, 0.45, 0.66, 0.86]) {
    const ring = on(u);
    g.lineBetween(ring.x - 3.2 * s, ring.y, ring.x + 3.2 * s, ring.y);
  }
  g.fillStyle(LEAF_LIT, 1)
    .fillPoints(fan(NEAR, 0.97, 0.8), true)
    .fillPoints(
      fan(NEAR.slice(side > 0 ? 2 : 0, side > 0 ? 4 : 2), 0.66, 0.8),
      true,
    );
  // The clod it came up with, lit on top.
  g.fillStyle(EARTH, 1).fillEllipse(foot.x, foot.y, 13 * s, 8 * s);
  if (f.full)
    g.fillStyle(0xa5714a, 1).fillEllipse(
      foot.x - 1.5 * s,
      foot.y - 1.6 * s,
      7 * s,
      3 * s,
    );
}
