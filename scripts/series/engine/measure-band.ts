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
const SOLID = 128;

/** The first and the last solid pixel of every row, in rig units. */
function rowsOf(studio: Studio, p: Placed, draw: (on: Studio) => void) {
  const { canvas, c } = newCanvas(PAPER.wide * DENSE, PAPER.high * DENSE),
    k = DENSE / studio.sizeOf(p);
  c.translate((PAPER.wide / 2) * DENSE, PAPER.up * DENSE);
  c.scale(k, k);
  draw({ ...studio, c });
  const { data, width, height } = c.getImageData(
    0,
    0,
    canvas.width,
    canvas.height,
  );
  return Array.from({ length: height }, (_, y) => {
    let from = -1,
      to = -1;
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] < SOLID) continue;
      if (from < 0) from = x;
      to = x;
    }
    return from < 0 ? undefined : { from: from / DENSE, to: to / DENSE };
  });
}
/** On each side: how far the band sticks out past the head (below 0, how far
 *  it stops short of it), where it goes furthest. */
function endsOf(studio: Studio, p: Placed, askew: number) {
  const head = rowsOf(studio, p, (on) => lay(on, p, ["head"], "head")),
    band = rowsOf(studio, p, (on) => layGoggles(on, p, askew));
  let left = -Infinity,
    right = -Infinity;
  band.forEach((it, y) => {
    const on = head[y];
    if (!it || !on) return;
    left = Math.max(left, on.from - it.from);
    right = Math.max(right, it.to - on.to);
  });
  return { left, right };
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
