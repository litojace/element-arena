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

  /** Draw it `width` wide, in the layer's fill style (not its line's). */
  fill(g: G, width: number) {
    const { xy, size, band } = this,
      half = width / 2;
    band.begin();
    // Across the stretch before the point, one long.
    let ax = 0,
      ay = 0;
    for (let i = 0; i < size; i += 2) {
      let bx = ax,
        by = ay;
      if (i + 2 < size) {
        const dx = xy[i + 2] - xy[i],
          dy = xy[i + 3] - xy[i + 1],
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
