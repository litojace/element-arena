// The Ascendant's Dream Tide: a sea of cloud rolls in from every edge and
// over the deck. Only the pad that stays awake is left, lit, in a clearing.
import {
  ASCENDANT_SNOOZAKU,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { TIDE_AWAKE_COLOR } from "../../ascendant-snoozaku-art";
import type { Landing } from "../kit/landings";
import { easeOut, hash, smooth, TAU } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { drawPuff, shade } from "./clouds";
import { DREAM } from "./palette";
import { offRunes } from "./runes";

export const TIDE_LIFE = 1.3;
/** How far round itself a pad keeps the tide off (px). */
const R = ASCENDANT_SNOOZAKU.tide.radius;
/** How much of the deck's own color the sea leaves: its runes stay readable. */
const WASH = 0.48;
/** The swells of the sea as it covers the deck: so many rows, so many in each. */
const ROWS = 4,
  ACROSS = 6;

/** Whether something `size` across would reach the pad that stays awake. */
const nearPad = (awake: Awake, x: number, y: number, size: number) =>
  Math.hypot(x - awake.x, y - awake.y) < R + size;
/** The bank as painted: how long a stretch of it is, and how wide. */
const STRETCH = { along: 480, down: 400 },
  BANK = 104,
  /** The cloud heaped over each corner, beside the bank's own size. */
  CORNER = 1.75,
  /** Stretches reach this far into each other, or a hair of floor shows. */
  JOINT = 1.5;
/**
 * How big the bank is of its painted size, and how many stretches run along
 * and down the court. It fills its whole box, so a Low phone's is slimmer.
 */
const FULL = { size: 0.72, along: 4, down: 3 },
  SLIM = { size: 0.46, along: 6, down: 4 };
/**
 * The bank that rolls in, its inner side `inset` px from the court's edge: one
 * cloud all the way round, squeezed as the ring of it gets shorter. Its
 * stretches meet and never lie on each other, so it fades as one picture.
 */
function bank(stage: Stage, inset: number, alpha: number) {
  const { size, along, down } = stage.low ? SLIM : FULL,
    lie = { alpha, depth: LYING + 0.02 },
    middle = inset - (BANK * size) / 2,
    long = (1600 - 2 * middle) / along,
    tall = (900 - 2 * middle) / down,
    wide = (long + JOINT) / STRETCH.along,
    deep = (tall + JOINT) / STRETCH.down,
    bob = size * (1 + 0.03 * Math.sin(stage.sway * 2.4));
  for (const y of [middle, 900 - middle])
    for (let i = 0; i < along; i++) {
      const x = middle + i * long;
      if (stage.sees(x + long / 2, y, long / 2, BANK))
        stage.put("bank-along-0", x, y, 0, {
          ...lie,
          scale: wide,
          tall: bob / wide,
        });
    }
  for (const x of [middle, 1600 - middle]) {
    for (let i = 0; i < down; i++) {
      const y = middle + i * tall;
      if (stage.sees(x, y + tall / 2, BANK, tall / 2))
        stage.put("bank-down-0", x, y, 0, {
          ...lie,
          scale: size,
          tall: deep / size,
        });
    }
    // One cloud heaped over each corner, where the two run into each other.
    for (const y of [middle, 900 - middle])
      if (stage.sees(x, y, 90, 90))
        drawPuff(stage, x, y + 44 * size, 0, x + y, {
          ...lie,
          depth: LYING + 0.021,
          scale: CORNER * size,
        });
  }
}
/** As far in as the warning's own edge has come (ascendant-snoozaku-art.ts). */
export function tideWarning(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w);
  bank(stage, 36 + u * 130, smooth(u * 6));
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
  // It has arrived: it thins out where it stands as the sea comes up.
  bank(stage, 166, 1 - smooth(age / 0.24));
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
  const g = stage.fx.floorSolid;
  g.fillStyle(DREAM.gold[3], 0.4 * over)
    .fillCircle(awake.x, awake.y, R)
    .lineStyle(5, DREAM.gold[2], over)
    .strokeCircle(awake.x, awake.y, R);
}
