// Cragmuff's own moments: tufts of stone wool knocked off it, its footing
// lost, the roar into a new chapter, and its fall.
import { CRAGMUFF_FEET } from "../../boss-cragmuff";
import { drawCracks, fracture } from "../kit/court";
import type { Moment, MomentKind } from "../kit/moments";
import { clamp, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { CAIRN_STANDS, drawCairn, drawPlatesLift } from "./armor";
import { breakLook, drawPuffs, drawShock } from "./rock";

export const MOMENT_LIFE: Record<MomentKind, number> = {
  chapter: 1.7,
  hurt: 0.9,
  stagger: 1.3,
  beaten: 3.4,
};
/** Its fleece's stone, paler than the court's. */
const WOOL = 0xd9d2c2;
const GRAVITY = 700;

/** Bits knocked off it, falling to the floor from `high`, lying, then gone. */
function shed(
  stage: Stage,
  m: Moment,
  count: number,
  high: number,
  power: number,
  scale: number,
  tint: number,
) {
  for (let i = 0; i < count; i++) {
    const s = m.seed + i * 7,
      a = hash(s) * TAU,
      up = (90 + 150 * hash(s + 2)) * power,
      lands = (up + Math.sqrt(up * up + 2 * GRAVITY * high)) / GRAVITY,
      t = Math.min(m.age, lands),
      far = 22 + (50 + 110 * hash(s + 1)) * power * t,
      alpha = 1 - clamp((m.age - lands - 0.15) / 0.4);
    if (alpha <= 0) continue;
    stage.put(
      `chunk-${i % 6}`,
      m.x + Math.cos(a) * far,
      m.y + CRAGMUFF_FEET * 0.7 + Math.sin(a) * far * 0.7,
      Math.max(0, high + up * t - (GRAVITY / 2) * t * t),
      {
        scale: scale * (0.7 + 0.6 * hash(s + 3)),
        turn: (hash(s + 4) - 0.5) * 12 * t,
        alpha,
        tint,
      },
    );
  }
}

/** Its plates lock again now: the roar's one beat (s). */
const LOCKED = 0.62;
/**
 * The roar: the floor cracks from under it as its armor lifts off and hangs
 * round it, then every plate locks again and the blow of it rolls out.
 */
function chapter(stage: Stage, m: Moment, y: number) {
  const { age, seed } = m;
  const { cracks } = fracture(m.x, y, 250, stage.low ? 8 : 12, 12, seed),
    look = breakLook(
      stage.chapter,
      1 - smooth((age - 1.15) / 0.5),
      Math.max(0, age - LOCKED),
    );
  drawCracks(stage.fx.floorSolid, cracks, smooth(age / 0.55), look);
  // Where they meet, under its hooves.
  stage.fx.floorSolid
    .fillStyle(look.dark, 0.95 * look.alpha * smooth(age / 0.1))
    .fillCircle(m.x, y, 25);
  // Held still, it is seen with its armor off.
  drawPlatesLift(stage, { x: m.x, y }, age, stage.calm ? 9 : LOCKED, seed);
  if (age < LOCKED) return;
  drawShock(stage, m.x, y, 250, age - LOCKED);
  drawPuffs(stage, m.x, y, 215, stage.low ? 5 : 14, age - LOCKED, 1.1, seed);
}

export function drawMoment(stage: Stage, m: Moment) {
  const y = m.y + CRAGMUFF_FEET * 0.7,
    { low } = stage;
  if (m.kind === "chapter") chapter(stage, m, y);
  else if (m.kind === "hurt") shed(stage, m, low ? 2 : 5, 105, 1, 0.26, WOOL);
  else if (m.kind === "stagger") {
    shed(stage, m, low ? 4 : 10, 90, 1.1, 0.42, 0xffffff);
    drawPuffs(stage, m.x, y, 105, low ? 4 : 10, m.age, 1, m.seed);
  } else {
    // It comes down in its own dust, and its armor piles up before it.
    drawPuffs(stage, m.x, y, 100, low ? 4 : 8, m.age, 1.1, m.seed);
    drawCairn(
      stage,
      m,
      stage.calm ? CAIRN_STANDS : m.age - 0.25,
      smooth((MOMENT_LIFE.beaten - m.age) / 0.4),
      m.seed,
    );
  }
}
