/**
 * The Mirror Garden's light at eye level: the beam the mirror you turn throws,
 * and the rainbow it lays on the tall hedge.
 */
import { GARDEN_BOXES } from "../mirror-garden-places";
import { clamp01, fbm, mix, texture, type Ctx } from "./brush";
import { RAINBOW } from "./prism-rainbow";
import { PROM } from "./promenade-palette";
/** The hedge wall the rainbow lies on, in the frame. */
const WALL = { x0: -20, x1: 1330, top: 262, foot: 652 } as const;
/** The mirror you turn in panel 7: its place, its size. */
const TURNED = { x: 2640, y: 742, k: 1.04 } as const;

/**
 * The rainbow lying across the wall: seven bands of light, the fourth gray,
 * soft at their edges and broken by the leaves they fall on.
 */
export function hedgeRainbow(c: Ctx) {
  const { x, y, w, h } = GARDEN_BOXES.rainbow;
  const cx = 1000,
    cy = 900,
    outer = 612,
    band = 40;
  texture(c, 0, 0, w, h, 1.5, (lx, ly) => {
    const px = lx + x,
      py = ly + y;
    const r = Math.hypot(px - cx, py - cy);
    const b = (outer - r) / band;
    if (b < 0 || b >= RAINBOW.length) return [0, 0, 0, 0];
    const i = Math.floor(b),
      f = b - i;
    const next = RAINBOW[Math.min(RAINBOW.length - 1, i + 1)];
    const col = mix(RAINBOW[i], next, clamp01((f - 0.78) / 0.22) * 0.5);
    const rim = clamp01(Math.min(b, RAINBOW.length - b) * 2.2);
    // It stays on the wall, and fades out before its ends.
    const on =
      clamp01((WALL.x1 - 26 - px) / 90) *
      clamp01((px - x - 10) / 130) *
      clamp01((py - WALL.top + 6) / 18) *
      clamp01((WALL.foot - 20 - py) / 70);
    const leaf = 0.72 + (fbm(px / 13, py / 9, 77, 3) - 0.5) * 0.9;
    return [...col, 255 * 0.86 * rim * on * clamp01(leaf)] as [
      number,
      number,
      number,
      number,
    ];
  });
}
/** The beam from the turned mirror to the wall: light in dusty air. */
export function mirrorBeam(c: Ctx) {
  const box = GARDEN_BOXES.beam;
  const mx = TURNED.x - box.x,
    my = TURNED.y - 352 * TURNED.k - box.y;
  texture(c, 0, 0, box.w, box.h, 3, (x, y) => {
    const t = (mx - x) / mx;
    if (t <= 0) return [0, 0, 0, 0];
    const mid = my + t * 40,
      half = 78 + t * 62;
    const off = Math.abs(y - mid) / half;
    if (off >= 1) return [0, 0, 0, 0];
    const dust = 0.75 + (fbm(x / 170, y / 60, 79, 3) - 0.5) * 0.8;
    const a =
      (1 - off * off) ** 1.6 * dust * clamp01(t * 14) * (0.62 - t * 0.38);
    const ends = clamp01((x - 10) / 330);
    return [...PROM.white, 255 * clamp01(a * ends)] as [
      number,
      number,
      number,
      number,
    ];
  });
}
