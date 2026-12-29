// The hot air a roar of its burner sends up behind it: a glow with no edge,
// streaks that run up through it, and sparks.
import { easeOut, hash, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { LANTERN } from "./palette";

export interface HotAir {
  /** The floor it stands on. */
  x: number;
  y: number;
  /** How far it has come up, and how much of it shows, 0 to 1. */
  risen: number;
  show: number;
  age: number;
  seed: number;
}
/** How high its streaks run (px), and how far to each side they start. */
const RUN = 210,
  SPREAD = 82;
/** Seconds one takes from the floor to where it is gone. */
const RISES = 0.62;
const STREAKS = { high: 12, low: 6 },
  SPARKS = { high: 10, low: 3 };

export function drawHotAir(
  stage: Stage,
  { x, y, risen, show, age, seed }: HotAir,
) {
  if (show < 0.01) return;
  const depth = stage.behindBoss(),
    many = stage.low ? "low" : "high";
  stage.put("updraft-0", x, y, 0, {
    tall: 0.35 + 0.65 * risen,
    alpha: show,
    depth,
    clear: true,
  });
  if (!stage.low)
    stage.glow(x, y - 46, 74, LANTERN.flame[1], 0.34 * show * risen);
  /** The way up of one thing in it: where it is, and how much of it shows. */
  const rising = (i: number, seconds: number) => {
    const s = seed + i * 13,
      at = (age / seconds + hash(s)) % 1,
      turn = Math.floor(age / seconds + hash(s)),
      side = hash(s + 1 + turn * 5) * 2 - 1;
    return {
      side,
      up: 14 + RUN * easeOut(at) * risen,
      far: x + side * SPREAD * (1 + 0.35 * at),
      seen: show * smooth(at / 0.2) * (1 - smooth((at - 0.55) / 0.45)),
    };
  };
  for (let i = 0; i < STREAKS[many]; i++) {
    const { side, up, far, seen } = rising(i, RISES);
    if (seen > 0.01)
      stage.put(`streak-${i % 3}`, far, y, up, {
        scale: 0.9 + 0.4 * hash(seed + i),
        alpha: seen * (1 - 0.3 * Math.abs(side)),
        turn: side * 0.1,
        depth,
        clear: true,
      });
  }
  for (let i = 0; i < SPARKS[many]; i++) {
    const { up, far, seen } = rising(i + 40, RISES * 1.5);
    if (seen > 0.01)
      stage.put("spark-0", far + Math.sin(age * 9 + i) * 5, y, up * 1.1, {
        scale: 0.8 + 0.5 * hash(i),
        alpha: seen,
        depth,
        clear: true,
      });
  }
}
