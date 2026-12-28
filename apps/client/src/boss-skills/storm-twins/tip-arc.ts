// The current that jumps from one twin's tip to the other's while they hold
// their rope by their crooks: a jagged bolt with a white heart, short forks
// off it, and a spark on each tip it leaves by.
import type Phaser from "phaser";
import { clamp, hash, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { drawStar } from "./current";
import { currentOf, STORM } from "./palette";
import type { Point } from "./twins";

/** How often it finds a new way (times a second). */
const JUMPS = 3;
/** How far it bows over them, each of its bends is long, and off its line (px). */
const OVER = 24,
  BEND = 17,
  OFF = [6, 13] as const;
/** How thick it is, and its forks at their root (px). */
const WIDE = 5,
  FORK_WIDE = 3.4;
/** Its forks: how far along it, and how long (px). */
const FORKS = [
  { at: 0.24, long: 21 },
  { at: 0.52, long: 27 },
  { at: 0.78, long: 19 },
] as const;
/** A tip's own spark (px). */
const STAR = 11;
/** How dim it is as it changes from one way to the next. */
const DIMS = 0.45;

/** Its way from `a` to `b`: bends to one side, then the other, the other way round each beat. */
export function arcWay(a: Point, b: Point, beat: number): Point[] {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    long = Math.hypot(dx, dy) || 1,
    bends = clamp(Math.round(long / BEND), 5, 14);
  return Array.from({ length: bends + 1 }, (_, i) => {
    const k = i / bends,
      off =
        i % bends
          ? ((i + beat) % 2 ? 1 : -1) *
            mix(OFF[0], OFF[1], hash(beat * 31 + i * 7))
          : 0;
    return {
      x: mix(a.x, b.x, k) - (dy / long) * off,
      y: mix(a.y, b.y, k) + (dx / long) * off - 4 * OVER * k * (1 - k),
    };
  });
}
/** A fork off a bend of it: out, then on along the bolt. */
export function forkWay(way: readonly Point[], i: number, long: number) {
  const [was, at, next] = [way[i - 1], way[i], way[i + 1]],
    // Away from the inside of the bend.
    x = at.x * 2 - was.x - next.x,
    y = at.y * 2 - was.y - next.y,
    far = Math.hypot(x, y) || 1,
    out = { x: (x / far) * long, y: (y / far) * long },
    along = Math.sign(next.x - was.x) * long * 0.4;
  return [
    at,
    { x: at.x + out.x * 0.5 + along, y: at.y + out.y * 0.5 },
    { x: at.x + out.x + along * 0.7, y: at.y + out.y },
  ];
}

/** How bright it is `k` of the way through a beat: it swells and sinks, never blinks. */
export const arcLight = (k: number) =>
  1 - DIMS * (1 - Math.min(smooth(k * 5), smooth((1 - k) * 2.5)));

function bolt(
  g: Phaser.GameObjects.Graphics,
  ways: readonly { way: Point[]; wide: number }[],
  blue: boolean,
  show: number,
) {
  const [, body, , light] = currentOf(blue);
  for (const [color, more, share, alpha] of [
    [STORM.line, 4, 1, 0.85],
    [body, 0, 1, 1],
    [light, 0, 0.66, 1],
    [STORM.spark, 0, 0.34, 1],
  ] as const)
    for (const { way, wide } of ways)
      g.lineStyle(wide * share + more, color, alpha * show).strokePoints(way);
}

/** Drawn over them both, `feet` the line they stand on. */
export function drawTipArc(
  stage: Stage,
  a: Point,
  b: Point,
  feet: number,
  show: number,
) {
  const beats = stage.calm ? 1 : stage.sway * JUMPS,
    beat = Math.floor(beats),
    blue = beat % 2 > 0,
    lit = show * (stage.calm ? 1 : arcLight(beats - beat)),
    way = arcWay(a, b, beat),
    forks = FORKS.map(({ at, long }) => ({
      way: forkWay(
        way,
        clamp(Math.round(at * (way.length - 1)), 1, way.length - 2),
        long,
      ),
      wide: FORK_WIDE,
    }));
  if (stage.grand) {
    const [, , glow] = currentOf(blue);
    stage.glow((a.x + b.x) / 2, (a.y + b.y) / 2 - OVER, 70, glow, 0.5 * lit);
    for (const tip of [a, b]) stage.glow(tip.x, tip.y, 34, glow, 0.6 * lit);
  }
  stage.stand(feet, (g) => {
    bolt(g, [...forks, { way, wide: WIDE }], blue, lit);
    for (const [i, tip] of [a, b].entries())
      drawStar(g, tip.x, tip.y, STAR, lit, beat * 0.4 + i);
  });
}
