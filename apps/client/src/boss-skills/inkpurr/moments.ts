// Inkpurr's own moments: ink knocked off it, a copy that bursts, the moon
// that shows the real one, the anger of a new chapter, and its last pool.
import { play } from "../kit/calm";
import type { Moment, MomentKind } from "../kit/moments";
import { clamp, easeOut, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { before, behind, type Bodies, type Popped } from "./bodies";
import {
  big,
  drawDrops,
  drawGather,
  drawLick,
  drawMoon,
  drawPool,
  FOOT,
  nth,
  throwDrops,
} from "./ink";
import { INK } from "./palette";

export const MOMENT_LIFE: Record<MomentKind, number> = {
  chapter: 1.8,
  hurt: 0.7,
  stagger: 1,
  beaten: 2.6,
};

/** A copy goes: nothing but ink, back in the floor. */
function drawPop(stage: Stage, p: Popped) {
  if (!stage.sees(p.x, p.y, 110, 160)) return;
  const y = p.y + FOOT;
  drawPool(
    stage,
    p.x,
    y,
    mix(0.4, 0.8, easeOut(p.age / 0.25)),
    1 - smooth((p.age - 0.4) / 0.6),
    p.seed,
  );
  for (let i = 0; i < 3; i++)
    drawLick(
      stage,
      p.x + (i - 1) * 30,
      y + (i % 2 ? 9 : -4),
      (p.age - i * 0.03) / 0.45,
      p.seed + i,
      {
        scale: 0.85,
      },
    );
  drawDrops(
    stage,
    throwDrops(p.x, y, 34, stage.low ? 5 : 11, 1.1, p.seed),
    p.age,
    p.found ? INK.gold : undefined,
  );
}
/** The real one, found: the moon comes up in the ink under it. */
function drawFound(stage: Stage, found: NonNullable<Bodies["found"]>) {
  const { age, x } = found,
    y = found.y + FOOT,
    left = 1 - smooth((age - 0.9) / 0.6);
  drawPool(stage, x, y, mix(0.6, 1.45, easeOut(age / 0.3)), left);
  drawMoon(
    stage,
    x,
    y + 4,
    mix(1.2, 2.1, easeOut(age / 0.35)),
    age * 2.2,
    left,
  );
  drawDrops(
    stage,
    throwDrops(x, y, 60, stage.low ? 6 : 14, 1.2, 55),
    age,
    INK.gold,
  );
}
/** All the yard's ink runs to it, and leaps. */
function chapter(stage: Stage, m: Moment, splits: boolean) {
  const y = m.y + FOOT,
    held = 0.6,
    out = m.age - held;
  drawPool(
    stage,
    m.x,
    y,
    mix(0.5, stage.low ? 1 : 1.28, easeOut(m.age / held)),
    smooth(m.age / 0.12) * (1 - smooth((out - 0.5) / 0.6)),
  );
  if (out < 0) {
    drawGather(stage, m.x, y, 320, smooth(m.age / 0.1), m.seed);
    return;
  }
  const u = out / 0.6;
  // When it splits with the new chapter, that is its leap.
  if (u < 1 && !splits)
    for (const [half, depth] of [
      ["far", behind(stage, m.y)],
      ["near", before(stage, m.y)],
    ] as const)
      stage.put(`well-${half}-${1 + nth(easeOut(u), 5)}`, m.x, y, 0, {
        scale: (stage.low ? 0.82 : 0.94) * big(stage),
        alpha: smooth(u / 0.1) * (1 - smooth((u - 0.7) / 0.3)),
        depth,
      });
  drawDrops(
    stage,
    throwDrops(m.x, y, 60, stage.low ? 9 : 22, 1.6, m.seed),
    out,
  );
}
/** When the cat is low enough for the moon to show (s). */
const MOONRISE = 0.85;
/** Beaten: it is a pool again, with the whole moon in it, and then the floor. */
function beaten(stage: Stage, m: Moment) {
  const y = m.y + FOOT,
    left = 1 - smooth((m.age - 1.7) / 0.9);
  drawPool(
    stage,
    m.x,
    y,
    mix(0.6, 1.7, easeOut(m.age / 0.9)),
    smooth(m.age / 0.2) * left,
  );
  // The moon off its tail comes to rest in the ink before it, clear of what
  // is still going under.
  const rises = (m.age - MOONRISE) / 0.7;
  drawMoon(stage, m.x, y + 58, 0.95, rises, smooth(rises / 0.6) * left);
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) / 6) * TAU;
    drawLick(
      stage,
      m.x + Math.cos(a) * 78,
      y + Math.sin(a) * 52,
      (m.age - 0.04 * i) / 0.55,
      m.seed + i,
      { scale: 0.8 },
    );
  }
  drawDrops(
    stage,
    throwDrops(m.x, y, 50, stage.low ? 7 : 16, 1.3, m.seed),
    m.age,
    INK.gold,
  );
}
export function drawMoment(stage: Stage, m: Moment, bodies: Bodies) {
  if (m.kind === "chapter") chapter(stage, m, !!bodies.split);
  else if (m.kind === "beaten") beaten(stage, m);
  else {
    const big = m.kind === "stagger";
    drawDrops(
      stage,
      throwDrops(
        m.x,
        m.y + FOOT,
        40,
        (big ? 12 : 5) >> (stage.low ? 1 : 0),
        big ? 1.2 : 0.8,
        m.seed,
      ),
      m.age,
    );
    if (big)
      drawPool(
        stage,
        m.x,
        m.y + FOOT,
        mix(0.5, 1.1, easeOut(m.age / 0.3)),
        1 - clamp(m.age),
      );
  }
}
export function drawBodies(stage: Stage, bodies: Bodies) {
  for (const p of bodies.popped) play(stage, p, 1, 0.2, drawPop);
  if (bodies.found) play(stage, bodies.found, 1.5, 0.5, drawFound);
}
