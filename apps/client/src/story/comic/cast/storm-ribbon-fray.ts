/**
 * The Storm Twins' ribbon about to snap (chapter 7): pulled thin in the
 * middle, its threads parting there. A thread that lets go springs back
 * toward the twin who holds its half and curls up, thinner and thinner to
 * nothing; others still span the narrow part, bowed out. Drawn over the line
 * storm-ribbon-rig.ts hangs it on, in rig units.
 */
import type Phaser from "phaser";
import { RIBBON_COLORS } from "../../keepers/storm-twins-fx";

export interface RibbonPoint {
  x: number;
  y: number;
}

/** How long a thread takes to spring loose and settle again, s. */
const SPRINGS = 1.9;
/** Half the ribbon's thickness where a twin holds it, and at its thinnest. */
const HELD = 3.6;
const STRAINED = 0.75;
/** The dark edge round it, and round a thread. */
const EDGE = 1.5;
const THREAD_EDGE = 0.75;

/** One parted thread: where it roots (0 to 1 along), its side, how long. */
interface Thread {
  at: number;
  up: 1 | -1;
  long: number;
  /** How far round it curls, in turns. */
  curl: number;
}
export const THREADS: readonly Thread[] = [
  { at: 0.3, up: 1, long: 22, curl: 0.55 },
  { at: 0.35, up: -1, long: 34, curl: 0.8 },
  { at: 0.4, up: 1, long: 42, curl: 1.05 },
  { at: 0.43, up: -1, long: 24, curl: 0.95 },
  { at: 0.465, up: 1, long: 28, curl: 0.7 },
  { at: 0.535, up: -1, long: 30, curl: 0.75 },
  { at: 0.565, up: 1, long: 25, curl: 1 },
  { at: 0.6, up: -1, long: 44, curl: 1.1 },
  { at: 0.655, up: 1, long: 32, curl: 0.75 },
  { at: 0.7, up: -1, long: 20, curl: 0.6 },
];
/** Threads still whole over the narrow part: from, to, how far they bow. */
const SPANS: readonly { from: number; to: number; bow: number }[] = [
  { from: 0.36, to: 0.63, bow: 7 },
  { from: 0.4, to: 0.68, bow: -8.5 },
];

/** How far thread `i` has sprung loose at `time`, 0 to 1, never in a jump. */
export function threadAt(i: number, time: number): number {
  const k = (time / SPRINGS + i * 0.37) % 1;
  return 0.5 - 0.5 * Math.cos(k * Math.PI * 2);
}

/** Half the ribbon's thickness at `u` (0 to 1 along it). */
export const strainAt = (u: number) =>
  STRAINED + (HELD - STRAINED) * Math.abs(2 * u - 1) ** 1.5;

/** The point at `u` on a line. */
function pointAt(line: readonly RibbonPoint[], u: number): RibbonPoint {
  const at = u * (line.length - 1),
    i = Math.min(Math.floor(at), line.length - 2),
    k = at - i;
  return {
    x: line[i].x + (line[i + 1].x - line[i].x) * k,
    y: line[i].y + (line[i + 1].y - line[i].y) * k,
  };
}

/**
 * A parted thread, from its root to its tip: it leaves along the ribbon
 * toward the break, lifts off, and curls back over toward its own twin.
 */
export function threadPath(
  { at, up, long, curl }: Thread,
  line: readonly RibbonPoint[],
  loose: number,
): RibbonPoint[] {
  const root = pointAt(line, at);
  const toBreak = at < 0.5 ? 1 : -1;
  const steps = 20;
  const open = 0.45 + 0.55 * loose;
  let { x, y } = root;
  y -= up * strainAt(at) * 0.6;
  const path = [{ x, y }];
  for (let i = 1; i <= steps; i++) {
    const s = i / steps;
    // Nearly straight as it leaves, tighter and tighter toward its tip.
    const turn = open * (0.35 * s + curl * Math.PI * 2 * s ** 2.2);
    x += (Math.cos(turn) * toBreak * long) / steps;
    y -= (Math.sin(turn) * up * long) / steps;
    path.push({ x, y });
  }
  return path;
}

