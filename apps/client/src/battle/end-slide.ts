import type { Vec } from "../../../../packages/shared/src/index";
import { Shoves, slideMs } from "./shove";

/**
 * The push that ends a round. Outside play everyone is drawn where the
 * snapshot has them, at once, so the last blow's victim would leap to where
 * it was knocked. It slides there instead, from where it was drawn, on the
 * fight's clock (a knock-out's hit-stop holds it too).
 */
export class EndSlides {
  private slides = new Map<string, Shoves>();
  /** Where each slide began. */
  private starts = new Map<string, Vec>();
  /** The round ended with `id` knocked from where it is `drawn` to `to`. */
  begin(id: string, drawn: Vec, to: Vec) {
    const dx = to.x - drawn.x,
      dy = to.y - drawn.y;
    const slide = new Shoves();
    slide.add(dx, dy, 0, slideMs(Math.hypot(dx, dy)));
    this.slides.set(id, slide);
    this.starts.set(id, { x: drawn.x, y: drawn.y });
  }
  /** Where to draw `id`, at `to` in the snapshot, at `clock` ms. */
  drawn(id: string, to: Vec, clock: number): Vec {
    const slide = this.slides.get(id);
    return slide
      ? slide.drawn(slide.without(to), 0, clock)
      : { x: to.x, y: to.y };
  }
  slid(id: string): Vec | undefined {
    return this.slides.get(id)?.slid;
  }
  /** What `slid` reads once the body is drawn at `spot` (InterpolationBuffer). */
  slidAt(id: string, spot: Vec): Vec | undefined {
    const start = this.starts.get(id);
    return start && { x: spot.x - start.x, y: spot.y - start.y };
  }
  sliding(id: string) {
    return this.slides.get(id)?.sliding ?? false;
  }
  clear() {
    this.slides.clear();
    this.starts.clear();
  }
}
