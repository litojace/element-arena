// The Snuff: a line of ink runs from Inkpurr to a lantern, climbs its post
// and shuts a paw over the lamp.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Gone, Thing } from "../kit/vanished";
import { drawRun, FOOT, nth } from "./ink";
import { INK } from "./palette";
import { struckEdge } from "../../ultimate-fx/floor-edge";

export const SNUFF_LIFE = 1.3;
/** How far below its lamp's place a post stands, and how high its lamp is (px). */
const POST = 31,
  LAMP = 62;
/** The share of the wind-up it takes to reach the post. */
const RUNS = 0.42;
const CLIMBS = 5;

const climbed = (w: RaidWarning, time: number) => {
  const start = w.startedAt ?? w.at - 1.5;
  return clamp((time - start) / Math.max(0.1, w.at - start));
};
/** The ink on a lantern's post, in front of it, `u` of the way up (1: shut). */
function climb(
  stage: Stage,
  lamp: { x: number; y: number },
  u: number,
  alpha: number,
) {
  if (alpha > 0.01)
    stage.put(`climb-${nth(u, CLIMBS)}`, lamp.x, lamp.y + POST, 0, {
      alpha,
      depth: stage.fx.depthAt(lamp.y + POST) + 2e-6,
    });
}
/** The most of it seen before it strikes: its paw is still open. */
const OPEN = 0.79;
export function snuffWarning(stage: Stage, w: RaidWarning) {
  const u = climbed(w, stage.time),
    foot = { x: w.x, y: w.y + POST },
    { x, y } = stage.boss;
  drawRun(stage, { x, y: y + FOOT }, foot, easeOut(u / RUNS), 13, 1, w.id);
  if (u > RUNS)
    climb(
      stage,
      w,
      ((u - RUNS) / (1 - RUNS)) * OPEN,
      smooth((u - RUNS) / 0.05),
    );
}
/** A snuff on its way, so that one broken off lets go. */
export const snuffsNow = (stage: Stage): Thing[] =>
  stage.state
    .raid!.warnings.filter((w) => w.kind === "snuff")
    .map((w) => ({
      key: `snuff-${w.id}`,
      kind: "snuff",
      x: w.x,
      y: w.y,
      radius: climbed(w, stage.time),
    }));
/** Broken off: the ink slides back down the post. */
export function drawLetGo(stage: Stage, g: Gone) {
  // One that struck is drawn by its hit.
  if (g.radius > 0.97 || g.radius < RUNS) return;
  const u = g.age / 0.4;
  if (u < 1)
    climb(
      stage,
      g,
      ((g.radius - RUNS) / (1 - RUNS)) * OPEN * (1 - u),
      1 - smooth(u),
    );
}
export function drawSnuff(stage: Stage, hit: Landing) {
  const { cast, age } = hit,
    { fx } = stage,
    foot = cast.y + POST;
  // The light goes from the whole of its round at once, in toward the lamp.
  const u = age / 0.55;
  if (u < 1) {
    const dark = smooth(age / 0.05) * (1 - smooth((u - 0.25) / 0.75));
    fx.floorSolid
      .fillStyle(INK.body[0], 0.5 * dark)
      .fillCircle(cast.x, cast.y, cast.radius)
      .lineStyle(6 * (1 - u) + 1.5, INK.lilac, 0.8 * dark * struckEdge(age))
      .strokeCircle(cast.x, cast.y, cast.radius - 3);
  }
  const held = 0.5;
  climb(
    stage,
    cast,
    age < held ? 1 : 1 - (age - held) / 0.4,
    1 - smooth((age - held - 0.1) / 0.32),
  );
  // Smoke curls up from between its toes.
  const puffs = stage.low ? 3 : 6;
  for (let i = 0; i < puffs; i++) {
    const v = (age - 0.06 - i * 0.07) / 0.8;
    if (v <= 0 || v >= 1) continue;
    const s = cast.id + i * 5;
    fx.solid
      .fillStyle(0xb4acd7, 0.42 * Math.sin(v * Math.PI))
      .fillCircle(
        cast.x + Math.sin(v * 5 + i) * (5 + 8 * v) + (hash(s) - 0.5) * 12,
        foot - LAMP - 18 - 52 * v,
        3.5 + 8 * v,
      );
  }
}
