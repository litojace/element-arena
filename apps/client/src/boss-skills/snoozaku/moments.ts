// Snoozaku's own moments: down knocked off it, stars seen when it is dizzy,
// the great yawn that opens a chapter, and the bed of cloud it sinks into.
import { SNOOZAKU_FEET } from "../../boss-snoozaku";
import type { Moment, MomentKind } from "../kit/moments";
import { easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound } from "../kit/thrown";
import {
  drawDown,
  drawPuff,
  drawRising,
  drawRollOut,
  drawSparks,
  mouthOf,
  netOf,
} from "./clouds";
import { DREAM } from "./palette";

export const MOMENT_LIFE: Record<MomentKind, number> = {
  chapter: 2.2,
  hurt: 0.8,
  stagger: 1.4,
  beaten: 3,
};
/** A yawn: all the cloud near it is drawn in, held, and let out. */
function chapter(stage: Stage, m: Moment) {
  const ground = m.y + SNOOZAKU_FEET,
    mouth = mouthOf(stage),
    held = 0.6,
    out = m.age - held;
  if (out < 0) {
    const u = m.age / held,
      count = stage.low ? 6 : 12;
    for (let i = 0; i < count; i++) {
      const s = m.seed + i * 5,
        k = smooth((u - 0.25 * hash(s)) / 0.75),
        a = ((i + hash(s + 1)) / count) * TAU + k,
        far = 230 * (1 - k);
      drawPuff(
        stage,
        mouth.x + Math.cos(a) * far,
        ground + Math.sin(a) * far * 0.7,
        mouth.up * k,
        s,
        {
          scale: 0.75 * (1 - 0.8 * k),
          alpha: smooth(u * 6) * smooth((1 - k) / 0.15),
        },
      );
    }
    return;
  }
  // White cloud at first; a storm by the last chapter.
  drawRollOut(stage, m.x, ground, [50, 300], out / 1.1, {
    count: stage.low ? 8 : 13,
    size: [0.8, stage.low ? 1.45 : 1.6],
    tint: stage.chapter > 2 ? DREAM.storm : undefined,
    seed: m.seed,
  });
  // Up and away behind it, clear of the face it wakes with.
  drawRising(stage, netOf(stage), out, {
    picture: (i) => (i % 3 ? `zee-${i % 2}` : "star-2"),
    count: stage.low ? 4 : 7,
    high: 90,
    out: 80,
    life: 1.15,
    scale: 0.9,
    way: -Math.PI / 2,
  });
  drawSparks(
    stage,
    thrownRound(
      m.x,
      ground,
      60,
      stage.low ? 8 : 20,
      [120, 320],
      [240, 460],
      m.seed,
    ),
    out,
    1,
  );
}
/** Beaten: cloud gathers under it like a bed, its night-light turns above. */
function beaten(stage: Stage, m: Moment) {
  const ground = m.y + SNOOZAKU_FEET,
    left = 1 - smooth((m.age - 2.2) / 0.8),
    count = stage.low ? 7 : 12;
  for (let i = 0; i < count; i++) {
    const s = m.seed + i * 5,
      a = ((i + 0.3 * hash(s)) / count) * TAU,
      grown = easeOut((m.age - 0.04 * i) / 0.5),
      far = mix(190, 92, grown);
    drawPuff(
      stage,
      m.x + Math.cos(a) * far * 1.25,
      ground - 8 + Math.sin(a) * far * 0.42,
      0,
      s,
      {
        scale:
          (0.85 + 0.3 * hash(s + 2)) *
          grown *
          (1 + 0.03 * Math.sin(m.age * 3 + i)),
        alpha: left,
      },
    );
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + m.age * 0.9,
      show = smooth((m.age - 0.5 - i * 0.1) / 0.3) * left;
    if (show > 0.01)
      stage.put(
        "star-2",
        m.x + Math.cos(a) * 74,
        ground + 2 * Math.sin(a),
        168 + 12 * Math.sin(a),
        {
          scale: 0.42 + 0.08 * Math.sin(a),
          turn: 0.2 * Math.sin(m.age * 2 + i),
          alpha: show,
          clear: true,
        },
      );
  }
  drawRising(
    stage,
    { x: m.x + 30, ground, up: 90, body: "over" },
    m.age - 0.6,
    {
      picture: (i) => `zee-${i % 2}`,
      count: 3,
      high: 110,
      out: 60,
      life: 1.6,
      scale: 0.6,
      way: 0,
    },
  );
}
export function drawMoment(stage: Stage, m: Moment) {
  if (m.kind === "chapter") return chapter(stage, m);
  if (m.kind === "beaten") return beaten(stage, m);
  const ground = m.y + SNOOZAKU_FEET;
  if (m.kind === "hurt")
    return drawDown(
      stage,
      m.x,
      ground - 14,
      58,
      m.age,
      stage.low ? 2 : 4,
      m.seed,
      0.8,
    );
  // Dizzy: three stars go round its cap.
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + m.age * 5,
      show = smooth(m.age / 0.15) * smooth((1.4 - m.age) / 0.35);
    stage.put(
      "star-2",
      m.x + Math.cos(a) * 62,
      ground + 2 * Math.sin(a),
      138 + 14 * Math.sin(a),
      {
        scale: 0.42,
        alpha: show,
        clear: true,
      },
    );
  }
  drawDown(stage, m.x, ground - 14, 80, m.age, stage.low ? 3 : 8, m.seed);
}
