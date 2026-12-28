// Its habit: three strokes of the comb, a look at the result, and again. The
// angrier it is the faster it combs, and the less it helps.
import type { LumiPose } from "../../boss-lumiwick";
import { smooth } from "../kit/color";

interface Habit {
  /** Seconds a stroke takes, how many in a row, and how long it admires them. */
  stroke: number;
  strokes: number;
  rest: number;
}
const HABITS: Habit[] = [
  { stroke: 1.15, strokes: 3, rest: 2.4 },
  { stroke: 0.85, strokes: 4, rest: 1.2 },
  { stroke: 0.62, strokes: 5, rest: 0.8 },
];
/** Where it is in a stroke. */
export interface Stroke {
  /** 0 the comb set in by the brow, 1 run through to the end. */
  through: number;
  /** 0-1: the comb held off the hair, on its way back or at rest. */
  off: number;
  /** It has put the comb aside to be admired. */
  admired: boolean;
}
const AT_REST: Stroke = { through: 0.35, off: 0, admired: false };
export function strokeOf({ action, clock, phase, stars }: LumiPose): Stroke {
  if (action !== "idle" || stars) return AT_REST;
  const { stroke, strokes, rest } = HABITS[phase - 1],
    at = clock % (stroke * strokes + rest),
    combing = at < stroke * strokes;
  if (!combing) {
    const since = at - stroke * strokes;
    return {
      through: 0.1,
      off: smooth(0, 0.3, since) * smooth(rest, rest - 0.3, since),
      admired: true,
    };
  }
  const k = (at / stroke) % 1;
  return k < 0.62
    ? { through: smooth(0, 0.62, k), off: 0, admired: false }
    : {
        through: 1 - smooth(0.62, 1, k),
        off: Math.sin(((k - 0.62) / 0.38) * Math.PI) * 0.7,
        admired: false,
      };
}
