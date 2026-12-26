// The Ink Lunge: one stroke of a wet brush down the lane, led by a
// cat of ink with its claws out, that dries and is gone.
import { RULES } from "@arena/shared";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, hash, mix, smooth } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { drawLick, drawPool } from "./ink";

export const LUNGE_LIFE = 1.5;
/** How long the cat takes to run the lane (s). */
const RACE = 0.2;
/** A stretch of the stroke as painted (px), and how many there are. */
const STROKE = { long: 190, count: 4 };
/** From its chest to the tips of its claws (px). */
const CLAWS = 60;

/** How far from (x, y) a run toward (ux, uy) meets the court's wall (px). */
export function toWall(x: number, y: number, ux: number, uy: number) {
  const along = (at: number, way: number, end: number) =>
    way > 0 ? (end - at) / way : way < 0 ? -at / way : Infinity;
  return Math.max(
    0,
    Math.min(along(x, ux, RULES.width), along(y, uy, RULES.height)),
  );
}

/** Ink wells up under whoever will lunge. */
export function lungeWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1.2,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start));
  drawPool(stage, w.x, w.y + 4, mix(0.3, 0.72, smooth(u)), smooth(u * 6));
}
export function drawLunge(stage: Stage, hit: Landing) {
  const { cast, age } = hit,
    ux = Math.cos(cast.angle),
    uy = Math.sin(cast.angle),
    lane = Math.hypot(cast.tx - cast.x, cast.ty - cast.y),
    // Ink lies on the floor: it stops at the foot of the wall, though what
    // hurts runs on. The cat keeps its speed, so it is there the sooner.
    long = Math.min(lane, toWall(cast.x, cast.y, ux, uy)),
    stops = (RACE * long) / Math.max(1, lane),
    head = Math.min(long, (lane * age) / RACE),
    left = leftOf(age, clearsAt(hit, stage.state)),
    n = clamp(Math.round(long / STROKE.long), 1, STROKE.count),
    each = long / n;
  drawPool(stage, cast.x, cast.y + 4, 0.72, 1 - smooth((age - 0.1) / 0.5));
  for (let i = 0; i < n; i++) {
    const wet = smooth((head - i * each) / each);
    if (!wet) continue;
    // The far end is the last to dry: it was painted last.
    const dry = smooth((age - 0.42 - i * 0.07) / 0.3),
      at = (i + 0.5) * each,
      // Its ends are always its ends, however short the lane.
      part = i === n - 1 ? STROKE.count - 1 : i;
    for (const [dried, alpha] of [
      [0, 1 - dry],
      [1, dry],
    ])
      if (alpha > 0.01)
        stage.put(
          `stroke-${dried * STROKE.count + part}`,
          cast.x + ux * at,
          cast.y + uy * at,
          0,
          {
            // A hair longer than its share, so no seam shows.
            scale: (each * 1.012) / STROKE.long,
            tall: (STROKE.long / each) * (cast.radius / 34),
            turn: cast.angle,
            alpha: alpha * wet * left,
            depth: LYING,
          },
        );
  }
  const melt = smooth((age - stops - 0.06) / 0.22);
  if (melt < 1)
    stage.put(
      `reach-${Math.floor(age * 20) % 2}`,
      cast.x + ux * Math.max(20, head - CLAWS),
      cast.y + uy * Math.max(20, head - CLAWS),
      0,
      {
        turn: cast.angle,
        alpha: smooth(age / 0.03) * (1 - melt),
        depth: LYING + 0.002,
      },
    );
  // It splashes where it stops, and a little along its edges.
  drawLick(
    stage,
    cast.x + ux * (long - 26),
    cast.y + uy * (long - 26) + 10,
    (age - stops) / 0.45,
    cast.id,
    { scale: 0.85 },
  );
  if (stage.low) return;
  for (let i = 1; i < 5; i++) {
    const s = cast.id * 7 + i * 13,
      at = ((i - 0.3 + 0.5 * hash(s)) / 5) * long,
      side = (i % 2 ? 1 : -1) * cast.radius * 0.62;
    drawLick(
      stage,
      cast.x + ux * at - uy * side,
      cast.y + uy * at + ux * side + 6,
      (age - (at / long) * stops - 0.02) / 0.34,
      s,
      { scale: 0.42 + 0.14 * hash(s + 1) },
    );
  }
}
