/** A birch: a pale trunk with its dark scars, thin limbs that reach up, and a
 *  light, airy crown that hangs at its ends. Lit from the west, like all of the
 *  Vale; painted in the comic's own colors. */
import {
  clamp01,
  css,
  hash01,
  hex,
  ink,
  inkCss,
  mix,
  pen,
  rng,
  trace,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";

type C = CanvasRenderingContext2D;
type P = readonly [x: number, y: number];
const BARK = { lit: hex("#fbf3e2"), shade: hex("#b3a79f"), scar: "#40332f" };
const LEAF = {
  deep: hex("#5f7f3a"),
  mid: hex("#8fae4c"),
  lit: hex("#cddb78"),
};
/** Where the crown's clumps are: across and up as shares of its height, and
 *  how large. */
const CLUMPS = [
  [0.02, 0.95, 0.09],
  [-0.09, 0.86, 0.11],
  [0.1, 0.84, 0.1],
  [-0.01, 0.8, 0.12],
  [-0.17, 0.73, 0.1],
  [0.17, 0.72, 0.11],
  [0.03, 0.68, 0.13],
  [-0.1, 0.62, 0.11],
  [-0.17, 0.58, 0.1],
  [0.17, 0.57, 0.11],
  [0.08, 0.53, 0.1],
  [-0.09, 0.51, 0.08],
  [0.1, 0.48, 0.07],
] as const;

/** A piece of trunk or limb, from one width to another. */
function limb(c: C, from: P, to: P, bend: number, wide: P) {
  const [x0, y0] = from,
    [x1, y1] = to,
    mid = (x0 + x1) / 2 + bend,
    half = (y0 + y1) / 2;
  c.beginPath();
  c.moveTo(x0 - wide[0], y0);
  c.quadraticCurveTo(mid - (wide[0] + wide[1]) / 2, half, x1 - wide[1], y1);
  c.lineTo(x1 + wide[1], y1);
  c.quadraticCurveTo(mid + (wide[0] + wide[1]) / 2, half, x0 + wide[0], y0);
  c.closePath();
}
function paintTrunk(c: C, x: number, y: number, tall: number, seed: number) {
  const wide = tall * 0.021,
    bend = (hash01(seed, 1) - 0.5) * tall * 0.05,
    top: P = [x + bend * 0.4, y - tall * 0.93];
  const fill = c.createLinearGradient(x - wide, 0, x + wide * 1.1, 0);
  fill.addColorStop(0, css(BARK.lit));
  fill.addColorStop(0.45, css(mix(BARK.lit, BARK.shade, 0.2)));
  fill.addColorStop(1, css(BARK.shade));
  c.fillStyle = fill;
  /** The trunk's middle, so far up it. */
  const middleAt = (up: number) => {
    const k = up / 0.93;
    return (
      x + 2 * k * (1 - k) * (bend + (top[0] - x) / 2) + k * k * (top[0] - x)
    );
  };
  // Limbs first: each comes from behind the trunk, close under its leaves, goes
  // out and bends up into the middle of them. The rest are all in the leaves.
  for (const [i, [across, up]] of CLUMPS.entries()) {
    if (Math.abs(across) < 0.09 || up > 0.75) continue;
    const root = up - 0.05 - 0.02 * hash01(seed, i),
      from = middleAt(root),
      out = x + across * tall - from;
    limb(
      c,
      [from, y - tall * root],
      [from + out * 0.8, y - tall * (up - 0.005)],
      out * 0.26,
      [wide * 0.5, wide * 0.1],
    );
    c.fill();
    ink(c, 1.1, 0.45);
  }
  limb(c, [x, y], top, bend, [wide, wide * 0.22]);
  c.fill();
  ink(c, 1.8, 0.7);
  c.save();
  limb(c, [x, y], top, bend, [wide, wide * 0.22]);
  c.clip();
  c.fillStyle = BARK.scar;
  for (let i = 0; i < 26; i++) {
    const up = 0.015 + (i / 26) * 0.8,
      side = hash01(i, seed) < 0.5 ? -1 : 1,
      long = wide * (0.4 + 0.9 * hash01(i, seed + 3)),
      k = up / 0.93,
      at = middleAt(up);
    c.globalAlpha = 0.45 + 0.4 * hash01(i, seed + 5);
    c.beginPath();
    c.ellipse(
      at + side * wide * (1 - 0.7 * k) * 0.9,
      y - tall * up,
      long,
      tall * (0.0018 + 0.0032 * hash01(i, seed + 7)),
      ...([side * 0.12, 0, 7] as const),
    );
    c.fill();
  }
  // Dark and cracked where it leaves the ground.
  c.globalAlpha = 0.5;
  trace(c, [
    [x - wide, y],
    [x - wide * 0.7, y - tall * 0.05],
    [x - wide * 0.1, y - tall * 0.015],
    [x + wide * 0.4, y - tall * 0.075],
    [x + wide, y],
  ]);
  c.fill();
  c.restore();
}
/** Its leaves: [x, y, size, how much light]. */
function leavesOf(x: number, y: number, tall: number, seed: number) {
  const luck = rng(seed * 13 + 5);
  const leaves: [number, number, number, number][] = [];
  for (const [across, up, size] of CLUMPS) {
    const many = Math.round(size * 1500);
    for (let i = 0; i < many; i++) {
      const a = luck() * Math.PI * 2,
        r = Math.sqrt(luck()) * size,
        // The ends of its twigs hang.
        hangs = Math.max(0, r / size - 0.6) * size * luck() * 0.9;
      const dx = Math.cos(a) * r * 1.05,
        dy = Math.sin(a) * r * 0.8;
      leaves.push([
        x + (across + dx) * tall,
        y - (up - dy - hangs) * tall,
        tall * (0.0085 + 0.007 * luck()),
        clamp01(0.52 - dx * 3.4 - dy * 3.2 - across * 0.7 + luck() * 0.3 - 0.1),
      ]);
    }
  }
  return leaves;
}
/** The grass it stands in, before its foot. */
function growAtFoot(c: C, x: number, y: number, wide: number, seed: number) {
  for (let i = 0; i < 22; i++) {
    const at = x + (i / 21 - 0.5) * wide * 4.6,
      tall = wide * (0.5 + 1.1 * hash01(seed, i)),
      leans = (hash01(i, seed) - 0.5) * tall * 0.9;
    trace(c, [
      [at - wide * 0.14, y + wide * 0.32],
      [at + leans, y + wide * 0.3 - tall],
      [at + wide * 0.14, y + wide * 0.32],
    ]);
    c.fillStyle = css(mix(LEAF.deep, LEAF.lit, hash01(i, seed + 1) * 0.7));
    c.fill();
  }
}
export function paintBirch(
  c: C,
  x: number,
  y: number,
  tall: number,
  seed: number,
) {
  paintTrunk(c, x, y, tall, seed);
  growAtFoot(c, x, y, tall * 0.021, seed);
  const leaves = leavesOf(x, y, tall, seed),
    rim = pen(1.6) * 0.5;
  const spot = (px: number, py: number, r: number, turn: number) => {
    c.beginPath();
    c.ellipse(px, py, r * 1.25, r * 0.85, turn, 0, 7);
    c.fill();
  };
  c.fillStyle = inkCss(0.5);
  for (const [px, py, r, light] of leaves) spot(px, py, r + rim, light * 3 - 1);
  // The shaded ones lie deeper.
  for (const [px, py, r, light] of leaves.sort((a, b) => a[3] - b[3])) {
    c.fillStyle = css(
      light < 0.5
        ? mix(LEAF.deep, LEAF.mid, light * 2)
        : mix(LEAF.mid, LEAF.lit, light * 2 - 1),
    );
    spot(px, py, r, light * 3 - 1);
  }
}
