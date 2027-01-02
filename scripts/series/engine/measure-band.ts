/** Where the band of a pair of goggles ends, against the head it goes round:
 *  for check-bands.mts. */
import { layGoggles } from "../props/goggles";
import { lay } from "./lay-parts";
import { newCanvas } from "./paint";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** Pixels a rig unit, and how much of the paper is round the neck. */
const DENSE = 12,
  PAPER = { wide: 90, up: 70, high: 90 } as const;
const WIDE = PAPER.wide * DENSE,
  HIGH = PAPER.high * DENSE,
  SOLID = 128;

type Solid = (x: number, y: number) => boolean;
/** What `draw` puts round the neck: which pixels are solid. */
function solidOf(studio: Studio, p: Placed, draw: (on: Studio) => void): Solid {
  const { c } = newCanvas(WIDE, HIGH),
    k = DENSE / studio.sizeOf(p);
  c.translate(WIDE / 2, PAPER.up * DENSE);
  c.scale(k, k);
  draw({ ...studio, c });
  const { data } = c.getImageData(0, 0, WIDE, HIGH);
  return (x, y) => data[(y * WIDE + x) * 4 + 3] >= SOLID;
}
const numbers = (count: number) => Array.from({ length: count }, (_, i) => i);
const COLUMNS = numbers(WIDE),
  ROWS = numbers(HIGH);
/** Of the head: where each row of it begins and ends, and each column's top. */
function outlineOf(solid: Solid) {
  return {
    rows: ROWS.map((y) => ({
      from: COLUMNS.find((x) => solid(x, y)) ?? Infinity,
      to: COLUMNS.findLast((x) => solid(x, y)) ?? -Infinity,
    })),
    tops: COLUMNS.map((x) => ROWS.find((y) => solid(x, y)) ?? Infinity),
  };
}
/** How far outside the head something is, the shorter way, over its edge or
 *  over its crown; below 0, how far inside. */
const outside = (beside: number, above: number) =>
  beside > 0 && above > 0 ? Math.min(beside, above) : Math.max(beside, above);
/** On each side: how far the band sticks out past the head (below 0, how far
 *  it stops short of it), where it goes furthest. */
function endsOf(studio: Studio, p: Placed, askew: number) {
  const head = outlineOf(
      solidOf(studio, p, (on) => lay(on, p, ["head"], "head")),
    ),
    band = solidOf(studio, p, (on) => layGoggles(on, p, askew));
  let left = -Infinity,
    right = -Infinity;
  for (const y of ROWS) {
    const { from, to } = head.rows[y]!;
    if (from > to) continue;
    for (const x of COLUMNS) {
      if (!band(x, y)) continue;
      const above = head.tops[x]! - y;
      left = Math.max(left, outside(from - x, above));
      right = Math.max(right, outside(x - to, above));
    }
  }
  return { left: left / DENSE, right: right / DENSE };
}
/** How far each end is from where it is when they sit straight, rig units. */
export function measureBand(
  studio: Studio,
  { p, askew }: { p: Placed; askew: number },
) {
  const now = endsOf(studio, p, askew),
    straight = endsOf(studio, p, 0);
  return {
    ...{ who: p.id, askew },
    left: now.left - straight.left,
    right: now.right - straight.right,
  };
}
