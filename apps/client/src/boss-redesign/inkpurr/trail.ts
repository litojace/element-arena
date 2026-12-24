// The spots of ink Inkpurr leaves behind him as he drifts: a short trail on
// the floor that dries behind him.
import type { Pt } from "../kit/view";
import { stain, type Shown } from "./runs";

/** Pixels from one spot to the next, and seconds one takes to dry. */
const APART = 34;
const DRIES = 1.5;
/** Further than this in one step he was moved, not drifting. */
const LEAP = 60;
const MOST = 5;

/** One body's trail: call `step` every frame with where it stands. */
export class InkTrail {
  private spots: { at: Pt; since: number; id: number }[] = [];
  private last?: Pt;
  private dropped = 0;

  /** What shows of it now, in pixels from where he stands. */
  step({ x, y }: Pt, clock: number, leaves: boolean): Shown[] {
    const at = { x, y };
    const gone = this.last
      ? Math.hypot(at.x - this.last.x, at.y - this.last.y)
      : 0;
    if (!this.last || gone > LEAP) this.last = at;
    else if (gone > APART) {
      if (leaves) this.spot(this.last, clock);
      this.last = at;
    }
    this.spots = this.spots.filter(
      ({ since }) => clock >= since && clock - since < DRIES,
    );
    return this.spots.map((s) =>
      stain(`trail${s.id}`, s.at.x - x, s.at.y - y, (clock - s.since) / DRIES),
    );
  }
  private spot(at: Pt, since: number) {
    // A little to each side by turns, not in one line.
    const id = this.dropped++ % MOST,
      aside = id % 2 ? 7 : -6;
    this.spots.push({
      at: { x: at.x + aside, y: at.y + aside / 2 },
      since,
      id,
    });
  }
}
