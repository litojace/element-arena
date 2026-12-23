// The twins' own moments: a high five for a new chapter, sparks knocked off
// them, and a flat battery with its springs out when one goes down.
import type { Moment, MomentKind } from "../kit/moments";
import { clamp, easeOut, mix, smooth, TAU } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { flight, thrownRound } from "../kit/thrown";
import { drawSparks, drawStar } from "./current";
import { STORM } from "./palette";
import { CHEST, isBlue, isFirst, TWIN_FEET, twinAt } from "./twins";

export const MOMENT_LIFE: Record<MomentKind, number> = {
  chapter: 1.7,
  hurt: 0.5,
  stagger: 1.2,
  beaten: 2.6,
};
/** When the two hands meet, and how long they stay (s). */
const SLAP = 0.42,
  STAYS = 1.1;

function chapter(stage: Stage, m: Moment) {
  if (!isFirst(stage)) return;
  const [a, b] = (stage.state.raid!.twins ?? []).map((t) =>
    twinAt(stage, t.id),
  );
  if (!a || !b) return;
  const x = (a.x + b.x) / 2,
    y = (a.y + b.y) / 2 + TWIN_FEET,
    k = clamp(m.age / SLAP),
    since = m.age - SLAP,
    // Drawn back first, then in; a little give as they meet.
    apart =
      since < 0
        ? mix(150, 24, k ** 3) + 40 * Math.sin(k * Math.PI)
        : 24 + 7 * Math.sin(clamp(since / 0.16) * Math.PI),
    show = smooth(m.age / 0.14) * (1 - smooth((m.age - STAYS) / 0.4)),
    up = 66 + 10 * Math.sin(k * Math.PI),
    // Gold on the side Fizz is on.
    right = a.x > b.x ? 1 : -1;
  for (const side of [-1, 1])
    stage.put(side === right ? "hand-0" : "hand-1", x + side * apart, y, up, {
      scale: 1.15,
      flip: side > 0,
      turn: side * mix(0.5, 0.06, k),
      alpha: show,
    });
  if (since <= 0) return;
  const spark = 1 - smooth((since - 0.08) / 0.32);
  if (spark > 0.01)
    drawStar(
      stage.fx.solid,
      x,
      y - up - 8,
      mix(26, 74, easeOut(since / 0.14)),
      spark,
    );
  drawSparks(
    stage,
    thrownRound(x, y, 16, stage.low ? 8 : 18, [130, 360], [120, 340], m.seed),
    since,
    0.95,
    "both",
    up,
  );
}
function beaten(stage: Stage, m: Moment) {
  const x = m.x,
    y = m.y + TWIN_FEET,
    left = 1 - smooth((m.age - 2) / 0.55),
    [cell, ...springs] = thrownRound(
      x,
      y,
      26,
      stage.low ? 3 : 5,
      [60, 150],
      [210, 330],
      m.seed,
    );
  for (const [i, t] of springs.entries()) {
    const now = flight(t, m.age);
    stage.put(now.landed ? "spring-0" : "spring-1", now.x, now.y, now.up, {
      scale: 0.85 + 0.1 * (i % 3),
      turn: now.still ? 1.4 : now.turn,
      alpha: left,
    });
  }
  // The flat battery drops out and lies there.
  const now = flight(cell, m.age);
  stage.put("battery-2", now.x, now.y, now.up + 8, {
    scale: 0.92,
    turn: mix(0, TAU / 4 + 0.16, clamp(m.age / 0.7)),
    tint: 0x8390a8,
    alpha: left,
    depth: now.still ? LYING + 0.004 : undefined,
  });
  // One last curl of smoke from it.
  const smoke = m.age - 0.75;
  if (smoke > 0 && !stage.calm) {
    const g = stage.fx.solid,
      points = Array.from({ length: 12 }, (_, i) => {
        const h = i * 6 * smooth(smoke / 0.5);
        return {
          x: now.x + Math.sin(i * 0.62 - smoke * 3) * (2 + i * 0.8),
          y: now.y - 10 - h - smoke * 10,
        };
      }),
      show = smooth(smoke / 0.3) * (1 - smooth((smoke - 0.7) / 0.7));
    g.lineStyle(7, STORM.rubber[2], 0.5 * show).strokePoints(points);
    g.lineStyle(3, STORM.dust, 0.75 * show).strokePoints(points);
  }
  drawSparks(
    stage,
    thrownRound(
      x,
      y,
      30,
      stage.low ? 6 : 14,
      [90, 260],
      [120, 300],
      m.seed + 9,
    ),
    m.age,
    0.8,
    isBlue(stage),
    CHEST,
  );
}
export function drawMoment(stage: Stage, m: Moment) {
  if (m.kind === "chapter") return chapter(stage, m);
  if (m.kind === "beaten") return beaten(stage, m);
  drawSparks(
    stage,
    thrownRound(
      m.x,
      m.y + TWIN_FEET,
      24,
      m.kind === "hurt" ? 3 : stage.low ? 5 : 10,
      [80, 220],
      [70, 210],
      m.seed,
    ),
    m.age,
    MOMENT_LIFE.hurt,
    isBlue(stage),
    CHEST,
  );
}
