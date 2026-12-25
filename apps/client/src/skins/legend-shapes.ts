import type Phaser from "phaser";
import type { FxContext } from "./skin-fx";
import { groundHalfRing } from "./ground-arc";

/**
 * What a Legendary skin's effects are drawn with: where the fighter's parts
 * are this frame, its collections' colours and the small shapes its motifs
 * (epic-signature-fx.ts) and its landing and victory (legend-moments/) share.
 */
type G = Phaser.GameObjects.Graphics;
export interface Frame {
  ctx: FxContext;
  g: G;
  under: G;
  /** Feet line of the rig, chest and ground (the shadow's line). */
  x: number;
  y: number;
  body: number;
  chest: number;
  ground: number;
  /** Head top, and the head's centre and radius as drawn. */
  headX: number;
  headY: number;
  headCY: number;
  headR: number;
  /** Motif unit in pixels. */
  s: number;
  t: number;
  /** Facing: across the screen and toward the camera. */
  fx: number;
  fy: number;
  full: boolean;
  /** 1 normally; up to 1.7 while an ultimate swells the motif. */
  boost: number;
  c: number;
  h: number;
}
export const TAU = Math.PI * 2;
export const wave = (k: number) => 0.5 + 0.5 * Math.sin(k * TAU);
export const on = (f: Frame, front: boolean) => (front ? f.g : f.under);
export const dot = (g: G, x: number, y: number, r: number, c: number, a = 1) =>
  g.fillStyle(c, a).fillCircle(x, y, r);
export const poly = (
  cx: number,
  cy: number,
  r: number,
  n: number,
  rot: number,
  squash = 1,
) =>
  Array.from({ length: n }, (_, i) => {
    const a = rot + (i / n) * TAU;
    return { x: cx + Math.cos(a) * r * squash, y: cy + Math.sin(a) * r };
  });
/** A curve sampled from a function of u in [0, 1]. */
export const curve = (n: number, fn: (u: number) => { x: number; y: number }) =>
  Array.from({ length: n + 1 }, (_, i) => fn(i / n));
/** A flat ring on the ground plane round (x, y): its far half behind the
 * fighter, its near half in front, closed up at the sides (ground-arc.ts). */
export const flatRing = (
  f: Frame,
  x: number,
  y: number,
  rx: number,
  ry: number,
  c: number,
  a: number,
  lw: number,
  segs = 10,
) => {
  for (const front of [false, true])
    on(f, front)
      .lineStyle(lw, c, a)
      .strokePoints(groundHalfRing(x, y, rx, ry, front, segs));
};
/**
 * The same Graphics with every fill and line drawn at a fraction of its
 * alpha, so a motif can fade in and out without each one knowing about it.
 */
export function faded(g: G, a: number): G {
  if (a >= 1) return g;
  const p: G = new Proxy(g, {
    get(t, k) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- a Proxy over the canvas context reads any of its members
      const v = (t as any)[k];
      if (typeof v !== "function") return v;
      if (k === "fillStyle")
        return (c: number, al = 1) => (t.fillStyle(c, al * a), p);
      if (k === "lineStyle")
        return (w: number, c: number, al = 1) => (t.lineStyle(w, c, al * a), p);
      return (...args: unknown[]) => {
        const r = v.apply(t, args);
        return r === t ? p : r;
      };
    },
  });
  return p;
}
/** Ease out with a little overshoot: a pop that settles (0 → ~1.1 → 1). */
export const easeOutBack = (x: number) => {
  const c1 = 1.70158,
    c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

// ---- What a collection's motifs and moments share. ----
/** A paper lantern: body, gold caps and a warm glow. */
export const lanternAt = (
  g: G,
  x: number,
  y: number,
  s: number,
  body: number,
  glow = 0xffb347,
) => {
  g.fillStyle(glow, 0.25).fillCircle(x, y, 9 * s);
  g.fillStyle(body, 1).fillEllipse(x, y, 9 * s, 11 * s);
  g.fillStyle(0xf2c14e, 1)
    .fillRect(x - 3.4 * s, y - 6.6 * s, 6.8 * s, 1.8 * s)
    .fillRect(x - 3.4 * s, y + 4.8 * s, 6.8 * s, 1.8 * s);
};
/** A Đông Sơn sun: a star of n rays. */
export const drumSun = (
  g: G,
  x: number,
  y: number,
  r: number,
  c: number,
  a: number,
  squash = 1,
) =>
  g.fillStyle(c, a).fillPoints(
    Array.from({ length: 28 }, (_, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI) / 14;
      const rr = i % 2 ? r * 0.4 : r;
      return { x: x + Math.cos(ang) * rr, y: y + Math.sin(ang) * rr * squash };
    }),
    true,
  );
export const RED = 0xc8323a,
  NAVY = 0x1f2f5c;
/** A five-point star as points. */
export const starPts = (x: number, y: number, r: number, squash = 1, rot = 0) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + rot + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return { x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr * squash };
  });
export const SAND = 0xe8d4a0,
  SUN_GOLD = 0xf2c14e,
  SUN_LAPIS = 0x2f5fb8;
export const WA_GOLD = 0xf2c14e,
  WA_RED = 0xe0402e,
  WA_SAKURA = 0xffb7c8;
/** A paper chochin at (x, y): ribbed red body, black caps, a lit heart. */
export const chochinAt = (g: G, x: number, y: number, s: number, c = WA_RED) =>
  g
    .fillStyle(0x2a2230, 1)
    .fillRect(x - 3 * s, y - 6.5 * s, 6 * s, 1.6 * s)
    .fillRect(x - 3 * s, y + 4.9 * s, 6 * s, 1.6 * s)
    .fillStyle(c, 1)
    .fillEllipse(x, y, 9 * s, 11 * s)
    .fillStyle(0xffd27a, 0.85)
    .fillEllipse(x, y, 4 * s, 6 * s);
export const OBANG = [0x2f5fb8, 0xd8323a, 0xffd23a, 0xf7f4ee, 0x2a2a34];
export const HUA_RED = 0xd8323a,
  HUA_GOLD = 0xf2c14e;
export const MEX_MARIGOLD = 0xff9a1a,
  MEX_PINK = 0xff3a8a,
  MEX_FIESTA = [0xff3a8a, 0xff9a1a, 0x1ab0a8, 0x8a3ad8, 0x2a9a4a, 0xd8323a];
/** A marigold: a ruffled orange ball at (x, y). */
export const marigoldAt = (g: G, x: number, y: number, r: number, a = 1) =>
  g
    .fillStyle(MEX_MARIGOLD, a)
    .fillCircle(x, y, r)
    .fillStyle(0xffc04a, a)
    .fillCircle(x, y, r * 0.55);
