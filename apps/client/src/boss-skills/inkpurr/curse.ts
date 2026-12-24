// The Curse: a small ghost of ink floats out of every body alike, they meet
// over the raider, and stamp a paw on the floor.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, mix, overshoot, smooth, TAU } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { type Body, gemOf } from "./bodies";
import { drawDrops, FOOT, drawLick, drawRound, throwDrops } from "./ink";

export const CURSE_LIFE = 1.4;
/** Where the ghosts meet: beside the raider's head, clear of its name (px). */
const BESIDE = 62,
  OVER = 58;
/** The share of the wind-up they take to get there. */
const FLIES = 0.62;
/** Half as wide as the print is, as painted (px). */
const PRINT = 33;

const ghost = (time: number, i = 0) => `ghost-${Math.floor(time * 7 + i) % 3}`;

export function curseWarning(
  stage: Stage,
  w: RaidWarning,
  bodies: readonly Body[],
) {
  const target = stage.state.players.find((p) => p.id === w.targetId),
    to = target && target.hp > 0 ? target : w,
    start = w.startedAt ?? w.at - 1,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start)),
    k = smooth(u / FLIES);
  if (k < 1)
    for (const [i, b] of bodies.entries()) {
      const gem = gemOf(stage, b),
        x = mix(gem.x, to.x + BESIDE, k),
        y = mix(b.y, to.y, k) + FOOT;
      if (stage.sees(x, y, 60, 160))
        stage.put(
          ghost(stage.sway, i),
          x,
          y,
          mix(b.y + FOOT - gem.y, OVER, k) + 34 * Math.sin(k * Math.PI),
          {
            scale: mix(0.5, 0.95, k),
            alpha: smooth(u / 0.1) * 0.95,
            flip: to.x < b.x,
            clear: true,
          },
        );
    }
  else {
    // Together: it swells, looks down, and drops at the last moment.
    const v = (u - FLIES) / (1 - FLIES),
      fall = smooth((v - 0.72) / 0.28);
    stage.put(
      ghost(stage.sway),
      to.x + BESIDE * (1 - fall),
      to.y + 22,
      mix(OVER, 26, fall ** 2) + 4 * Math.sin(stage.sway * 7) * (1 - fall),
      {
        scale: mix(0.95, 1.3, overshoot(v / 0.4)),
        tall: 1 + 0.25 * fall,
        clear: true,
        alpha: 0.95,
      },
    );
  }
}
export function drawCurse(stage: Stage, hit: Landing<{ drops: DropList }>) {
  const { cast, age } = hit,
    { x, y, radius } = cast,
    left = leftOf(age, clearsAt(hit, stage.state));
  drawRound(stage, x, y, radius, age, 0.55);
  // One great wet print, as wide as the curse reaches.
  stage.put("print-0", x, y + 6, 0, {
    scale: ((radius - 8) / PRINT) * mix(0.7, 1, overshoot(age / 0.14)),
    // Wet, then drying.
    alpha:
      mix(0.92, 0.6, smooth((age - 0.35) / 0.4)) * smooth(age / 0.04) * left,
    depth: LYING,
  });
  const n = stage.low ? 4 : 7;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.3) / n) * TAU,
      r = radius - 22;
    drawLick(
      stage,
      x + Math.cos(a) * r,
      y + Math.sin(a) * r + 6,
      (age - 0.02) / 0.42,
      cast.id + i,
      { scale: 0.5 },
    );
  }
  hit.kept.drops ??= throwDrops(x, y + 10, 60, stage.low ? 5 : 11, 1, cast.id);
  drawDrops(stage, hit.kept.drops, age);
}
type DropList = ReturnType<typeof throwDrops>;
