import type { G } from "../../fx-kits";
import { INK } from "../../fx-bits/current";
import type { Pt } from "../../ultimate-fx/lightning";
import { COPPER, RED, RUBBER, STEEL, type Metal } from "./hardware";

/** A jumper cable's toothed clip, one red and one black as on a car battery. */
export const POSITIVE: Metal = { body: RED, lit: 0xffa79a, shade: 0x8e2436 };
export const NEGATIVE = RUBBER;

/** Its upper half, pivot at (0, 0), biting to the right; the lower mirrors it. */
const HANDLE: Pt[] = [
    { x: -17, y: -8 },
    { x: -4, y: -5.6 },
    { x: 3, y: -5 },
    { x: 3, y: 0.4 },
    { x: -3, y: 0.4 },
    { x: -16, y: -3.6 },
  ],
  JAW: Pt[] = [
    { x: 2, y: -5 },
    { x: 11, y: -5.4 },
    { x: 17, y: -2.4 },
    { x: 17, y: 0.6 },
    { x: 14, y: -1.6 },
    { x: 12, y: 0.6 },
    { x: 9.5, y: -1.6 },
    { x: 7, y: 0.6 },
    { x: 4.5, y: -1.6 },
    { x: 2, y: 0 },
  ];

export interface Clip {
  x: number;
  y: number;
  /** The way it bites. */
  angle: number;
  /** How far its jaws gape: 0 shut, 1 wide. */
  open: number;
  tones: Metal;
  /** 1 as thrown; smaller worn. */
  size?: number;
}
/** Where its cable goes in: the back of its handles. */
export const cableEnd = (c: Clip): Pt => ({
  x: c.x - Math.cos(c.angle) * 15 * (c.size ?? 1),
  y: c.y - Math.sin(c.angle) * 15 * (c.size ?? 1),
});

export function drawClip(g: G, c: Clip, alpha: number) {
  if (alpha <= 0.02) return;
  const size = c.size ?? 1,
    half = (part: Pt[], side: 1 | -1) => {
      const turn = c.angle - side * c.open * 0.55,
        [cos, sin] = [Math.cos(turn), Math.sin(turn)];
      return part.map((p) => ({
        x: c.x + (cos * p.x - sin * p.y * side) * size,
        y: c.y + (sin * p.x + cos * p.y * side) * size,
      }));
    },
    // The half that lies uppermost catches the light.
    up = Math.cos(c.angle) >= 0 ? 1 : -1;
  for (const side of [1, -1] as const)
    for (const part of [JAW, HANDLE])
      g.lineStyle(3.2, INK, alpha).strokePoints(half(part, side), true, true);
  for (const side of [-up, up] as (1 | -1)[]) {
    g.fillStyle(side === up ? COPPER.lit : COPPER.body, alpha).fillPoints(
      half(JAW, side),
      true,
    );
    g.fillStyle(side === up ? c.tones.body : c.tones.shade, alpha).fillPoints(
      half(HANDLE, side),
      true,
    );
  }
  g.fillStyle(INK, alpha).fillCircle(c.x, c.y, 3.4 * size);
  g.fillStyle(STEEL, alpha).fillCircle(c.x, c.y, 2 * size);
}
