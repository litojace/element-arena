/**
 * What stands in the Roots' hall: the Nest, a hollow of leaves the size of
 * a champion; the Old Garden, a rusted watering can by a flat stone; ferns
 * and mushrooms where it is damp.
 */
import { HALL } from "../roots-frame";
import { ROOTS } from "./roots-palette";
import { lit } from "./roots-light";
import { band } from "./roots-wood";
import { footShade } from "./roots-hall";
import {
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  rng,
  trace,
  type Ctx,
  type RGB,
} from "./brush";

const solid = (col: RGB): [number, number, number, number] => [...col, 255];
/** Which side the light is on: 1 to the right of `x`, -1 to the left. */
const side = (x: number) => Math.sign(HALL.light.x - x) || 1;

/** One dry leaf, `s` long, turned `a`: two halves off a rib. */
function leaf(c: Ctx, x: number, y: number, s: number, a: number, k: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const half = (way: number, light: number) => {
    c.beginPath();
    c.moveTo(-s / 2, 0);
    c.quadraticCurveTo(0, way * s * 0.42, s / 2, 0);
    c.closePath();
    c.fillStyle = css(
      lit(ROOTS.leaf, ROOTS.leafLit, ROOTS.leafDeep, light, x, y),
    );
    c.fill();
  };
  half(-1, k + 0.25);
  half(1, k - 0.2);
  c.beginPath();
  c.moveTo(-s / 2, 0);
  c.quadraticCurveTo(0, -s * 0.42, s / 2, 0);
  c.quadraticCurveTo(0, s * 0.42, -s / 2, 0);
  ink(c, 1.3, 0.6);
  c.beginPath();
  c.moveTo(-s / 2, 0);
  c.lineTo(s * 0.42, 0);
  ink(c, 0.9, 0.4);
  c.restore();
}

/** The Nest: `w` across, its middle hollow and worn, its rim of leaves. */
export function nest(c: Ctx, x: number, y: number, w: number) {
  footShade(c, x, y + w * 0.05, w * 0.72, 0.6);
  const r = rng(909);
  const ring = (a: number, out: number) =>
    [
      x + Math.cos(a) * w * 0.5 * out,
      y + Math.sin(a) * w * 0.15 * out,
    ] as const;
  const layer = (from: number, to: number, many: number, back: boolean) => {
    for (let i = 0; i < many; i++) {
      const a = (back ? Math.PI : 0) + ((i + r()) / many) * Math.PI;
      const out = from + r() * (to - from);
      const [lx, ly] = ring(a, out);
      const rise = Math.sin(clamp01((out - 0.6) / 0.4) * Math.PI) * w * 0.07;
      leaf(
        c,
        lx,
        ly - rise,
        w * (0.1 + r() * 0.06),
        a + Math.PI / 2 + (r() - 0.5) * 1.3,
        (r() - 0.5) * 0.9 + (back ? 0.25 : -0.05),
      );
    }
  };
  // The far rim, the hollow, then the near rim over it.
  layer(0.7, 1.05, 46, true);
  c.beginPath();
  c.ellipse(x, y + w * 0.005, w * 0.36, w * 0.09, 0, 0, Math.PI * 2);
  c.fillStyle = css(
    lit(ROOTS.leafDeep, ROOTS.leaf, ROOTS.earthDeep, -0.5, x, y),
  );
  c.fill();
  layer(0.15, 0.7, 26, true);
  layer(0.15, 0.7, 26, false);
  layer(0.72, 1.08, 56, false);
}

/** Small hoofprints going round it, one after another. */
export function hoofprints(c: Ctx, x: number, y: number, w: number) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const out = 0.82 + (i % 2) * 0.09;
    const px = x + Math.cos(a) * w * out,
      py = y + Math.sin(a) * w * 0.27 * out;
    const s = 5.2 * (1 + Math.sin(a) * 0.22);
    c.save();
    c.translate(px, py);
    c.rotate(Math.atan2(Math.cos(a) * 0.27, -Math.sin(a)));
    // Two toes, side by side.
    for (const toe of [-1, 1]) {
      c.beginPath();
      c.ellipse(0, toe * s * 0.42, s, s * 0.32, toe * 0.12, 0, Math.PI * 2);
      c.fillStyle = css(ROOTS.earthDeep, 0.62);
      c.fill();
    }
    c.restore();
  }
}

