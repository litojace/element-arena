// Static Field: iron filings creep in to lie along the pull and stand on end
// round its edge. That edge is exactly the reach that hurts, all the while.
import {
  STORM_TWINS as S,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { clamp, hash, mix, overshoot, smooth, TAU } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import type { Gone, Thing } from "../kit/vanished";
import { STORM } from "./palette";
import { edgeLeft } from "../../ultimate-fx/floor-edge";

export const ZAP_LIFE = 0.5;
/** How long they take to fall flat and go (s). */
export const FALLS = 0.6;
/** The filings as painted, from their middle to their edge (px). */
const PAINTED = 100;
/** A bunch leans once a raider is this far to its side (px). */
const LEANS = 34;

export const fieldsNow = (stage: Stage): Thing[] =>
  (stage.state.raid!.stormFields ?? []).map((f) => ({
    key: `field-${f.id}`,
    kind: "field",
    x: f.x,
    y: f.y,
    radius: f.radius,
  }));

/** Which way a bunch leans: toward whoever is nearest. */
function leanOf(stage: Stage, x: number, y: number) {
  let near = 230,
    off = 0;
  for (const p of stage.state.players) {
    if (p.raidBoss || p.hp <= 0) continue;
    const far = Math.hypot(p.x - x, p.y - y);
    if (far < near) [near, off] = [far, p.x - x];
  }
  return Math.abs(off) < LEANS ? 1 : off < 0 ? 0 : 2;
}
/** `drawn` in from all round (0 to 1), bunches standing `tall`. */
function filings(
  stage: Stage,
  { x, y, radius }: Pick<Thing, "x" | "y" | "radius">,
  seed: number,
  look: { alpha: number; tall: number; drawn?: number },
) {
  const { alpha, tall, drawn = 1 } = look;
  if (alpha <= 0.01 || !stage.sees(x, y, radius + 40)) return;
  stage.put("filings-0", x, y, 0, {
    scale: (radius / PAINTED) * mix(1.25, 1, drawn),
    turn: hash(seed) * TAU,
    alpha,
    depth: LYING + 0.002,
    clear: true,
  });
  if (tall <= 0.03) return;
  const count = stage.low ? 7 : 12;
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5 + 0.4 * (hash(seed + i) - 0.5)) / count) * TAU,
      r = radius - 7,
      px = x + Math.cos(a) * r,
      py = y + Math.sin(a) * r,
      shiver = 0.09 * Math.sin(stage.sway * 11 + i * 2.1);
    stage.put(`tuft-${leanOf(stage, px, py) + (i % 2) * 3}`, px, py, 0, {
      scale: 0.8,
      tall: tall * (1 + shiver),
      alpha,
    });
  }
}
export function fieldWarning(stage: Stage, w: RaidWarning) {
  const k = stage.progress(w);
  filings(stage, w, w.id, {
    alpha: 0.75 * smooth(k * 2.5),
    drawn: smooth(k),
    // They begin to stir.
    tall: 0.42 * smooth((k - 0.45) / 0.5),
  });
}
/** It switches on: all of its round at once. */
export function drawZap(stage: Stage, { cast: c, age }: Landing) {
  const hot = 1 - smooth(age / ZAP_LIFE);
  stage.fx.floorSolid
    .fillStyle(STORM.blue[2], 0.5 * hot)
    .fillCircle(c.x, c.y, c.radius);
}
/** Its round and the line of its edge. */
function ground(
  stage: Stage,
  { x, y, radius }: Pick<Thing, "x" | "y" | "radius">,
  line: number,
  show: number,
) {
  stage.fx.floorSolid
    .fillStyle(STORM.blue[0], 0.34 * show)
    .fillCircle(x, y, radius)
    .lineStyle(6, STORM.line, 0.7 * show)
    .strokeCircle(x, y, radius)
    .lineStyle(3, STORM.blue[2], line * show)
    .strokeCircle(x, y, radius);
}
export function drawField(stage: Stage, f: Thing & { until?: number }) {
  const age = S.field.seconds - ((f.until ?? stage.time) - stage.time),
    // The line of its edge runs round it, bright and dark in turn.
    pulse = 0.82 + 0.18 * Math.sin(stage.sway * 6);
  stage.fx.essential(() => ground(stage, f, pulse, 1));
  filings(stage, f, Number(f.key.slice(6)) || 1, {
    alpha: 1,
    tall: stage.calm ? 1 : mix(0.42, 1, overshoot(clamp(age / 0.24))),
  });
}
/** Switched off: every one of them falls over, and is only dust. */
export function drawFieldGone(stage: Stage, g: Gone) {
  const k = clamp(g.age / FALLS),
    edge = edgeLeft(g.age);
  if (edge > 0) ground(stage, g, 0.82, edge);
  filings(stage, g, Number(g.key.slice(6)) || 1, {
    alpha: 1 - smooth((k - 0.25) / 0.75),
    tall: stage.calm ? 1 : 1 - smooth(k / 0.4),
  });
}
