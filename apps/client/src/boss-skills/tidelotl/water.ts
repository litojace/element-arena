// Tidelotl's world, shared by its attacks: what thrown water leaves on the
// lagoon (foam that breaks up, rings, pearls that fall and sink).
import { clamp, easeOut, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { flight, thrownRound, type Throw } from "../kit/thrown";

const FOAM = 0xf2ffff,
  DEEP = 0x0b4a63,
  PEARL = 0xffe9f4,
  SHEEN = 0xffb3d4;

/**
 * A ring of froth that thins and goes: blobs and bubbles of many sizes with
 * the water showing between them, and drops thrown a little way out.
 */
export function foamRing(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  wide: number,
  alpha: number,
  torn: number,
  seed: number,
) {
  if (alpha <= 0.01) return;
  const g = stage.fx.floorSolid,
    n = Math.round(radius / (stage.low ? 3.4 : 1.7));
  for (let i = 0; i < n; i++) {
    const s = seed + i * 5,
      // In drifts: thick here, nearly nothing there.
      drift = 0.5 + 0.5 * Math.sin(i * 0.61 + seed) * Math.sin(i * 0.23 + 2),
      left = clamp((drift + hash(s) * 0.7 - torn * 1.15) * 3);
    if (left <= 0) continue;
    const a = ((i + hash(s + 1)) / n) * TAU,
      size = wide * (0.16 + 0.46 * hash(s + 2) ** 2) * (0.6 + 0.4 * left),
      loose = hash(s + 3) < 0.16,
      r =
        radius -
        size +
        (loose ? -wide * (1 + hash(s + 4)) : -wide * 0.8 * hash(s + 4)),
      px = x + Math.cos(a) * r,
      py = y + Math.sin(a) * r;
    if (hash(s + 5) < 0.3)
      // A bubble: its rim, and the light on it.
      g.lineStyle(1.3, FOAM, 0.85 * alpha * left).strokeCircle(px, py, size);
    else
      g.fillStyle(DEEP, 0.3 * alpha * left)
        .fillCircle(px, py + 1.8, size)
        .fillStyle(FOAM, 0.92 * alpha * left)
        .fillCircle(px, py, size);
  }
}
/** Pearls thrown out of the water, that ring the surface where they fall. */
export const throwPearls = (
  x: number,
  y: number,
  radius: number,
  count: number,
  seed: number,
): Throw[] => thrownRound(x, y, radius, count, [40, 95], [300, 450], seed);
export function drawPearls(
  stage: Stage,
  pearls: readonly Throw[],
  age: number,
) {
  if (age < 0) return;
  const { solid, floorSolid } = stage.fx;
  for (const p of pearls) {
    const at = flight(p, age),
      size = 4.2 + 2.6 * hash(p.seed + 6);
    if (!at.landed) {
      const show = smooth(age / 0.06);
      solid
        .fillStyle(0x2a6f86, 0.8 * show)
        .fillCircle(at.x, at.y - at.up, size + 1.1)
        .fillStyle(SHEEN, show)
        .fillCircle(at.x, at.y - at.up, size)
        .fillStyle(PEARL, show)
        .fillCircle(at.x - size * 0.14, at.y - at.up - size * 0.14, size * 0.8)
        .fillStyle(0xffffff, show)
        .fillCircle(at.x - size * 0.34, at.y - at.up - size * 0.36, size * 0.3);
      continue;
    }
    // It sinks: a ring opens where it went in.
    const down = age - (2 * p.up) / 900,
      u = down / 0.42;
    if (u < 1)
      floorSolid
        .lineStyle(2.4 * (1 - u) + 0.6, FOAM, 0.85 * (1 - u))
        .strokeCircle(at.x, at.y, 5 + 17 * easeOut(u));
  }
}
/** The water darkening over something large that comes up under it. */
export function shadowBelow(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  near: number,
) {
  const g = stage.fx.floorSolid;
  for (const [size, alpha] of [
    [1, 0.1],
    [0.78, 0.12],
    [0.52, 0.16],
  ])
    g.fillStyle(DEEP, alpha * near).fillEllipse(
      x,
      y,
      radius * 2 * size,
      radius * 1.7 * size,
    );
}
