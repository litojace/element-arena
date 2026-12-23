import type Phaser from "phaser";
import { auraTurn } from "../aura-turn";

/**
 * Tools the Shop's auras are drawn with (docs/shop-auras.md). Tools only: no
 * aura is one of these on its own.
 *
 * Aura units: the fighter's shadow is 48 to each side, the ring that marks
 * its team lies at about 73, and the fighter is about 150 tall.
 */
export type G = Phaser.GameObjects.Graphics;
export type Pt = { x: number; y: number };
export const TAU = Math.PI * 2;

/** What an aura may take up, so faces, names and warnings stay clear. */
export const AURA_ROOM = {
  /** To each side: inside the ring that marks the team. */
  side: 70,
  /** Over the floor in front of the fighter, the body's own layer. */
  front: 21,
  /** Over the floor behind it. */
  back: 96,
} as const;

/** Where, when and how richly an aura is drawn this frame. */
export interface AuraStage {
  /** Under the fighter, and over it. One layer for both where there is one. */
  back: G;
  front: G;
  x: number;
  y: number;
  /** ms; held at 0 under Reduce motion. */
  t: number;
  reduced: boolean;
  /** Height over width of the floor: 0.2 on the menus, more seen from above. */
  flat: number;
  /** Draw the extras (High and Medium). Low keeps the object itself. */
  lavish: boolean;
}
export type DrawAura = (s: AuraStage) => void;

/** Round the fighter at angle `a` (0 right, a quarter turn nearest the
 *  camera), `r` out and `h` over the floor. */
export const spot = (s: AuraStage, a: number, r: number, h = 0): Pt => ({
  x: s.x + Math.cos(a) * r,
  y: s.y + Math.sin(a) * r * s.flat - h,
});
/** The layer for something at angle `a`: over the fighter when nearer. */
export const layerAt = (s: AuraStage, a: number) =>
  Math.sin(a) > 0 ? s.front : s.back;
/** 1 nearest the camera, -1 farthest. */
export const nearness = (a: number) => Math.sin(a);
/** The turn everything that goes round shares (aura-turn.ts). */
export const turnAt = (s: AuraStage) => auraTurn(s.t);
/** A slow swing from -1 to 1 every `ms`, `phase` turns ahead. */
export const swing = (s: AuraStage, ms: number, phase = 0) =>
  Math.sin((s.t / ms + phase) * TAU);

/** A filled shape. */
export function shape(g: G, pts: Pt[], color: number, alpha = 1) {
  if (pts.length < 3 || alpha <= 0) return;
  g.fillStyle(color, alpha).fillPoints(pts, true);
}
/** A closed loop on the floor (or `h` over it), `r` out at each angle. */
export const loop = (
  s: AuraStage,
  r: (a: number) => number,
  n: number,
  h = 0,
): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU;
    return spot(s, a, r(a), h);
  });

/** How far a far half reaches under the near one, so no seam shows. */
const OVERLAP = 0.06;
/** The two halves of the way round. An outline (`ink`) stops short of the
 *  color over it, or its cut end would show as a line across the seam. */
export const HALVES = [
  {
    near: false,
    from: Math.PI - OVERLAP,
    to: TAU + OVERLAP,
    ink: [Math.PI - OVERLAP, TAU + OVERLAP],
  },
  { near: true, from: 0, to: Math.PI, ink: [0.03, Math.PI - 0.03] },
] as const;
/** A band between two edges, from angle `from` to `to`. */
export function band(
  outer: (a: number) => Pt,
  inner: (a: number) => Pt,
  from: number,
  to: number,
  n: number,
): Pt[] {
  const side = (edge: (a: number) => Pt) =>
    Array.from({ length: n + 1 }, (_, i) => edge(from + ((to - from) * i) / n));
  return [...side(outer), ...side(inner).reverse()];
}

/** The shade a thing on the floor throws, light falling from above. */
const SHADE = 0x17132b;
/** A soft shadow on the floor round the fighter, `r` out. */
export function floorShade(s: AuraStage, r: number, alpha = 0.3) {
  for (const [grow, share] of [
    [4, 0.35],
    [0, 0.65],
  ])
    s.back
      .fillStyle(SHADE, alpha * share)
      .fillEllipse(s.x, s.y + 2, (r + grow) * 2, (r + grow) * 2 * s.flat, 28);
}
/** A small thing's own shadow on the floor, `w` wide. */
export function spotShade(g: G, s: AuraStage, p: Pt, w: number, alpha = 0.3) {
  g.fillStyle(SHADE, alpha).fillEllipse(
    p.x,
    p.y,
    w,
    w * Math.max(0.3, s.flat),
    12,
  );
}
/** The fighter's own shadow over what it stands on. */
export function standingShade(s: AuraStage, w = 58, alpha = 0.3) {
  for (const k of [1, 0.72])
    s.back
      .fillStyle(SHADE, alpha / 2)
      .fillEllipse(s.x, s.y, w * k, w * k * s.flat, 20);
}

/** A round spot with only the corners its size needs. */
export const dot = (g: G, p: Pt, r: number, color: number, alpha = 1) =>
  g.fillStyle(color, alpha).fillEllipse(p.x, p.y, r * 2, r * 2, r > 4 ? 14 : 8);

/** A glint, `k` of its full strength: a small four-pointed star. */
export function glint(g: G, p: Pt, r: number, k: number, color = 0xffffff) {
  if (k <= 0.01) return;
  const q = r * (0.55 + 0.45 * k),
    w = q * 0.2;
  g.fillStyle(color, 0.95 * k)
    .fillTriangle(p.x - w, p.y, p.x + w, p.y, p.x, p.y - q)
    .fillTriangle(p.x - w, p.y, p.x + w, p.y, p.x, p.y + q)
    .fillTriangle(p.x, p.y - w, p.x, p.y + w, p.x - q * 0.8, p.y)
    .fillTriangle(p.x, p.y - w, p.x, p.y + w, p.x + q * 0.8, p.y);
}
/** 0 to 1 to 0 while `at` (in turns) passes 0, and 0 the rest of the way:
 *  how strongly something shows that comes round once a turn. */
export function passing(at: number, width: number) {
  const d = Math.abs(at - Math.round(at));
  return d >= width ? 0 : (0.5 + 0.5 * Math.cos((d / width) * Math.PI)) ** 1.5;
}
