import type { G } from "../fx-kits";
import { BandShape } from "./band-shape";

/** A corner that would stick out no more than this uncut is left uncut. */
const BLUNT = 0.2;
/** A hollow corner's edges meet at most this many half widths out. */
const LONGEST = 3;
const band = new BandShape();

/**
 * The outer half of a closed line `width` wide round these points, in the
 * layer's fill style: what a shape painted over the line leaves of it. Its
 * corners are cut off as a stroke's are. The points go round either way.
 */
export function fillRim(
  g: G,
  points: readonly { x: number; y: number }[],
  width: number,
) {
  const n = points.length;
  if (n < 3) return;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const p = points[i],
      q = points[(i + 1) % n];
    area += p.x * q.y - q.x * p.y;
  }
  // Out is to the right of the way round, or to the left.
  const half = (area > 0 ? 1 : -1) * (width / 2);
  band.begin();
  // The side before the first point, to come round to it again.
  let { nx: ax, ny: ay } = across(points[n - 1], points[0]);
  for (let i = 0; i <= n; i++) {
    const p = points[i % n],
      { nx: bx, ny: by } = across(p, points[(i + 1) % n]),
      mx = ax + bx,
      my = ay + by,
      long = Math.sqrt(mx * mx + my * my),
      // How far out the two edges meet, and how far out the cut corner is.
      meet = long > 1e-4 ? (2 * Math.abs(half)) / long : Infinity,
      cut = (Math.abs(half) * long) / 2,
      hollow = (ax * by - ay * bx) * half < 0;
    if (meet - cut < BLUNT || (hollow && meet < LONGEST * Math.abs(half))) {
      const out = (half * 2) / (long * long);
      band.add(p.x + mx * out, p.y + my * out, p.x, p.y);
    } else {
      // It starts on the first side, and comes round to it over the corner.
      if (i) band.add(p.x + ax * half, p.y + ay * half, p.x, p.y);
      band.add(p.x + bx * half, p.y + by * half, p.x, p.y);
    }
    ax = bx;
    ay = by;
  }
  band.fill(g);
}

/** One long, square to the way from p to q. */
function across(p: { x: number; y: number }, q: { x: number; y: number }) {
  const dx = q.x - p.x,
    dy = q.y - p.y,
    long = Math.sqrt(dx * dx + dy * dy) || 1;
  return { nx: dy / long, ny: -dx / long };
}
