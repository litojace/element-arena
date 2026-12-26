// The Ascendant's Dream Tide: a sea of cloud rolls in from every edge and
// over the deck. Only the pad that stays awake is left, lit, in a clearing.
import {
  ASCENDANT_SNOOZAKU,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import {
  drawTideMarks,
  TIDE_AWAKE_COLOR,
  tideBand,
} from "../../ascendant-snoozaku-art";
import { stillWarned } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { easeOut, hash, smooth, TAU } from "../kit/motion";
import { LYING, ON_FLOOR_DRAWING, type Stage } from "../kit/stage";
import { drawBand } from "../kit/band";
import { fillBow, fillOval } from "../kit/plain";
import { drawPuff } from "./clouds";
import { DREAM } from "./palette";
import { offRunes } from "./runes";
import {
  drawTideFront,
  drawTideSheet,
  thinned,
  tideComes,
  tideFront,
} from "./tide-sheet";

export const TIDE_LIFE = 1.3;
/** When the sea starts to go down, and how long that takes (s): sooner on Low. */
const EBBS = { full: { at: 0.4, takes: 0.7 }, low: { at: 0.32, takes: 0.5 } };
/** How long the sheet takes to thin out once it has struck (s). */
const SPENT = 0.24;
/** How far round itself a pad keeps the tide off (px). */
const R = ASCENDANT_SNOOZAKU.tide.radius;
/** The swells of the sea as it covers the deck: so many rows, so many in each. */
const ROWS = 4,
  ACROSS = 6;

/** Whether something `size` across would reach the pad that stays awake. */
const nearPad = (awake: Awake, x: number, y: number, size: number) =>
  Math.hypot(x - awake.x, y - awake.y) < R + size;
/** Clouds that ride the sheet, so many, and how far behind its front (px); an
 * extra, so High and Medium only. */
const RIDERS = { count: 13, behind: 36 },
  /** The warning's own sign at the foot of the court: nothing lies on it. */
  SIGN = { x: 800, y: 830, clear: 70 };
function riders(stage: Stage, inset: number, alpha: number, depth: number) {
  if (!stage.grand) return;
  const front = tideFront(inset, stage.sway, stage.low),
    { count, behind } = RIDERS;
  for (let i = 0; i < count; i++) {
    const s = 60 + i * 11,
      p = front[Math.floor(((i + 0.7 * hash(s)) / count) * front.length)],
      size = 0.55 + 0.95 * hash(s + 1) ** 2,
      x = (p.from.x + p.to.x) / 2 - p.nx * behind,
      y = (p.from.y + p.to.y) / 2 - p.ny * behind + 24 * size;
    if (Math.hypot(x - SIGN.x, y - SIGN.y) < SIGN.clear + 40 * size) continue;
    if (stage.sees(x, y, 80, 90))
      drawPuff(stage, x, y, 0, s, { alpha, scale: size, depth });
  }
}
/** The sheet itself lies on the court (ascendant-snoozaku-art.ts), this on it. */
export function tideWarning(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w),
    inset = tideBand(u);
  drawTideFront(stage, inset, tideComes(u, stage.calm), LYING);
  riders(stage, inset, smooth(u * 5), LYING);
  // What it asks of the raiders is never under a cloud.
  drawTideMarks(stage.fx.floorSolid, stage.state, w, stage.calm);
}
/** It has arrived: the sheet thins out where it lies as the sea comes up. */
export function drawTideSpent(stage: Stage, { age }: { age: number }) {
  const left = 1 - smooth(age / SPENT);
  if (left < 0.01) return;
  drawTideSheet(stage.fx.floorSolid, tideBand(1), thinned(left), stage.low);
  drawTideFront(stage, tideBand(1), thinned(left), ON_FLOOR_DRAWING);
  riders(stage, tideBand(1), left, ON_FLOOR_DRAWING);
}
/** The folds of the sea itself, slow curves drifting over the white. */
function swells(stage: Stage, age: number, over: number, awake?: Awake) {
  const g = stage.fx.floorSolid.fillStyle(DREAM.cloud[1], 0.75 * over);
  for (let i = 0; i < (stage.low ? 14 : 34); i++) {
    const s = 300 + i * 5,
      x = hash(s) * 1600 + 40 * age,
      y = hash(s + 1) * 900,
      r = 26 + 46 * hash(s + 2);
    if (awake && nearPad(awake, x, y, r + 20)) continue;
    if (!stage.sees(x, y, r)) continue;
    fillBow(
      g,
      x,
      y,
      r,
      Math.PI * 1.08,
      Math.PI * (1.6 + 0.3 * hash(s + 3)),
      6.5,
      6,
    );
  }
}
interface Awake {
  x: number;
  y: number;
}
/** The pad that stayed awake, as the server says once the tide has landed. */
const awakePad = (stage: Stage): Awake | undefined =>
  [...stage.state.events]
    .reverse()
    .find((e) => e.kind === "heal" && e.color === TIDE_AWAKE_COLOR);
export function drawTide(stage: Stage, hit: Landing<{ awake: Awake }>) {
  const { age, kept } = hit,
    awake = (kept.awake ??= awakePad(stage)),
    { pads } = ASCENDANT_SNOOZAKU,
    ebbs = stage.low ? EBBS.low : EBBS.full,
    over = smooth(age / 0.24) * (1 - smooth((age - ebbs.at) / ebbs.takes));
  // (Which pad it was is only told as it lands: noted above, before it waits.)
  if (stillWarned(stage.state, hit.cast)) return;
  // The foam alone says it: a wash of the whole court is most of what a weak
  // phone would have to draw.
  for (let i = 0; i < ROWS * ACROSS; i++) {
    if (stage.low && i % 2) continue;
    const row = Math.floor(i / ACROSS),
      s = i * 7,
      x = ((i % ACROSS) + 0.2 + 0.7 * hash(s)) * (1600 / ACROSS),
      y = (row + 0.35 + 0.6 * hash(s + 1)) * (900 / ROWS),
      size =
        (stage.low ? 0.58 : 0.7) + (stage.low ? 1.25 : 1.35) * hash(s + 2) ** 2,
      grown = easeOut(age / 0.25);
    if (!stage.sees(x, y, 90, 110)) continue;
    if (awake && nearPad(awake, x, y, 45 * size)) continue;
    // Never over a rune: which one it was is still to be seen.
    if (!offRunes(pads, x, y, size)) continue;
    drawPuff(stage, x + 26 * age, y, 0, s, {
      scale: size * grown * (1 - 0.4 * smooth((age - 0.45) / 0.7)),
      alpha: over,
      depth: LYING + 0.02,
    });
  }
  swells(stage, age, over, awake);
  if (!awake) return;
  // The sea stands up in a rim round it.
  const rim = stage.low ? 9 : 14;
  for (let i = 0; i < rim; i++) {
    const a = (i / rim) * TAU + 0.2;
    drawPuff(
      stage,
      awake.x + Math.cos(a) * (R + 26),
      awake.y + Math.sin(a) * (R + 26) + 14,
      0,
      i * 5 + 90,
      {
        scale: (0.72 + 0.2 * hash(i)) * easeOut((age - 0.02 * i) / 0.2),
        alpha: over,
      },
    );
  }
  // Lamplight on the only place that was safe.
  fillOval(
    stage.fx.floorSolid.fillStyle(DREAM.gold[3], 0.4 * over),
    awake.x,
    awake.y,
    2 * R,
    2 * R,
    32,
  );
  drawBand(stage, awake.x, awake.y, R, 5, DREAM.gold[2], over);
}
