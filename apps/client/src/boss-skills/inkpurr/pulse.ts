// The Nightmare Pulse: a ring of ink tongues rolls out from the real one to
// the pulse's edge, low enough to jump; round a copy it comes to nothing.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Body } from "./bodies";
import { drawGather, drawLick, FOOT } from "./ink";
import { INK } from "./palette";

export const PULSE_LIFE = 1;
/** How long it takes to roll out to its edge (s). */
const ROLLS = 0.42;
/** Where it starts (px from the middle). */
const FROM = 54;

/** Ink runs in to every body, the copies' as much. */
export function pulseWarning(
  stage: Stage,
  w: RaidWarning,
  bodies: readonly Body[],
) {
  const start = w.startedAt ?? w.at - 1.4,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start)),
    show = 0.9 * smooth(u * 5);
  for (const b of bodies)
    if (stage.sees(b.x, b.y, w.radius))
      drawGather(stage, b.x, b.y + FOOT * 0.5, w.radius * 0.9, show, w.id);
}
/**
 * Where a ring's pieces stand, as angles: `apart` px from each other where it
 * runs across the screen, closer where it runs up and down.
 */
export function round(radius: number, apart: number) {
  const at: number[] = [];
  for (let a = -Math.PI / 2; a < TAU - Math.PI / 2 - (apart * 0.3) / radius;) {
    at.push(a);
    a += (apart * mix(0.42, 1, Math.abs(Math.sin(a)))) / radius;
  }
  return at;
}
/** A band of ink on the floor, wet along its outer edge. */
function band(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  wide: number,
  alpha: number,
) {
  if (alpha <= 0.01) return;
  stage.fx.floorSolid
    .lineStyle(wide, INK.body[1], 0.85 * alpha)
    .strokeCircle(x, y, Math.max(1, radius - wide / 2))
    .lineStyle(3.5, INK.lilac, 0.9 * alpha)
    .strokeCircle(x, y, Math.max(1, radius - 1.75));
}
export function drawPulse(
  stage: Stage,
  hit: Landing<{ copies: Body[] }>,
  bodies: readonly Body[],
) {
  const { cast, age } = hit,
    raid = stage.state.raid!;
  // Never before the fight has shown which one is real.
  if (!hit.kept.copies) {
    if ((raid.revealUntil ?? 0) <= stage.time) return;
    hit.kept.copies = bodies.filter((b) => b.id);
  }
  const u = clamp(age / ROLLS),
    r = mix(FROM, cast.radius, easeOut(u)),
    { x, y } = cast;
  // What it has rolled over is wet, and dries.
  const wet = 1 - smooth((age - 0.12) / 0.6);
  if (wet > 0.01)
    stage.fx.floorSolid.fillStyle(INK.body[0], 0.4 * wet).fillCircle(x, y, r);
  band(stage, x, y, r, mix(26, 13, u), 1 - smooth((age - ROLLS) / 0.4));
  // A wave all the way round; it drops as it reaches its edge.
  const falling = smooth((age - ROLLS * 0.8) / 0.3),
    left = smooth(age / 0.06) * (1 - falling),
    scale = mix(0.45, 0.92, u);
  if (left > 0.01)
    for (const [i, a] of round(r, 88 * scale).entries()) {
      const px = x + Math.cos(a) * (r - 12),
        py = y + Math.sin(a) * (r - 12) + 5;
      if (stage.sees(px, py, 60, 60))
        stage.put(`swell-${(i % 2) * 2 + (falling > 0.2 ? 1 : 0)}`, px, py, 0, {
          scale,
          tall: 1 - 0.4 * falling,
          flip: hash(i + 2) > 0.5,
          alpha: left,
        });
    }
  for (const c of hit.kept.copies) {
    const v = age / 0.5;
    if (v >= 1 || !stage.sees(c.x, c.y, 130)) continue;
    // A copy's only shivers, and drips back.
    const near = 66 + 30 * Math.sin(v * Math.PI);
    band(stage, c.x, c.y + 6, near, 7, 0.55 * (1 - v));
    for (let i = 0; i < 5; i++) {
      const a = ((i + 0.4) / 5) * TAU;
      drawLick(
        stage,
        c.x + Math.cos(a) * near,
        c.y + 6 + Math.sin(a) * near,
        0.5 + v * 0.5,
        c.id + i,
        { scale: 0.42, alpha: 0.8 },
      );
    }
  }
}
