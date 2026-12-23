// Tidelotl's own moments: drops knocked off it, the lagoon that draws back
// to it and rolls out as it grows angrier, and its last splash.
import type { Moment, MomentKind } from "../kit/moments";
import { clamp, easeOut, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { drawThrownOut } from "./swell";
import { drawPearls, drops, foamRing, streaks, throwPearls } from "./water";

export const MOMENT_LIFE: Record<MomentKind, number> = {
  chapter: 1.8,
  hurt: 0.6,
  stagger: 1,
  beaten: 2,
};
/** Drops off its back. */
const shed = (stage: Stage, m: Moment, count: number, power: number) =>
  drops(
    stage,
    { ...m, y: m.y + WATERLINE },
    { count, power, round: 46, up: 34 },
  );
/** Where the water meets its body, below its middle. */
const WATERLINE = 24;

/** The whole lagoon runs to it, stands for a beat, then rolls out. */
function chapter(stage: Stage, m: Moment, y: number) {
  const held = 0.55,
    { age } = m;
  streaks(
    stage,
    stage.low ? 9 : 26,
    0.9 * smooth(age / 0.1) * smooth((held + 0.05 - age) / 0.12),
    (i, life) => {
      const a = i * 2.39996 + life * 0.5,
        far = mix(340, 95, clamp(life * 0.4 + (age / held) * 0.75));
      return {
        x: m.x + Math.cos(a) * far,
        y: y + Math.sin(a) * far * 0.85,
        // Little waves across the way they run, each bowed toward it.
        way: a + Math.PI / 2,
        long: 70,
        bend: 12,
      };
    },
    0.5,
  );
  if (age < held) return;
  const out = age - held;
  drawThrownOut(stage, { x: m.x, y, seed: m.seed }, out / 1.05, {
    reach: [70, 330],
    high: 44,
  });
  shed(stage, { ...m, age: out }, stage.low ? 5 : 12, 1.25);
}
export function drawMoment(stage: Stage, m: Moment) {
  const y = m.y + WATERLINE,
    { low } = stage;
  if (stage.state.raid!.submerged && m.kind !== "chapter") return;
  if (m.kind === "chapter") chapter(stage, m, y);
  else if (m.kind === "hurt") shed(stage, m, low ? 2 : 5, 0.8);
  else if (m.kind === "stagger") {
    shed(stage, m, low ? 5 : 12, 1.1);
    foamRing(
      stage,
      m.x,
      y,
      mix(70, 130, easeOut(m.age / 0.8)),
      9,
      1 - clamp(m.age),
      clamp(m.age),
      m.seed,
    );
  } else {
    // One last splash, and the rings it leaves on the water.
    shed(stage, m, low ? 8 : 20, 1.45);
    for (const [i, starts] of (low ? [0, 0.3] : [0, 0.22, 0.48]).entries()) {
      const u = (m.age - starts) / (1.5 - 0.3 * i);
      if (u > 0 && u < 1)
        foamRing(
          stage,
          m.x,
          y,
          mix(56, 200 - 34 * i, easeOut(u)),
          11 - 3 * i,
          smooth(u / 0.12) * (1 - u),
          u,
          m.seed + i * 40,
        );
    }
    drawPearls(stage, throwPearls(m.x, y, 60, low ? 5 : 10, m.seed), m.age);
  }
}
