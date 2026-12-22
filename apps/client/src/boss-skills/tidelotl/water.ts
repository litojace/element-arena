// Tidelotl's world, shared by its attacks: what thrown water leaves on the
// lagoon (foam that breaks up, rings, pearls that fall and sink).
import type Phaser from "phaser";
import { easeOut, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { flight, thrownRound, type Throw } from "../kit/thrown";

type G = Phaser.GameObjects.Graphics;
const FOAM = 0xf2ffff,
  DEEP = 0x0b4a63,
  PEARL = 0xffe9f4,
  SHEEN = 0xffb3d4;

/** One tongue of foam along a ring: thick in its middle, thin at its ends. */
function tongue(
  g: G,
  x: number,
  y: number,
  radius: number,
  from: number,
  span: number,
  wide: number,
  wave: number,
) {
  const outer = [],
    inner = [];
  for (let i = 0; i <= 6; i++) {
    const k = i / 6,
      a = from + span * k,
      w = wide * Math.sin(k * Math.PI) ** 0.6,
      r = radius + Math.sin(k * 9 + wave) * 2.2;
    outer.push({ x: x + Math.cos(a) * (r + w), y: y + Math.sin(a) * (r + w) });
    inner.unshift({
      x: x + Math.cos(a) * (r - w * 0.5),
      y: y + Math.sin(a) * (r - w * 0.5),
    });
  }
  g.fillPoints([...outer, ...inner], true);
}
/** A ring of foam that tears into tongues and goes. */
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
    n = Math.max(9, Math.round(radius / 7));
  for (const [color, down, strength] of [
    [DEEP, 3, 0.35],
    [FOAM, 0, 0.92],
  ]) {
    g.fillStyle(color, strength * alpha);
    for (let i = 0; i < n; i++) {
      const s = seed + i * 5,
        span = (TAU / n) * (1.25 - 0.95 * torn * (0.5 + hash(s)));
      tongue(
        g,
        x,
        y + down,
        radius + (hash(s + 1) - 0.5) * 8 * torn,
        (i / n) * TAU + hash(s + 2) * 0.12,
        span,
        wide * (0.55 + 0.6 * hash(s + 3)) * (1 - 0.6 * torn),
        s,
      );
    }
  }
}
/** Pearls thrown out of the water, that ring the surface where they fall. */
export const throwPearls = (
  x: number,
  y: number,
  radius: number,
  count: number,
  seed: number,
): Throw[] => thrownRound(x, y, radius, count, [40, 95], [430, 620], seed);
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
      u = down / 0.55;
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
    [1, 0.16],
    [0.78, 0.2],
    [0.52, 0.28],
  ])
    g.fillStyle(DEEP, alpha * near).fillEllipse(
      x,
      y,
      radius * 2 * size,
      radius * 1.7 * size,
    );
}
