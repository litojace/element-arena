import type { G } from "../fx-kits";
import { BandShape } from "./band-shape";

/** A sharp corner is cut off here: at most this many half widths out. */
const LONGEST_MITRE = 1.6;

/**
 * A line that bends softly (foam, a ripple, a thread), drawn as one band
 * along it: one piece a stretch, where a stroke takes two (each stretch, and
 * the join to the next). Keep one and write over it.
 */
export class SmoothLine {
  private xy = new Float64Array(2 * 32);
  private size = 0;
  private readonly band = new BandShape();

  /** Start over, with no point. */
  begin() {
    this.size = 0;
    return this;
  }

  add(x: number, y: number) {
    if (this.size === this.xy.length) {
      const more = new Float64Array(this.xy.length * 2);
      more.set(this.xy);
      this.xy = more;
    }
    this.xy[this.size++] = x;
    this.xy[this.size++] = y;
  }

  /** Start over, through these points. */
  through(points: readonly { x: number; y: number }[]) {
    this.begin();
    for (const p of points) this.add(p.x, p.y);
    return this;
  }

  /** Draw it `width` wide, in the layer's fill style (not its line's).
   * `closed`: from its last point back to its first. */
  fill(g: G, width: number, closed = false) {
    const { xy, size, band } = this,
      half = width / 2,
      // Closed, it comes round to its first point again.
      end = closed ? size + 2 : size;
    if (size < 4) return;
    band.begin();
    // Across the stretch before the point, one long.
    let ax = 0,
      ay = 0;
    // Closed, the stretch into its first point comes first.
    for (let k = closed ? -2 : 0; k < end; k += 2) {
      const i = (k + size) % size,
        next = closed ? (i + 2) % size : i + 2;
      let bx = ax,
        by = ay;
      if (next < size) {
        const dx = xy[next] - xy[i],
          dy = xy[next + 1] - xy[i + 1],
          long = Math.sqrt(dx * dx + dy * dy);
        // Two points in one place: it goes on as it was heading.
        if (long > 1e-9) {
          bx = -dy / long;
          by = dx / long;
        }
      }
      if (!ax && !ay) {
        ax = bx;
        ay = by;
      }
      if (k < 0) continue;
      // Between the two stretches, as far out as their edges meet.
      const mx = ax + bx,
        my = ay + by,
        square = mx * mx + my * my,
        out =
          square > 1e-9
            ? half * Math.min(2 / square, LONGEST_MITRE / Math.sqrt(square))
            : 0;
      band.add(
        xy[i] - mx * out,
        xy[i + 1] - my * out,
        xy[i] + mx * out,
        xy[i + 1] + my * out,
      );
      ax = bx;
      ay = by;
    }
    band.fill(g);
  }
}
