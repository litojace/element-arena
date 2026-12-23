// The Ascendant's Dream Tide: a sea of cloud rolls in from every edge and
// over the deck. Only the pad that stays awake is left, lit, in a clearing.
import {
  ASCENDANT_SNOOZAKU,
  SOMNARA,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { TIDE_AWAKE_COLOR } from "../../ascendant-snoozaku-art";
import type { Landing } from "../kit/landings";
import { easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { drawMass, drawPuff, type Round, shade } from "./clouds";
import { DREAM } from "./palette";

export const TIDE_LIFE = 1.3;
/** How far round itself a pad keeps the tide off (px). */
const R = ASCENDANT_SNOOZAKU.tide.radius;
/** How much of the deck's own color the sea leaves: its runes stay readable. */
const WASH = 0.48;
/** The swells of the sea as it covers the deck: so many rows, so many in each. */
const ROWS = 4,
  ACROSS = 6;

/** A place on the edge of a box, `along` px round it from its top left. */
function onEdge(along: number, wide: number, tall: number): [number, number] {
  if (along < wide) return [along, 0];
  if (along < wide + tall) return [wide, along - wide];
  if (along < 2 * wide + tall) return [2 * wide + tall - along, tall];
  return [0, 2 * (wide + tall) - along];
}
/** Whether something `size` across would reach the pad that stays awake. */
const nearPad = (awake: Awake, x: number, y: number, size: number) =>
  Math.hypot(x - awake.x, y - awake.y) < R + size;
/**
 * The bank that rolls in, `inset` px in: heads of every size, each into the
 * next, so it is one cloud. Its outer side lies out toward the court's edge.
 */
function bank(stage: Stage, inset: number, alpha: number, awake?: Awake) {
  const wide = 1600 - 2 * inset,
    tall = 900 - 2 * inset,
    round = 2 * (wide + tall),
    heads: Round[] = [];
  for (let along = 0, i = 0; along < round; i++) {
    const s = i * 3 + 500,
      radius = 19 + 27 * hash(s) ** 1.6,
      [ex, ey] = onEdge(along, wide, tall),
      // The big ones hang back, so all of them end on the same line.
      back = radius - 18,
      x = inset + ex + (ex <= 0 ? -back : ex >= wide ? back : 0),
      y = inset + ey + (ey <= 0 ? -back : ey >= tall ? back : 0);
    along += radius * (0.95 + 0.35 * hash(s + 1));
    if (awake && nearPad(awake, x, y, radius)) continue;
    if (stage.sees(x, y, 60, 60))
      heads.push({
        x,
        y,
        radius: radius * (1 + 0.04 * Math.sin(stage.sway * 2.4 + i)),
      });
  }
  drawMass(stage, heads, alpha);
}
/** As far in as the warning's own edge has come (ascendant-snoozaku-art.ts). */
export function tideWarning(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w);
  bank(stage, 18 + u * 130, smooth(u * 6));
}
/** The folds of the sea itself, slow curves drifting over the white. */
function swells(stage: Stage, age: number, over: number, awake?: Awake) {
  const g = stage.fx.floorSolid;
  for (let i = 0; i < (stage.low ? 14 : 34); i++) {
    const s = 300 + i * 5,
      x = hash(s) * 1600 + 40 * age,
      y = hash(s + 1) * 900,
      r = 26 + 46 * hash(s + 2);
    if (awake && nearPad(awake, x, y, r + 20)) continue;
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
    { pads } = ASCENDANT_SNOOZAKU,
    over = smooth(age / 0.24) * (1 - smooth((age - 0.4) / 0.7));
  // Carried on inward and thinning as the sea comes up behind it.
  bank(stage, mix(148, 230, easeOut(age / 0.3)), 1 - smooth(age / 0.2), awake);
  shade(
    stage,
    { ...(awake ?? { x: 800, y: 450 }), radius: awake ? R : 0.5 },
    DREAM.cloud[2],
    WASH * over,
  );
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
    if (
      pads.some(
        (p) => Math.hypot(p.x - x, p.y - y) < SOMNARA.padRadius + 42 * size,
      )
    )
      continue;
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
