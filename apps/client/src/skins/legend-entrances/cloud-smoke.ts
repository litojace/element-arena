import { easeOut, mix, span } from "../fx-timing";
import { billow, type G, type Stage } from "../signature/shapes";

/**
 * What the sky cannon fires (sky-cannon.ts): not smoke but a bank of cloud,
 * rolling out of the muzzle to the right and thinning there.
 */
const CLOUD = {
  ink: 0x7f93bd,
  base: 0xf4f8ff,
  shade: 0xc3d2ef,
  hot: 0xffd9a0,
};
/** Each puff: where it rolls to, how large it gets, and how late it is. */
const PUFFS = [
  { x: -30, y: -94, r: 12, late: 0 },
  { x: -8, y: -92, r: 17, late: 0 },
  { x: 20, y: -78, r: 21, late: 0 },
  { x: 48, y: -84, r: 24, late: 0.03 },
  { x: 78, y: -86, r: 24, late: 0.07 },
  { x: 104, y: -78, r: 23, late: 0.11 },
  { x: 118, y: -56, r: 20, late: 0.15 },
  { x: 96, y: -52, r: 24, late: 0.12 },
  { x: 66, y: -56, r: 25, late: 0.08 },
  { x: 40, y: -56, r: 21, late: 0.04 },
  { x: 116, y: -34, r: 17, late: 0.2 },
  { x: 84, y: -30, r: 18, late: 0.17 },
  { x: 54, y: -32, r: 17, late: 0.13 },
];

/** `t` seconds after the shot, from `muzzle`; gone by `ends`. */
export function drawCloudShot(
  g: G,
  s: Stage,
  muzzle: { x: number; y: number },
  t: number,
  ends: number,
  plain: boolean,
) {
  if (t <= 0 || t >= ends) return;
  const puffs = PUFFS.map((p, i) => {
    const k = easeOut(span(t, p.late, p.late + 0.42)),
      // It goes as it came: the first puffs out thin first, shrinking whole.
      away = span(t, ends - 0.62 + p.late, ends - 0.12 + p.late);
    return {
      x: mix(muzzle.x, p.x, k) + 5 * t + 9 * away,
      y: mix(muzzle.y, p.y, k) - 3 * t - 7 * away,
      r: p.r * mix(0.3, 1, k) * (1 - away ** 1.6) * (k > 0 ? 1 : 0),
      i,
    };
  }).filter((p) => p.r > 0.6);
  const shape = (p: (typeof puffs)[number], grow: number, dy: number) =>
      billow(p.r * grow, p.r * 0.92 * grow, p.i * 3 + 1, {
        n: plain ? 14 : 24,
        puffs: 4,
        rough: 0.07,
        roll: t * 1.4,
      }).map((q) =>
        s.at({ x: Math.min(143, p.x + q.x), y: p.y + dy * p.r + q.y }),
      ),
    // The shot still glows in it at first.
    hot = 1 - span(t, 0.04, 0.4);
  g.fillStyle(CLOUD.ink);
  for (const p of puffs) g.fillPoints(shape(p, 1.1, 0), true);
  // Each puff over the last, in its own shade, so the bank has a body.
  for (const p of puffs) {
    g.fillStyle(CLOUD.shade).fillPoints(shape(p, 1, 0), true);
    g.fillStyle(CLOUD.base).fillPoints(shape(p, 0.86, -0.12), true);
    if (hot > 0)
      g.fillStyle(CLOUD.hot, 0.85 * hot).fillPoints(shape(p, 0.6, -0.05), true);
  }
}