/** A flat stone, worn hollow where someone sat, `w` wide, its foot at y. */
export function sittingStone(c: Ctx, x: number, y: number, w: number) {
  const h = w * 0.24;
  footShade(c, x, y, w * 0.62, 0.7);
  const way = side(x);
  // Its back edge, its near edge and its foot, a point every step across:
  // both edges dip where the seat is worn, and nothing about it is straight.
  const steps = 26;
  const edge = (high: number, dips: number, wide: number, seed: number) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const u = (i / steps) * 2 - 1;
      const seat = Math.exp(-((u / 0.42) ** 2)) * dips;
      const rough = (fbm(i / 3.1, seed, seed, 3) - 0.5) * h * 0.13;
      const ends = Math.max(0, Math.abs(u) - 0.8) * 5;
      return [
        x + u * w * wide,
        y - h * (high - seat - ends ** 2 * 0.1) + rough,
      ] as const;
    });
  const back = edge(1.12, 0.1, 0.45, 173),
    front = edge(0.74, 0.17, 0.5, 179),
    foot = edge(0.02, 0, 0.48, 181);
  const face = (
    from: readonly (readonly [number, number])[],
    to: readonly (readonly [number, number])[],
    k: number,
  ) => {
    const shape = [...from, ...[...to].reverse()];
    trace(c, shape);
    grain(
      c,
      { x: x - w * 0.55, y: y - h * 1.4, w: w * 1.1, h: h * 1.6 },
      1.6,
      (px, py) => {
        const pits = fbm(px / 11, py / 8, 71, 4) - 0.5;
        const stain = fbm(px / 46, py / 26, 73, 3) - 0.5;
        const worn = Math.exp(-(((px - x) / (w * 0.21)) ** 2)) * 0.25;
        const at =
          k +
          ((px - x) / w) * way * 0.5 +
          pits * 0.8 +
          stain +
          (k > 0 ? worn : 0);
        const col = lit(
          ROOTS.sand,
          ROOTS.barkLit,
          ROOTS.sandDeep,
          Math.max(-1, Math.min(1, at)),
          px,
          py,
        );
        const damp = clamp01((fbm(px / 34, py / 16, 77, 4) - 0.55) * 5);
        return solid(mix(col, ROOTS.moss, damp * (k > 0 ? 0.15 : 0.45)));
      },
    );
    trace(c, shape);
    ink(c, 2.3, 0.8);
  };
  face(front, foot, -0.35);
  face(back, front, 0.4);
}

