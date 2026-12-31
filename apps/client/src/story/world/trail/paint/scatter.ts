/**
 * Small things lying about a trail's ground (shells, tufts, petals), clear
 * of the road and of every placed prop.
 */
import { rng } from "../../../comic/scenery/paint/brush";
import { depthScale } from "./trail-camera";
import { TRAIL_H, type TrailFrame } from "./trail-frame";
import { overlaps, roadHalf, type Placement } from "./trail-placement";
import { roadLine } from "./trail-road";

/** `draw(x, y, k, i)` at up to `n` spots below `top`, `k` its depth's size. */
export function scatter(
  frame: TrailFrame,
  taken: readonly Placement[],
  { n, seed, top }: { n: number; seed: number; top: number },
  draw: (x: number, y: number, k: number, i: number) => void,
) {
  const r = rng(seed);
  const line = roadLine(frame.layout.bends);
  for (let i = 0; i < n; i++) {
    const x = r() * frame.w,
      y = top + r() * (TRAIL_H - 30 - top);
    const [, ry] = line.reduce((a, b) =>
      Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a,
    );
    const box = { x0: x - 16, x1: x + 16, y0: y - 12, y1: y + 6 };
    if (Math.abs(y - ry) < roadHalf(ry) + 22) continue;
    if (taken.some((p) => overlaps(p.box, box))) continue;
    draw(x, y, depthScale(y), i);
  }
}
