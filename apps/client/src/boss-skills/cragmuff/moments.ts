// Cragmuff's own moments: tufts of stone wool knocked off it, its footing
// lost, the roar into a new chapter, and its fall.
import { CRAGMUFF_FEET } from "../../boss-cragmuff";
import { fracture } from "../kit/court";
import type { Moment, MomentKind } from "../kit/moments";
import { clamp, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { drawBroken, drawPuffs, drawShock } from "./rock";

export const MOMENT_LIFE: Record<MomentKind, number> = {
  chapter: 1.7,
  hurt: 0.9,
  stagger: 1.3,
  beaten: 2.2,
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

/**
 * The roar: the floor cracks from under it and heat runs out along the
 * cracks, stones lift and hang as it holds its breath, then all let go.
 */
function chapter(stage: Stage, m: Moment, y: number) {
  const { age, seed } = m,
    held = 0.62,
    fade = 1 - smooth((age - 1.15) / 0.5);
  drawBroken(
    stage,
    fracture(m.x, y, 250, stage.low ? 8 : 12, 12, seed),
    smooth(age / 0.55),
    fade,
    Math.max(0, age - held),
  );
  const stones = stage.low ? 5 : 14;
  for (let i = 0; i < stones; i++) {
    const s = seed + i * 11,
      a = ((i + hash(s)) / stones) * TAU,
      far = 90 + 140 * hash(s + 1),
      top = 26 + 60 * hash(s + 2),
      since = age - held - 0.06 * hash(s + 3),
      up =
        since < 0
          ? top * smooth((age - 0.1 * hash(s + 4)) / 0.4)
          : Math.max(0, top - 450 * since * since);
    stage.put(
      `chunk-${i % 6}`,
      m.x + Math.cos(a) * far,
      y + Math.sin(a) * far * 0.8,
      up,
      {
        scale: 0.4 + 0.45 * hash(s + 5),
        turn: i + age * 1.5,
        alpha: smooth(age / 0.12) * fade,
      },
    );
  }
  if (age < held) return;
  drawShock(stage, m.x, y, 250, age - held);
  drawPuffs(stage, m.x, y, 215, stage.low ? 5 : 14, age - held, 1.1, seed);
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
    // It comes down: dust in two rolls, and the stone it wore.
    shed(stage, m, low ? 7 : 18, 110, 1.3, 0.55, WOOL);
    drawPuffs(stage, m.x, y, 100, low ? 5 : 11, m.age, 1.35, m.seed);
    drawPuffs(stage, m.x, y, 180, low ? 0 : 12, m.age - 0.22, 1.1, m.seed + 40);
  }
}
