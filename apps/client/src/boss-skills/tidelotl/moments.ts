// Tidelotl's own moments: drops knocked off it, the lagoon that draws back
// to it and rolls out as it grows angrier, and its last splash.
import type { Moment, MomentKind } from "../kit/moments";
import { clamp, easeOut, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound } from "../kit/thrown";
import { drawSwash } from "./sweep";
import { drawPearls, foamRing, streaks, throwPearls } from "./water";

export const MOMENT_LIFE: Record<MomentKind, number> = {
  chapter: 1.8,
  hurt: 0.6,
  stagger: 1,
  beaten: 2,
};
/** Where the water meets its body, below its middle. */
const WATERLINE = 24;

/** Drops off its back: they fall and are gone. */
function drops(stage: Stage, m: Moment, count: number, power: number) {
  const { solid } = stage.fx;
  for (const t of thrownRound(
    m.x,
    m.y + WATERLINE,
    46,
    count,
    [30 * power, 90 * power],
    [150 * power, 270 * power],
    m.seed,
  )) {
    const up = 34 + t.up * m.age - 450 * m.age * m.age;
    if (up <= 0) continue;
    const x = t.from.x + Math.cos(t.angle) * t.speed * m.age,
      y = t.from.y + Math.sin(t.angle) * t.speed * m.age - up,
      size = 2.2 + (t.seed % 5) * 0.5;
    solid
      .fillStyle(0x2a7f98, 0.8)
      .fillCircle(x, y, size + 1)
      .fillStyle(0xe6fbff, 1)
      .fillCircle(x - 0.4, y - 0.5, size);
  }
}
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
        way: a,
        long: 62,
      };
    },
    0.5,
  );
  if (age < held) return;
  const out = age - held;
  drawSwash(stage, m.x, y, stage.low ? 145 : 195, out / 0.75, 1);
  for (const [k, reach] of [
    [0, 330],
    [0.12, 240],
  ])
    foamRing(
      stage,
      m.x,
      y,
      mix(110, reach, easeOut((out - k) / 0.9)),
      10,
      smooth((out - k) / 0.1) * (1 - clamp((out - k) / 1.05)),
      clamp((out - k) / 1.1),
      m.seed + k * 100,
    );
  drops(stage, { ...m, age: out }, stage.low ? 5 : 12, 1.25);
}
export function drawMoment(stage: Stage, m: Moment) {
  const y = m.y + WATERLINE,
    { low } = stage;
  if (stage.state.raid!.submerged && m.kind !== "chapter") return;
  if (m.kind === "chapter") chapter(stage, m, y);
  else if (m.kind === "hurt") drops(stage, m, low ? 2 : 5, 0.8);
  else if (m.kind === "stagger") {
    drops(stage, m, low ? 5 : 12, 1.1);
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
    drawSwash(stage, m.x, y, low ? 130 : 165, m.age / 0.9, 1);
    for (const k of [0, 0.3, 0.6])
      foamRing(
        stage,
        m.x,
        y,
        mix(60, 220, easeOut((m.age - k) / 1.3)),
        9,
        smooth((m.age - k) / 0.1) * (1 - clamp((m.age - k) / 1.35)),
        clamp((m.age - k) / 1.4),
        m.seed + k * 50,
      );
    drawPearls(stage, throwPearls(m.x, y, 60, low ? 5 : 10, m.seed), m.age);
  }
}
