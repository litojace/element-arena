// Mirror Charge's Overload: a twin left charged when the time is up glows at
// its feet, and then its copper hoops burst out.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { easeOut, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { type Throw, thrownRound } from "../kit/thrown";
import { drawSparks } from "./current";
import { STORM } from "./palette";
import { TWIN_FEET } from "./twins";

export const BURST_LIFE = 1.1;

/** A twin left charged: its hoops burst out to the edge of the round, all of it. */
export function drawBurst(stage: Stage, hit: Landing<{ sparks: Throw[] }>) {
  const { cast: c, age, warning, kept } = hit;
  if (!warning?.overload) return;
  const g = stage.fx.floorSolid,
    hot = 1 - smooth(age / 0.5),
    left = 1 - smooth((age - 0.45) / 0.5),
    out = stage.calm ? 1 : easeOut(age / 0.22);
  g.fillStyle(STORM.copper[2], 0.5 * hot).fillCircle(c.x, c.y, c.radius);
  for (const at of stage.low ? [1] : [1, 0.66]) {
    const r = c.radius * at * (0.36 + 0.64 * out);
    for (const [width, color] of [
      [13, STORM.line],
      [9, STORM.copper[1]],
      [5, STORM.copper[2]],
    ])
      g.lineStyle(width, color, left).strokeCircle(c.x, c.y, r - 5);
    // Lit where it faces the light.
    g.lineStyle(3, STORM.copper[3], left)
      .beginPath()
      .arc(c.x, c.y, r - 7, TAU * 0.46, TAU * 0.82)
      .strokePath();
  }
  if (stage.calm) return;
  kept.sparks ??= thrownRound(
    c.x,
    c.y,
    50,
    stage.low ? 7 : 16,
    [160, 380],
    [90, 300],
    c.id,
  );
  drawSparks(stage, kept.sparks, age, 0.8, "both", 30);
}
/** The overload's warning is today's own: its copper glows at the feet. */
export function overloadWarning(stage: Stage, w: RaidWarning) {
  if (!w.overload) return;
  const k = stage.progress(w);
  for (const i of [0, 1])
    stage.put(`hoop-${i}`, w.x, w.y + TWIN_FEET, 14, {
      scale: 1 + 0.3 * k + 0.02 * Math.sin(stage.sway * 40) * k,
      alpha: smooth(k * 5),
      tint: 0xffffff,
      depth: i ? stage.beforeBoss() : stage.behindBoss(),
    });
}
