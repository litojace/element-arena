/**
 * The rock by Teahouse Row's path (docs/story/chapter-3.md on
 * claude/story-design, panel 4), twice: in stone, and in Shadopus's ink,
 * about to stop being one. Both are cut from the same planes, so nothing
 * but its colour changes: each plane rises from one side of its outline,
 * the lowest over a spot is the one seen there, and takes the light by the
 * way it leans.
 */
import { creaturePalette } from "../../../../creature-palette";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hex,
  ink,
  mix,
  tone,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { GARDEN } from "./gardens-palette";
import { tuft } from "./gardens-plants";

export const ROCK = { w: 360, h: 250 };
type Pt = readonly [number, number];

/** Its outline, round from its left foot. */
const OUTLINE: readonly Pt[] = [
  [34, 214],
  [30, 150],
  [74, 88],
  [128, 42],
  [206, 32],
  [262, 66],
  [318, 122],
  [332, 212],
  [180, 226],
];
/** How steeply each side of it rises (the last, its foot, is nearly a wall). */
const STEEP = [2, 1.3, 1.5, 1.9, 1.6, 1.25, 2.2, 5.5, 5.5];
/** Its broken top: planes that lie across it, [height, by x, by y]. */
const TOP: readonly (readonly [number, number, number])[] = [
  [66, 0.46, 0.4],
  [74, -0.62, 0.16],
  [60, 0.1, -0.52],
  [84, -0.34, -0.5],
];
/** From over your left shoulder. */
const LIGHT = [-0.52, -0.62, 0.59] as const;

interface Plane {
  up: (x: number, y: number) => number;
  /** How much light it takes, 0 to 1. */
  lit: number;
}
const plane = (up: Plane["up"], byX: number, byY: number): Plane => {
  const long = Math.hypot(byX, byY, 1);
  const lit = (-byX * LIGHT[0] - byY * LIGHT[1] + LIGHT[2]) / long;
  return { up, lit: clamp01(lit) };
};
const PLANES: readonly Plane[] = [
  ...OUTLINE.map(([x0, y0], i) => {
    const [x1, y1] = OUTLINE[(i + 1) % OUTLINE.length];
    const long = Math.hypot(x1 - x0, y1 - y0);
    // Into the rock from this side of it.
    const inX = (-(y1 - y0) / long) * STEEP[i],
      inY = ((x1 - x0) / long) * STEEP[i];
    return plane((x, y) => (x - x0) * inX + (y - y0) * inY, inX, inY);
  }),
  ...TOP.map(([h, byX, byY]) =>
    plane((x, y) => h + (x - 180) * byX + (y - 110) * byY, byX, byY),
  ),
];

/** The plane seen at a spot, and how near it is to the next one's edge. */
function seenAt(x: number, y: number) {
  let low = Infinity,
    next = Infinity,
    seen = PLANES[0];
  for (const p of PLANES) {
    const up = p.up(x, y);
    if (up < low) {
      next = low;
      low = up;
      seen = p;
    } else if (up < next) next = up;
  }
  return { lit: seen.lit, edge: next - low };
}

/** Its outline, each corner worn round. */
function outline(c: Ctx) {
  const between = (a: Pt, b: Pt, k: number): Pt => [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
  ];
  c.beginPath();
  OUTLINE.forEach((corner, i) => {
    const before = OUTLINE.at(i - 1)!,
      after = OUTLINE[(i + 1) % OUTLINE.length];
    const from = between(corner, before, 0.3),
      to = between(corner, after, 0.3);
    if (i) c.lineTo(...from);
    else c.moveTo(...from);
    c.quadraticCurveTo(...corner, ...to);
  });
  c.closePath();
}

/** The rock in the colours `skin` gives by light (0 to 1) and place. */
function body(
  c: Ctx,
  skin: (light: number, edge: number, x: number, y: number) => RGB,
) {
  // Where it sits: its shade on the ground, longer away from the moon.
  bloom(c, 204, 220, 168, 20, [34, 22, 30], 0.62);
  outline(c);
  grain(c, { x: 24, y: 24, w: 316, h: 208 }, 1, (x, y) => {
    // Its planes were broken, not sawn: their edges wander.
    const wx = x + (fbm(x / 19, y / 19, 31, 3) - 0.5) * 16,
      wy = y + (fbm(x / 19, y / 19, 47, 3) - 0.5) * 16;
    const { lit, edge } = seenAt(wx, wy);
    // It darkens toward the ground, where little light gets.
    const low = clamp01((y - 168) / 56) * 0.18;
    return skin(clamp01(lit - low), edge, x, y);
  });
  outline(c);
  ink(c, 2.2, 0.8);
}

