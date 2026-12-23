/**
 * The Mirror Garden's pool, cut as a square-shouldered oval: its water and
 * its marble lip, at whatever slant a picture looks down on it
 * (mirror-garden-pond.ts from above, mirror-garden-bank.ts from its bank).
 */
import { clamp01, fbm, hash01, mix, tone, type Ctx, type RGB } from "./brush";
import { marbleAt } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { TAU } from "./promenade-props";
import { inkAt } from "./promenade-view";

export interface Pool {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** How wide its marble lip is, across. */
  rim: number;
  /** How flat its water lies to the eye: 1 as from above, more from the bank. */
  slant: number;
}

/** How far inside the pool a point is: 0 at its middle, 1 at its edge. */
export const inPool = (p: Pool, x: number, y: number, grow = 0) =>
  (Math.abs((x - p.x) / (p.rx + grow)) ** 2.6 +
    Math.abs((y - p.y) / (p.ry + (grow * 0.62) / p.slant)) ** 2.6) **
  (1 / 2.6);

export function poolOutline(c: Ctx, p: Pool, grow: number) {
  c.beginPath();
  const n = 120;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU,
      cs = Math.cos(a),
      sn = Math.sin(a);
    const x = p.x + Math.sign(cs) * Math.abs(cs) ** (2 / 2.6) * (p.rx + grow),
      y =
        p.y +
        Math.sign(sn) *
          Math.abs(sn) ** (2 / 2.6) *
          (p.ry + (grow * 0.62) / p.slant);
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  inkAt(c, 1, 2.6, 0.75);
}

/** Water by depth, the sky's glare on it, thin light nets under it. */
export function waterAt(p: Pool, x: number, y: number, at: number): RGB {
  const lie = y * p.slant;
  let col = mix(PROM.waterDeep, PROM.water, clamp01(0.3 + at * 0.45));
  const net = Math.abs(
    fbm(x / 64 + 0.4 * Math.sin(lie / 40), lie / 30, 91, 3) - 0.5,
  );
  col = mix(col, PROM.waterLit, clamp01(1 - net / 0.035) * 0.4);
  // The Glare comes from the east: long bright lanes across the ripples.
  const lane = fbm(x / 420, lie / 13, 93, 3);
  const east = clamp01((x - 900) / 2400);
  col = mix(col, PROM.white, clamp01((lane - 0.52) * 5) * (0.22 + east * 0.5));
  // The coping's shade on the water at the back, its light at the front.
  if (y < p.y)
    col = tone(
      col,
      -0.42 * clamp01((at - 0.86) / 0.14) * clamp01((p.y - y) / (0.64 * p.ry)),
    );
  return col;
}

/** The marble lip, in long blocks cut to the curve. */
export function copingAt(p: Pool, x: number, y: number): RGB {
  const a = Math.atan2((y - p.y) / p.ry, (x - p.x) / p.rx);
  const block = (a / TAU) * 44,
    n = Math.floor(block),
    f = block - n;
  let col = tone(marbleAt(x, y * p.slant, 95, hash01(n, 2)), 0.14);
  if (f < 0.03) col = mix(col, PROM.marbleDeep, 0.6);
  return y > p.y ? tone(col, -0.05) : col;
}
