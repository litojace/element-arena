// Falling Debris: grit first, then a block off the arena's roof. Its shadow
// gathers under it, it lands on one corner, breaks the whole circle, tips
// over and lies there whole.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { AFTERMATH, clearsAt, leftOf } from "../kit/aftermath";
import { fracture, type Fracture } from "../kit/court";
import type { Landing } from "../kit/landings";
import { blend, clamp, easeOut, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound, type Throw } from "../kit/thrown";
import {
  COLD,
  drawBillow,
  drawBroken,
  drawRim,
  drawShock,
  drawStones,
} from "./rock";

export const DEBRIS_LIFE = AFTERMATH;
/** How long the block is seen falling (s), and from how high (px). */
const FALLS = 0.42,
  HIGH = 560;
/** The boss's bar and the words under it, down from the top of the view (px). */
const BAR = 70;
const sizeOf = (radius: number) => (radius / 95) ** 0.7;

export function debrisWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1.45,
    left = w.at - stage.time,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start));
  if (left <= 0) return;
  const size = sizeOf(w.radius);
  stage.fx.floorSolid
    .fillStyle(0x1c0f08, 0.16 + 0.3 * u * u)
    .fillEllipse(w.x, w.y, 104 * size * (0.35 + 0.65 * u), 60 * size * u);
  // Pebbles come loose before it does.
  if (stage.fx.lavish)
    for (let i = 0; i < 5; i++) {
      const s = w.id * 11 + i * 7,
        fallen = (stage.time - start - 0.25 - 0.15 * i) / 0.5;
      if (fallen < 0 || fallen > 1.5) continue;
      const a = hash(s) * TAU,
        r = w.radius * 0.6 * hash(s + 1);
      stage.put(
        `chunk-${i}`,
        w.x + Math.cos(a) * r,
        w.y + Math.sin(a) * r,
        Math.max(0, 1 - fallen * fallen) * HIGH * 0.7,
        {
          scale: 0.24 + 0.16 * hash(s + 2),
          turn: fallen * 5,
          alpha: smooth(fallen / 0.2) * smooth((1.5 - fallen) / 0.4),
        },
      );
    }
  const fall = 1 - left / FALLS,
    up = (1 - fall * fall) * HIGH;
  if (fall > 0)
    stage.put(`block-${w.id % 3}`, w.x, w.y, up, {
      scale: size,
      turn: (1 - fall) * (w.id % 2 ? 0.9 : -0.9),
      // Clear of the boss's bar before it is seen: half a block behind the
      // bar would read as a picture cut in two.
      alpha: Math.max(
        smooth((w.y - up - 80 * size - stage.top - BAR) / 60),
        smooth((fall - 0.75) / 0.2),
      ),
    });
}
interface Fallen {
  floor: Fracture;
  stones: Throw[];
}
export function drawDebris(stage: Stage, hit: Landing<Fallen>) {
  const { cast, age, kept } = hit,
    { x, y, radius } = cast,
    { low } = stage,
    seed = cast.id * 17,
    size = sizeOf(radius);
  kept.floor ??= fracture(x, y, radius, low ? 6 : 8, 10, seed);
  kept.stones ??= thrownRound(
    x,
    y,
    radius * 0.4,
    low ? 3 : 7,
    [50, 130],
    [170, 330],
    seed,
  );
  const clears = clearsAt(hit, stage.state),
    fade = leftOf(age, clears);
  drawBroken(stage, kept.floor, smooth(age / 0.07), fade, age);
  drawShock(stage, x, y, radius, age);
  drawRim(stage, x, y, radius, age, 16);
  // It tips off its corner toward the back of what it hit, rocks once and
  // lies there, dull and still: behind whoever stands in the middle.
  const tips = easeOut((age - 0.04) / 0.2),
    side = cast.id % 2 ? 1 : -1,
    bx = x + side * radius * 0.42 * tips,
    by = y - 14 - radius * 0.3 * tips;
  stage.fx.floorSolid
    .fillStyle(0x1c0f08, 0.36 * fade)
    .fillEllipse(bx + 7, by + 6, 88 * size, 44 * size);
  stage.put(`block-${cast.id % 3}`, bx, by, 12 * Math.sin(tips * Math.PI), {
    scale: size,
    turn:
      side * 0.5 * Math.sin(tips * Math.PI) +
      Math.sin(age * 22) * 0.08 * smooth((0.5 - age) / 0.3) * tips,
    tall: 1 - 0.55 * (1 - fade),
    alpha: fade,
    tint: blend(0xffffff, COLD, smooth((age - 0.2) / 0.3)),
  });
  drawStones(stage, kept.stones, age, clears + 0.35, 0.75);
  // Its weight squeezes the dust out from under it, to both sides.
  for (const side of [0, 1])
    drawBillow(
      stage,
      x + (side ? -46 : 46) * size,
      y + 4,
      side * Math.PI,
      age,
      0.7,
      low ? 0.6 : 0.8,
      seed + side,
      { under: true },
    );
}