/**
 * A stroke along `path`, `half(s)` thick each side at `s` (0 to 1): short
 * lines with a round joint between them and round ends, so no seam shows.
 */
function taper(
  g: Phaser.GameObjects.Graphics,
  path: readonly RibbonPoint[],
  half: (s: number) => number,
  color: number,
) {
  const last = path.length - 1;
  g.fillStyle(color, 1);
  for (let i = 0; i < last; i++) {
    const a = path[i],
      b = path[i + 1];
    g.lineStyle(2 * half((i + 0.5) / last), color, 1);
    g.lineBetween(a.x, a.y, b.x, b.y);
    g.fillCircle(a.x, a.y, half(i / last));
  }
  g.fillCircle(path[last].x, path[last].y, half(1));
}

/** `color` turned toward white by `k`: opaque, so its joints don't show. */
const whitened = (color: number, k: number) =>
  [16, 8, 0].reduce((sum, shift) => {
    const part = (color >> shift) & 255;
    return sum + (Math.round(part + (255 - part) * k) << shift);
  }, 0);

/** The narrow ribbon itself: its dark edge, its two halves, its light. */
function body(
  g: Phaser.GameObjects.Graphics,
  line: readonly RibbonPoint[],
  light: number,
) {
  const middle = (line.length - 1) / 2;
  const halves = [
    { part: line.slice(0, middle + 1), from: 0, color: RIBBON_COLORS.fizz },
    { part: line.slice(middle), from: 0.5, color: RIBBON_COLORS.crackle },
  ];
  taper(g, line, (s) => strainAt(s) + EDGE, RIBBON_COLORS.ink);
  for (const { part, from, color } of halves)
    taper(g, part, (s) => strainAt(from + s / 2), color);
  // White-hot along its middle.
  for (const { part, from, color } of halves)
    taper(
      g,
      part,
      (s) => strainAt(from + s / 2) * 0.36,
      whitened(color, 0.35 + 0.65 * light),
    );
}

/** A loose stroke: its path, half its thickness along it, whose half it is. */
interface Stroke {
  path: readonly RibbonPoint[];
  half: (s: number) => number;
  color: number;
}

/** A thread still whole over the narrow part, gold up to its middle. */
function spanStrokes(
  { from, to, bow }: (typeof SPANS)[number],
  line: readonly RibbonPoint[],
): Stroke[] {
  const steps = 24;
  const path = Array.from({ length: steps + 1 }, (_, k) => {
    const s = k / steps,
      { x, y } = pointAt(line, from + (to - from) * s);
    return { x, y: y - Math.sin(s * Math.PI) ** 0.8 * bow };
  });
  const cut = Math.round((steps * (0.5 - from)) / (to - from));
  const half = () => 0.6;
  return [
    { path: path.slice(0, cut + 1), half, color: RIBBON_COLORS.fizz },
    { path: path.slice(cut), half, color: RIBBON_COLORS.crackle },
  ];
}

/** The whole fraying ribbon at `time`, `light` bright. */
export function paintFraying(
  g: Phaser.GameObjects.Graphics,
  line: readonly RibbonPoint[],
  light: number,
  time: number,
) {
  const strokes: Stroke[] = [
    ...SPANS.flatMap((span, i) =>
      spanStrokes(
        { ...span, bow: span.bow * (1 + 0.16 * Math.sin(time * 6 + i * 2)) },
        line,
      ),
    ),
    ...THREADS.map((thread, i) => ({
      path: threadPath(thread, line, threadAt(i, time)),
      // Out of the ribbon's edge, full, then to nothing at its tip.
      half: (s: number) => 1.25 * Math.min(1, 0.3 + s * 6) * (1 - s) ** 0.8,
      color: thread.at < 0.5 ? RIBBON_COLORS.fizz : RIBBON_COLORS.crackle,
    })),
  ];
  // Every edge first, so no thread's edge cuts another's color.
  for (const { path, half } of strokes)
    taper(
      g,
      path,
      (s) => half(s) + THREAD_EDGE * Math.min(1, half(s) * 2),
      RIBBON_COLORS.ink,
    );
  body(g, line, light);
  for (const { path, half, color } of strokes) taper(g, path, half, color);
}
