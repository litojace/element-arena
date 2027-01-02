import type { Pt } from "../plaza-scene-types";

/**
 * How far an animal has strayed from its own round (px): it eases out to
 * somewhere and eases back, never at a jump. With nobody about it is 0, 0 and
 * the animal is on its round to the pixel.
 */
export class Stray implements Pt {
  x = 0;
  y = 0;
  private vx = 0;
  private vy = 0;

  /** On toward `to` (an offset from its round), at most `speed` px/s; `ease`:
   *  how quickly it takes to a new way (1/s). */
  step(dt: number, to: Pt, speed: number, ease: number) {
    const dx = to.x - this.x,
      dy = to.y - this.y,
      d = Math.hypot(dx, dy);
    if (d < 0.3 && !to.x && !to.y) {
      this.x = this.y = this.vx = this.vy = 0;
      return;
    }
    // Slower as it gets there.
    const go = d ? Math.min(speed, d * ease * 0.5) / d : 0,
      k = 1 - Math.exp(-dt * ease);
    this.vx += (dx * go - this.vx) * k;
    this.vy += (dy * go - this.vy) * k;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }
  /** Held back somewhere: it is there now (an offset from its round). */
  hold(to: Pt) {
    this.x = to.x;
    this.y = to.y;
  }
}
export const HOME: Pt = { x: 0, y: 0 };