/** The watering can, rusted through, `s` tall, standing at (x, y). */
export function wateringCan(c: Ctx, x: number, y: number, s: number) {
  footShade(c, x, y, s * 0.85, 0.65);
  const way = side(x);
  const w = s * 0.74;
  const metal = (
    draw: () => void,
    box: { x: number; y: number; w: number; h: number },
    middle: number,
    half: number,
  ) => {
    draw();
    grain(c, box, 1.2, (px, py) => {
      const v = Math.max(-1, Math.min(1, (px - middle) / half));
      const flakes = fbm(px / 9, py / 12, 83, 4);
      const k =
        Math.sqrt(1 - v * v) * 0.9 -
        0.55 +
        v * way * 0.55 +
        (flakes - 0.5) * 0.9;
      const at = Math.max(-1, Math.min(1, k));
      const rusty = clamp01((flakes - 0.42) * 5);
      const tin = lit(ROOTS.slate, ROOTS.slateLit, ROOTS.slateDeep, at, px, py);
      const rust = lit(ROOTS.rust, ROOTS.amber, ROOTS.rustDeep, at, px, py);
      return solid(mix(tin, rust, 0.35 + rusty * 0.65));
    });
    draw();
    ink(c, 2.4, 0.9);
  };
  // The handle over its back, a hoop from rim to body.
  const hoop = Array.from({ length: 21 }, (_, i) => {
    const t = i / 20,
      u = 1 - t;
    const on = (a: number, b: number, d: number, e: number) =>
      u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * e;
    return [
      x + w * on(0.4, 1.02, 1.05, 0.44),
      y - s * on(0.84, 1.12, 0.4, 0.28),
    ] as const;
  });
  band(c, hoop, s * 0.085);
  c.fillStyle = css(lit(ROOTS.rust, ROOTS.amber, ROOTS.rustDeep, -0.1, x, y));
  c.fill();
  ink(c, 2.4, 0.9);
  // The spout, up and away, and its rose.
  const spout: [number, number][] = [
    [x - w * 0.4, y - s * 0.36],
    [x - w * 1.02, y - s * 0.94],
    [x - w * 1.14, y - s * 0.84],
    [x - w * 0.44, y - s * 0.12],
  ];
  metal(
    () => trace(c, spout),
    { x: x - w * 1.2, y: y - s, w: w, h: s },
    x - w * 0.75,
    w * 0.5,
  );
  const rose = () => {
    c.beginPath();
    c.ellipse(
      x - w * 1.1,
      y - s * 0.91,
      s * 0.15,
      s * 0.07,
      0.82,
      0,
      Math.PI * 2,
    );
  };
  metal(
    rose,
    { x: x - w * 1.4, y: y - s * 1.15, w: s * 0.5, h: s * 0.5 },
    x - w * 1.1,
    s * 0.15,
  );
  // The body, its open top, and the hole the rust made.
  const body = () => {
    c.beginPath();
    c.moveTo(x - w * 0.44, y - s * 0.86);
    c.lineTo(x - w * 0.5, y - s * 0.05);
    c.quadraticCurveTo(x, y + s * 0.09, x + w * 0.5, y - s * 0.05);
    c.lineTo(x + w * 0.44, y - s * 0.86);
    c.quadraticCurveTo(x, y - s * 0.75, x - w * 0.44, y - s * 0.86);
    c.closePath();
  };
  metal(
    body,
    { x: x - w * 0.55, y: y - s, w: w * 1.1, h: s * 1.15 },
    x,
    w * 0.5,
  );
  c.beginPath();
  c.ellipse(x, y - s * 0.86, w * 0.44, s * 0.075, 0, 0, Math.PI * 2);
  c.fillStyle = css(ROOTS.rustDeep);
  c.fill();
  ink(c, 2.2, 0.9);
  for (const band of [0.62, 0.2]) {
    c.beginPath();
    c.moveTo(x - w * (0.5 - band * 0.07), y - s * band);
    c.quadraticCurveTo(
      x,
      y - s * (band - 0.12),
      x + w * (0.5 - band * 0.07),
      y - s * band,
    );
    ink(c, 1.5, 0.6);
  }
  const hole: [number, number][] = [
    [x + w * 0.02, y - s * 0.5],
    [x + w * 0.16, y - s * 0.46],
    [x + w * 0.22, y - s * 0.33],
    [x + w * 0.1, y - s * 0.24],
    [x - w * 0.03, y - s * 0.32],
  ];
  trace(c, hole);
  c.fillStyle = css(ROOTS.earthDeep);
  c.fill();
  ink(c, 1.7, 0.85);
}

/** A tuft of pale fern growing out of (x, y), `s` tall. */
export function fern(c: Ctx, x: number, y: number, s: number, seed: number) {
  const r = rng(seed);
  footShade(c, x, y, s * 0.5, 0.5);
  const fronds = 7;
  for (let i = 0; i < fronds; i++) {
    const lean = ((i + 0.5) / fronds - 0.5) * 2 + (r() - 0.5) * 0.2;
    const len = s * (0.75 + r() * 0.35) * (1 - Math.abs(lean) * 0.25);
    const tip = [
      x + lean * len * 0.9,
      y - len * (1 - Math.abs(lean) * 0.55),
    ] as const;
    const bend = [x + lean * len * 0.25, y - len * 0.75] as const;
    const at = (t: number) =>
      [
        (1 - t) ** 2 * x + 2 * (1 - t) * t * bend[0] + t * t * tip[0],
        (1 - t) ** 2 * y + 2 * (1 - t) * t * bend[1] + t * t * tip[1],
      ] as const;
    const col = lit(
      ROOTS.moss,
      ROOTS.mossLit,
      ROOTS.leafDeep,
      (r() - 0.4) * 0.9 + lean * side(x) * 0.4,
      x,
      y,
    );
    for (let k = 1; k <= 11; k++) {
      const t = 0.12 + (k / 11) * 0.86;
      const [px, py] = at(t),
        [qx, qy] = at(Math.min(1, t + 0.04));
      const a = Math.atan2(qy - py, qx - px);
      const size = s * 0.13 * (1 - t * 0.72);
      for (const way of [-1, 1]) {
        c.beginPath();
        c.ellipse(
          px + Math.cos(a + way * 1.1) * size * 0.8,
          py + Math.sin(a + way * 1.1) * size * 0.8,
          size,
          size * 0.34,
          a + way * 1.1,
          0,
          Math.PI * 2,
        );
        c.fillStyle = css(col);
        c.fill();
        ink(c, 0.8, 0.35);
      }
    }
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(...bend, ...tip);
    ink(c, 1.2, 0.6);
  }
}
