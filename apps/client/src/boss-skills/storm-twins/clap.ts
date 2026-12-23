// Thunderclap: two brass cymbals go wide on either side of the twin and clash
// over its head; the whole of its round jumps with the sound.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { drawStar } from "./current";
import { STORM } from "./palette";
import { TWIN_FEET } from "./twins";

export const CLAP_LIFE = 1;
/** A cymbal as it is drawn, half of it (px), at this much of its painting. */
const SIZE = 0.72,
  HALF = 57 * SIZE;
/** How high they clash: over the head; how far off they start to swing (px). */
const CLASH = 150,
  WIDE = 104;
/** When they swing in, of the wind-up. */
const SWINGS = 0.84;

/** Both, `apart` px from the middle, turned to each other by `shut` (0 to 1). */
function pair(
  stage: Stage,
  at: { x: number; y: number },
  apart: number,
  up: number,
  shut: number,
  alpha: number,
  rock = 0,
) {
  if (alpha <= 0.01) return;
  // Whole on screen, however near the top it stands.
  const y = at.y + TWIN_FEET,
    high = Math.max(60, Math.min(up, y - stage.top - HALF - 34)),
    frame = Math.round(clamp(shut) * 3);
  for (const side of [-1, 1])
    stage.put(`cymbal-${frame}`, at.x + side * apart, y, high, {
      scale: SIZE,
      flip: side > 0,
      turn: side * rock,
      alpha,
      depth: stage.beforeBoss(),
    });
}
export function clapWarning(stage: Stage, w: RaidWarning) {
  const k = stage.progress(w),
    out = easeOut(k / 0.5),
    swing = clamp((k - SWINGS) / (1 - SWINGS)) ** 2;
  pair(
    stage,
    stage.boss,
    mix(mix(62, WIDE, out), HALF * 0.2, swing),
    mix(mix(70, 104, out), CLASH, swing),
    swing,
    smooth(k * 6),
    0.16 * out * (1 - swing) + 0.03 * Math.sin(stage.sway * 9),
  );
}
export function drawClap(stage: Stage, { cast: c, age }: Landing) {
  const g = stage.fx.floorSolid,
    hot = 1 - smooth(age / 0.42),
    open = easeOut((age - 0.05) / 0.3),
    ring = Math.sin(age * 70) * 0.05 * hot;
  // All of its round at once, to its very edge.
  g.fillStyle(STORM.brass[2], 0.46 * hot).fillCircle(c.x, c.y, c.radius);
  g.lineStyle(2 + 6 * hot, STORM.brass[3], hot).strokeCircle(
    c.x,
    c.y,
    c.radius,
  );
  dust(stage, c, age);
  pair(
    stage,
    stage.boss,
    mix(HALF * 0.2, 74, open),
    mix(CLASH, 118, open),
    1 - open * 0.8,
    1 - smooth((age - 0.4) / 0.4),
    ring + 0.1 * open,
  );
  const spark = 1 - smooth((age - 0.04) / 0.22),
    y = stage.boss.y + TWIN_FEET;
  if (spark > 0.01)
    drawStar(
      stage.fx.solid,
      stage.boss.x,
      y - Math.max(60, Math.min(CLASH, y - stage.top - HALF - 34)),
      mix(20, 46, easeOut(age / 0.12)),
      spark,
    );
}
/** The floor's dust hops in rings, one after the other as the sound goes by. */
function dust(stage: Stage, c: Landing["cast"], age: number) {
  const g = stage.fx.floorSolid,
    rings = stage.low ? 2 : 4;
  for (let r = 0; r < rings; r++) {
    const radius = (c.radius * (r + 0.75)) / rings,
      count = Math.round(radius / (stage.low ? 9 : 6.5));
    for (let i = 0; i < count; i++) {
      const s = c.id + r * 71 + i * 3,
        since = age - (r / rings) * 0.14,
        air = 0.3 + 0.16 * hash(s);
      if (since <= 0 || since >= air * 1.7) continue;
      const a = ((i + hash(s + 1) * 0.7) / count) * TAU,
        x = c.x + Math.cos(a) * radius,
        y = c.y + Math.sin(a) * radius,
        up = Math.sin(clamp(since / air) * Math.PI) * (13 + 17 * hash(s + 2)),
        size = 2 + 2.6 * hash(s + 3),
        show = 1 - smooth((since - air) / (air * 0.7));
      g.fillStyle(STORM.line, 0.4 * show).fillEllipse(x, y, size * 2.4, size);
      g.fillStyle(i % 3 ? STORM.dust : STORM.cream, show).fillCircle(
        x,
        y - up,
        size,
      );
    }
  }
}