export function rock(c: Ctx) {
  body(c, (light, edge, x, y) => {
    let col = tone(GARDEN.stone, (light - 0.56) * 1.3);
    col = tone(col, (fbm(x / 13, y / 13, 12, 3) - 0.5) * 0.3);
    col = tone(col, (valueNoise(x / 2, y / 2, 13) - 0.5) * 0.12);
    // Worn pale along each broken edge.
    col = tone(col, clamp01(1 - edge / 3.4) * 0.3);
    // Moss where the damp gathers: over its crown, and down its foot.
    const damp =
      fbm(x / 26, y / 17, 14, 3) +
      Math.max(clamp01((92 - y) / 90) * 0.24, clamp01((y - 172) / 60) * 0.2);
    if (damp > 0.62)
      col = mix(
        col,
        tone(GARDEN.moss, (light - 0.55) * 1.1),
        clamp01((damp - 0.62) * 14) * 0.9,
      );
    return col;
  });
  for (const [x, s, seed] of [
    [30, 28, 4],
    [62, 18, 5],
    [308, 32, 6],
    [334, 20, 7],
  ] as const)
    tuft(c, x, 226, s, seed);
}

/** One arm rolled up against its side, suckers out. */
function rolledArm(c: Ctx, x: number, y: number, r: number, rim: RGB) {
  const at = (t: number): Pt => {
    const a = -2.6 + t * 8.4,
      reach = r * (1 - t * 0.8);
    return [x + Math.cos(a) * reach, y + Math.sin(a) * reach * 0.86];
  };
  c.beginPath();
  for (let i = 0; i <= 60; i++) {
    const [px, py] = at(i / 60);
    if (i) c.lineTo(px, py);
    else c.moveTo(px, py);
  }
  ink(c, 2, 0.55);
  for (let i = 0; i < 11; i++) {
    const t = 0.03 + i * 0.066,
      [px, py] = at(t),
      s = r * 0.125 * (1 - t * 0.75);
    const inX = (x - px) / r,
      inY = (y - py) / r;
    c.beginPath();
    c.arc(px + inX * r * 0.17, py + inY * r * 0.17, s, 0, Math.PI * 2);
    c.fillStyle = css(rim, 0.85);
    c.fill();
    ink(c, 0.9, 0.5);
  }
}

/** A shut eye: it has heard you. */
function shutEye(c: Ctx, x: number, y: number, s: number) {
  c.beginPath();
  c.moveTo(x - s, y);
  c.quadraticCurveTo(x, y + s * 0.9, x + s, y);
  ink(c, 2.8, 0.85);
}

export function rockOfInk(c: Ctx) {
  const { light, mid, dark, glow } = creaturePalette.shadopus;
  const [pale, skin, deep] = [hex(light), hex(mid), hex(dark)];
  body(c, (lit, edge, x, y) => {
    let col =
      lit < 0.5
        ? mix(deep, skin, clamp01(0.18 + lit * 1.6))
        : mix(skin, pale, clamp01((lit - 0.5) * 1.6));
    // Skin that still remembers being stone: softer, mottled.
    col = tone(col, (fbm(x / 15, y / 15, 12, 3) - 0.5) * 0.24);
    return mix(col, pale, clamp01(1 - edge / 4.5) * 0.28);
  });
  c.save();
  outline(c);
  c.clip();
  // Wet, where the moon is on it.
  bloom(c, 122, 78, 46, 17, [255, 255, 255], 0.34);
  bloom(c, 112, 72, 15, 6, [255, 255, 255], 0.6);
  rolledArm(c, 258, 172, 42, mix(hex(glow), pale, 0.45));
  c.restore();
  shutEye(c, 130, 136, 15);
  shutEye(c, 192, 136, 15);
}
