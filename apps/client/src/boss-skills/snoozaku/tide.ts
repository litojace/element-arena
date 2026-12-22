// The Ascendant's Dream Tide: a sea of cloud rolls in from every edge and
// over the deck. Only the pad that stays awake is left, lit, in a clearing.
import {
  ASCENDANT_SNOOZAKU,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { TIDE_AWAKE_COLOR } from "../../ascendant-snoozaku-art";
import { closeIn } from "../kit/edges";
import type { Landing } from "../kit/landings";
import { easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { drawPuff, shade } from "./clouds";
import { DREAM } from "./palette";

export const TIDE_LIFE = 1.3;
/** How far round itself a pad keeps the tide off (px). */
const R = ASCENDANT_SNOOZAKU.tide.radius;
/** A stretch of the bank as painted (px). */
const BANK = { long: 320, deep: 72 };
/** The swells of the sea as it covers the deck: so many rows, so many in each. */
const ROWS = 4,
  ACROSS = 6;

function banks(stage: Stage, inset: number, alpha: number, skip?: Awake) {
  if (alpha > 0.01)
    closeIn(stage, inset, inset, {
      ...BANK,
      name: (side, i) => `bank-${side * 2 + (i % 2)}`,
      look: { alpha, depth: LYING + 0.003, clear: true },
      skip: (x, y, across, down) =>
        !!skip &&
        Math.abs(skip.x - x) < R + across &&
        Math.abs(skip.y - y) < R + down,
    });
}
/** A heap of cloud on each corner, where two banks meet. */
function corners(stage: Stage, inset: number, alpha: number) {
  for (const [i, [x, y]] of [
    [inset, inset],
    [1600 - inset, inset],
    [inset, 900 - inset],
    [1600 - inset, 900 - inset],
  ].entries())
    if (stage.sees(x, y, 100, 120))
      drawPuff(stage, x, y + 34, 0, i * 3, {
        scale: 1.9,
        alpha,
        depth: LYING + 0.0035,
        clear: true,
      });
}
/** As far in as the warning's own edge has come (ascendant-snoozaku-art.ts). */
export function tideWarning(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w);
  banks(stage, 18 + u * 130, smooth(u * 6));
  corners(stage, 6 + u * 130, smooth(u * 6));
}
/** The folds of the sea itself, slow curves drifting over the white. */
function swells(stage: Stage, age: number, over: number, awake?: Awake) {
  const g = stage.fx.floorSolid;
  for (let i = 0; i < (stage.low ? 14 : 34); i++) {
    const s = 300 + i * 5,
      x = hash(s) * 1600 + 40 * age,
      y = hash(s + 1) * 900,
      r = 26 + 46 * hash(s + 2);
    if (awake && Math.hypot(x - awake.x, y - awake.y) < R + r + 20) continue;
    g.lineStyle(5, DREAM.cloud[1], 0.75 * over)
      .beginPath()
      .arc(x, y, r, Math.PI * 1.08, Math.PI * (1.6 + 0.3 * hash(s + 3)), false)
      .strokePath();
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
    over = smooth(age / 0.12) * (1 - smooth((age - 0.4) / 0.7));
  banks(
    stage,
    mix(148, 300, easeOut(age / 0.3)),
    1 - smooth((age - 0.1) / 0.3),
    awake,
  );
  shade(
    stage,
    { ...(awake ?? { x: 800, y: 450 }), radius: awake ? R : 0.5 },
    DREAM.cloud[2],
    0.86 * over,
  );
  for (let i = 0; i < ROWS * ACROSS; i++) {
    if (stage.low && i % 2) continue;
    const row = Math.floor(i / ACROSS),
      s = i * 7,
      x = ((i % ACROSS) + 0.2 + 0.7 * hash(s)) * (1600 / ACROSS),
      y = (row + 0.35 + 0.6 * hash(s + 1)) * (900 / ROWS),
      size = 0.7 + 1.5 * hash(s + 2) ** 2,
      grown = easeOut(age / 0.25);
    if (!stage.sees(x, y, 90, 110)) continue;
    if (awake && Math.hypot(x - awake.x, y - awake.y) < R + 45 * size) continue;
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
  const g = stage.fx.floorSolid;
  g.fillStyle(DREAM.gold[3], 0.4 * over)
    .fillCircle(awake.x, awake.y, R)
    .lineStyle(5, DREAM.gold[2], over)
    .strokeCircle(awake.x, awake.y, R);
}
