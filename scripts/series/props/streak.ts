/**
 * Somebody too fast to be seen: a streak in their color along the way they
 * take, thick where they are and thin where they were, with a spark or two.
 */
import { clamp } from "../engine/time";
import type { Point } from "../engine/arms";
import { bolt } from "./skills";

export interface Dash {
  /** From its first moment to its last, seconds. */
  from: number;
  to: number;
  /** The way, a curve by four points, and how wide they are at each end. */
  by: readonly [Point, Point, Point, Point];
  wide: readonly [number, number];
  color: string;
  /** A lighter line along the middle of it. */
  shine: string;
  ink: string;
}
/** How much of the way it is long, and in how many pieces it is drawn. */
const LONG = 0.55,
  PIECES = 24;

const onCurve = ([a, b, c, d]: Dash["by"], k: number): Point => {
  const j = 1 - k,
    at = (axis: "x" | "y") =>
      j ** 3 * a[axis] +
      3 * j * j * k * b[axis] +
      3 * j * k * k * c[axis] +
      k ** 3 * d[axis];
  return { x: at("x"), y: at("y") };
};
/** Its two sides at `t`, from the tail to the head; none before and after. */
export function streakAt(dash: Dash, t: number) {
  const { from, to, by, wide } = dash,
    head = ((t - from) / (to - from)) * (1 + LONG),
    ends = [clamp(head - LONG), clamp(head)];
  if (ends[1] - ends[0] < 0.02) return [];
  return Array.from({ length: PIECES + 1 }, (_, i) => {
    const share = i / PIECES,
      k = ends[0] + (ends[1] - ends[0]) * share;
    return {
      ...onCurve(by, k),
      half: ((wide[0] + (wide[1] - wide[0]) * k) / 2) * share ** 0.7,
    };
  });
}
export function drawStreak(c: CanvasRenderingContext2D, t: number, dash: Dash) {
  const pieces = streakAt(dash, t);
  if (!pieces.length) return;
  /** Every piece a round spot, each `more` than its own size. */
  const along = (color: string, size: (half: number) => number) => {
    c.strokeStyle = color;
    for (const [i, piece] of pieces.entries()) {
      if (!i) continue;
      c.lineWidth = Math.max(0.01, 2 * size(piece.half));
      c.beginPath();
      c.moveTo(pieces[i - 1].x, pieces[i - 1].y);
      c.lineTo(piece.x, piece.y);
      c.stroke();
    }
  };
  c.save();
  c.lineCap = "round";
  along(dash.ink, (half) => half + 0.8);
  along(dash.color, (half) => half);
  along(dash.shine, (half) => half * 0.36);
  c.restore();
  for (const [share, side, turn] of [
    [0.35, 1.9, 0.4],
    [0.7, -1.7, 2.1],
  ]) {
    const { x, y, half } = pieces[Math.round(share * PIECES)];
    bolt(c, x + side * half, y - half, 0.045 * half + 0.12, turn, 1);
  }
}
