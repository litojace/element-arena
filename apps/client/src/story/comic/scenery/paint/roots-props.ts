/**
 * What stands in the Roots' hall: the Old Garden, a rusted watering can by
 * a stone someone sat on; ferns where it is damp. (The Nest: roots-nest.ts;
 * the shade each lies in: roots-shadows.ts.)
 */
import { HALL } from "../roots-frame";
import { ROOTS } from "./roots-palette";
import { lit } from "./roots-light";
import { block } from "./roots-stone";
import { band, type Point } from "./roots-wood";
import {
  bloom,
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

/**
 * A dressed stone fallen flat, `w` wide, its foot at y: worn a little on
 * top where someone sat, a corner knocked off, a crack with moss in it.
 */
export function sittingStone(c: Ctx, x: number, y: number, w: number) {
  const h = w * 0.34;
  const at = (u: number, v: number): Point => [x + u * w, y - v * h];
  const top = 0.68;
  // Its near face, one corner knocked off, and its top going back.
  const chip: Point[] = [at(0.38, top), at(0.42, 0.5), at(0.495, 0.43)];
  const crack: Point[] = [
    at(-0.2, 1.02),
    at(-0.165, 0.86),
    at(-0.19, top),
    at(-0.15, 0.46),
    at(-0.175, 0.24),
  ];
  block(
    c,
    [
      at(-0.5, top - 0.015),
      at(-0.32, top + 0.005),
      ...chip,
      at(0.5, 0.05),
      at(0.44, 0),
      at(0.1, -0.02),
      at(-0.45, 0.01),
      at(-0.49, 0.06),
    ],
    189,
    -0.3,
    0,
  );
  block(
    c,
    [
      at(-0.42, 1.03),
      at(-0.02, 1),
      at(0.37, 1.04),
      at(0.485, 0.76),
      at(0.38, top),
      at(-0.32, top + 0.005),
      at(-0.5, top - 0.015),
    ],
    191,
    0.5,
    0,
  );
  // Where the corner broke off, the stone is paler inside.
  block(
    c,
    [at(0.38, top), at(0.485, 0.76), at(0.495, 0.43), at(0.42, 0.5)],
    193,
    0.15,
    0,
  );
  bloom(c, ...at(0.1, 0.86), w * 0.2, h * 0.1, ROOTS.sandDeep, 0.4);
  // The crack: a dark cut, moss grown out of it.
  band(c, crack, w * 0.012);
  c.fillStyle = css(ROOTS.earthDeep);
  c.fill();
  ink(c, 1.4, 0.8);
  const r = rng(197);
  for (let i = 0; i < 46; i++) {
    const t = r() * (crack.length - 1.001),
      n = Math.floor(t);
    const [ax, ay] = crack[n],
      [bx, by] = crack[n + 1];
    const s = w * (0.006 + r() * 0.012);
    const mx = ax + (bx - ax) * (t - n) + (r() - 0.5) * w * 0.035,
      my = ay + (by - ay) * (t - n) + (r() - 0.4) * h * 0.05;
    c.beginPath();
    c.ellipse(mx, my, s, s * 0.75, 0, 0, Math.PI * 2);
    c.fillStyle = css(
      lit(ROOTS.moss, ROOTS.mossLit, ROOTS.leafDeep, r() * 1.2 - 0.4, mx, my),
    );
    c.fill();
    ink(c, 0.7, 0.3);
  }
}

/** The watering can, `s` tall, standing at (x, y): rusted through, or new. */
export function wateringCan(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  rusted = true,
) {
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
      if (!rusted) return solid(tin);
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
  c.fillStyle = css(
    rusted
      ? lit(ROOTS.rust, ROOTS.amber, ROOTS.rustDeep, -0.1, x, y)
      : lit(ROOTS.slate, ROOTS.slateLit, ROOTS.slateDeep, -0.1, x, y),
  );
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
  c.fillStyle = css(rusted ? ROOTS.rustDeep : ROOTS.slateDeep);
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
  if (!rusted) return;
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
