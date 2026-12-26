// The Nightmare Pulse: a ring of ink tongues rolls out from the real one to
// the pulse's edge, low enough to jump; round a copy it comes to nothing.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { drawBand } from "../kit/band";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, mix, smooth, TAU } from "../kit/motion";
import { ring } from "../kit/round";
import type { Stage } from "../kit/stage";
import type { Body } from "./bodies";
import { drawGather, drawLick, FOOT } from "./ink";
import { INK } from "./palette";
import { edgeLeft } from "../../ultimate-fx/floor-edge";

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
/** The rolling wave as painted: how far out it is, and in how many arcs. */
const RING = { radius: 230, arcs: 16 };
/** How far its lip leans out past where it stands, as a share of `r`. */
const LEANS = 17 / RING.radius;
/** Low: the wave rolls this much nearer, behind the band that shows its edge. */
const BEHIND = 0.91;
/**
 * The wave, whole, its lip `edge` px out: its left side mirrors its right. Its
 * arcs only meet at the height they were painted: it never squashes one.
 */
function wave(stage: Stage, x: number, y: number, edge: number, alpha: number) {
  // What it reaches on the floor never passes the pulse's own edge.
  const r = (edge * (stage.low ? BEHIND : 1)) / (1 + LEANS),
    scale = r / RING.radius;
  for (let i = 0; i < RING.arcs; i++) {
    const a = (i / RING.arcs) * TAU - Math.PI / 2,
      flip = i > RING.arcs / 2,
      px = x + Math.cos(a) * r,
      py = y + Math.sin(a) * r;
    if (stage.sees(px, py, 80))
      stage.put(`swell-${flip ? RING.arcs - i : i}-0`, px, py, 0, {
        alpha,
        scale,
        flip,
      });
  }
}
/** A band of ink on the floor, wet along its outer edge. */
function band(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  wide: number,
  alpha: number,
  /** How much of its line is left. */
  edge = 1,
) {
  if (alpha <= 0.01) return;
  const g = stage.fx.floorSolid;
  drawBand(stage, x, y, radius - wide / 2, wide, INK.body[1], 0.85 * alpha);
  g.lineStyle(3.5, INK.lilac, 0.9 * alpha * edge).strokeCircle(
    x,
    y,
    Math.max(1, radius - 1.75),
  );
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
  band(
    stage,
    x,
    y,
    r,
    mix(26, 13, u),
    1 - smooth((age - ROLLS) / 0.4),
    // Its reach is read as it gets there, and then the line is the first to go.
    edgeLeft(age - ROLLS),
  );
  // A wave all the way round; it sinks away as it reaches its edge.
  const falling = smooth((age - ROLLS * 0.8) / 0.3),
    left = smooth(age / 0.06) * (1 - falling);
  if (left > 0.01) wave(stage, x, y, r, left);
  for (const c of hit.kept.copies) {
    const v = age / 0.5;
    if (v >= 1 || !stage.sees(c.x, c.y, 130)) continue;
    // A copy's only shivers, and drips back.
    const near = 66 + 30 * Math.sin(v * Math.PI);
    if (stage.low) {
      const { floorSolid: g } = stage.fx;
      g.lineStyle(6, INK.body[1], 0.5 * (1 - v));
      ring(g, c.x, c.y + 6, near - 3);
      continue;
    }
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
