// Shared Meteor: a boulder veined with magma gathers over its mark, lighting
// the floor more the nearer it is, then drops. Shared or not, it splits: a
// geode, its amber open to the sky.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { AFTERMATH, clearsAt, leftOf } from "../kit/aftermath";
import { fracture, type Fracture } from "../kit/court";
import type { Landing } from "../kit/landings";
import { blend, clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound, type Throw } from "../kit/thrown";
import {
  breakLight,
  COLD,
  drawBroken,
  drawPuffs,
  drawRim,
  drawShock,
  drawStones,
} from "./rock";

export const METEOR_LIFE = AFTERMATH;
/** It gathers overhead, hangs there, then falls (s). */
const FORMS = 1.05,
  FALLS = 0.45,
  HIGH = 290;

export function meteorWarning(stage: Stage, w: RaidWarning) {
  const left = w.at - stage.time;
  if (left <= 0 || left > FORMS + FALLS) return;
  const formed = smooth((FORMS + FALLS - left) / FORMS),
    fall = clamp(1 - left / FALLS),
    near = fall ** 2,
    up = HIGH * (1 - fall ** 3) + 26,
    { fx } = stage;
  fx.floorSolid
    .fillStyle(0x1c0f08, 0.42 * formed)
    .fillEllipse(w.x, w.y, mix(70, 130, near), mix(40, 80, near));
  // Its light on the floor says how near it is: a warning, whole on Low too.
  fx.essential(() =>
    stage.glow(
      w.x,
      w.y,
      w.radius * mix(0.5, 1, near),
      0xffa040,
      mix(0.3, 0.8, near) * formed,
      true,
    ),
  );
  // Fire drawn out behind it as it drops.
  if (fall > 0)
    for (const [wide, long, color, alpha] of [
      [40, 170, 0xe2571c, 0.5],
      [27, 125, 0xff9a2e, 0.7],
      [13, 80, 0xffe6a0, 0.85],
    ])
      fx.solid.fillStyle(color, alpha * near).fillPoints(
        [
          { x: w.x - wide, y: w.y - up - 6 },
          { x: w.x - wide * 0.5, y: w.y - up - long * near * 0.55 },
          { x: w.x + 5, y: w.y - up - long * near },
          { x: w.x + wide * 0.6, y: w.y - up - long * near * 0.5 },
          { x: w.x + wide, y: w.y - up - 6 },
        ],
        true,
      );
  stage.put(`meteor-${Math.floor(stage.time * 7 + w.id) % 6}`, w.x, w.y, up, {
    scale: 0.92 * (0.4 + 0.6 * formed),
    alpha: formed,
  });
}
interface Landed {
  floor: Fracture;
  stones: Throw[];
}
export function drawMeteor(stage: Stage, hit: Landing<Landed>) {
  const { cast, age, kept } = hit,
    { x, y, radius } = cast,
    { low, fx } = stage,
    seed = cast.id * 17;
  kept.floor ??= fracture(x, y, radius, low ? 7 : 10, 13, seed);
  kept.stones ??= thrownRound(
    x,
    y,
    radius * 0.4,
    low ? 4 : fx.lavish ? 11 : 6,
    [70, 170],
    [240, 440],
    seed,
  );
  const clears = clearsAt(hit, stage.state),
    fade = leftOf(age, clears);
  drawBroken(stage, kept.floor, smooth(age / 0.07), fade, age);
  drawShock(stage, x, y, radius, age);
  drawRim(stage, x, y, radius, age, 18);
  const light = breakLight(age, 0.4);
  if (light > 0.02)
    stage.glow(x, y, radius * (low ? 0.6 : 0.95), 0xffb050, 0.8 * light, true);
  // The two halves fall open, rock on their backs, and lie there.
  for (const side of [-1, 1]) {
    const far = mix(18, 58, easeOut(age / 0.3)),
      hop = Math.max(0, Math.sin((age / 0.3) * Math.PI)) * 20,
      rocking = Math.sin(age * 17) * 0.12 * smooth((0.6 - age) / 0.5);
    stage.put(
      `geode-${side < 0 ? 0 : 1}`,
      x + side * far,
      y + 16 + 8 * hash(seed + side),
      age < 0.3 ? hop : 0,
      {
        scale: 0.86,
        turn: side * 0.12 + rocking,
        tall: 1 - 0.5 * (1 - fade),
        alpha: fade,
        tint: blend(0xffffff, COLD, 0.8 * smooth((age - 0.35) / 0.3)),
      },
    );
  }
  drawStones(stage, kept.stones, age, clears + 0.35, 0.8);
  drawPuffs(stage, x, y, radius * 0.82, low ? 3 : 9, age, 0.95, seed);
}
