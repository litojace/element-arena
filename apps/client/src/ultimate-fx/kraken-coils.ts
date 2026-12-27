import type { G } from "../fx-kits";
import { smoothstep } from "../animation/fade-curves";
import { ARM, ribbon, type Joint } from "./kraken-arm";

/**
 * The arm of Kraken Grasp wound twice round whoever it holds: one line, up
 * out of the ink behind them, round before them, and to a tip behind them
 * again. Tools only.
 */
/** Half its width, how far round them it lies, and how much a turn climbs. */
const WIDE = 7.5,
  ROUND = 25,
  CLIMBS = 13;
/** How high its first turn lies over the floor. */
const LOW = 6;
/** Radians round: where it leaves the ink, and its tip (0 is to the right). */
const ROOT = -1.2,
  TIP = Math.PI * 4;
/** Two parts lie a little over each other where one goes on as the next. */
const LAPS = 0.12;
const PARTS = {
  behind: [
    [ROOT, LAPS],
    [Math.PI - LAPS, Math.PI * 2 + LAPS],
    [Math.PI * 3 - LAPS, TIP],
  ],
  before: [
    [-LAPS, Math.PI + LAPS],
    [Math.PI * 2 - LAPS, Math.PI * 3 + LAPS],
  ],
} as const;

/** How high it lies `a` round: it climbs behind them, and is level before. */
function height(a: number) {
  if (a < 0) return LOW * (1 - a / ROOT);
  const turn = Math.floor(a / (Math.PI * 2)),
    round = a - turn * Math.PI * 2;
  return LOW + CLIMBS * (turn + Math.max(0, round / Math.PI - 1));
}
/** Radians round to its running end: it winds on from its root, and off again. */
const endAt = (grip: number) => ROOT + (TIP - ROOT) * grip;
/**
 * Its line from `from` to `to` round `at`; `grip` 0 let go to 1 tight. It is
 * as thick all the while, and drawn out to a tip wherever it ends.
 */
export function coilLine(
  at: { x: number; y: number },
  from: number,
  to: number,
  grip: number,
): Joint[] {
  const n = 13,
    r = ROUND + 16 * (1 - grip),
    unwound = TIP - endAt(grip);
  return Array.from({ length: n }, (_, i) => {
    const a = from + ((to - from) * i) / (n - 1),
      thins =
        (1 - 0.86 * smoothstep(Math.PI * 2.8, TIP, a + unwound)) *
        (0.7 + 0.3 * smoothstep(ROOT, 0, a));
    return {
      x: at.x + Math.cos(a) * r,
      y: at.y + 16 - height(a) + Math.sin(a) * r * 0.36,
      half: WIDE * thins,
    };
  });
}

/** The part of it before them, or behind them. */
export function coils(
  g: G,
  at: { x: number; y: number },
  side: keyof typeof PARTS,
  grip: number,
  shown = 1,
) {
  const end = endAt(grip);
  for (const [from, last] of PARTS[side]) {
    const to = Math.min(last, end);
    if (to - from < 0.1) continue;
    const line = coilLine(at, from, to, grip),
      band = (tone: number, low: number, high: number, grow = 0) =>
        g
          .fillStyle(tone, shown)
          .fillPoints(ribbon(line, low, high, grow), true);
    band(ARM.ink, -1, 1, 2.5);
    if (side === "behind") {
      band(ARM.belly, -1, 1);
      continue;
    }
    band(ARM.body, -1, 1);
    band(ARM.belly, -1, -0.62);
    band(ARM.back, 0.24, 0.92);
    line.forEach((p, i) => {
      if (i % 2 && i > 1 && i < line.length - 2)
        g.fillStyle(ARM.sucker, shown).fillEllipse(
          p.x,
          p.y + p.half * 0.36,
          Math.min(4.4, p.half),
          Math.min(4, p.half),
          8,
        );
    });
  }
}
