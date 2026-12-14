/**
 * A Legendary's or a Mythical's trail where there is no effects engine
 * (the Plaza's canvas): glowing dots left behind it as it runs, as a fight
 * leaves them (pet-follow.ts, through the effects engine). A pool of a few
 * dots, reused: nothing is made a frame.
 */

/** A dot every so often while it moves (s), and how long each lasts (s). */
const EVERY = 0.09;
const LIFE = 0.5;
/** Enough for one dot's life. */
const POOL = 8;

interface Dot {
  x: number;
  y: number;
  /** Seconds left; 0: free. */
  left: number;
  size: number;
}

export class PetTrail {
  private dots: Dot[] = Array.from({ length: POOL }, () => ({
    x: 0,
    y: 0,
    left: 0,
    size: 0,
  }));
  private wait = 0;
  private next = 0;
  /**
   * Move on `dt` s: a new dot at its feet (x, y) every EVERY s while it
   * `moving`; the dots age either way.
   */
  step(dt: number, x: number, y: number, moving: boolean) {
    for (const d of this.dots) d.left = Math.max(0, d.left - dt);
    if (!moving) {
      this.wait = 0;
      return;
    }
    this.wait -= dt;
    if (this.wait > 0) return;
    this.wait = EVERY;
    const d = this.dots[this.next]!;
    this.next = (this.next + 1) % POOL;
    d.x = x;
    d.y = y;
    d.left = LIFE;
    d.size = 1.8 + ((this.next * 7) % 5) * 0.2;
  }
  /** Its dots on `g`, `k` px a unit (a soft glow round a bright middle). */
  draw(
    g: CanvasRenderingContext2D,
    color: string,
    k = 1,
    /** A darker edge, so it shows on a light floor too. */
    edge?: string,
  ) {
    const prev = g.globalAlpha;
    g.fillStyle = color;
    if (edge) {
      g.strokeStyle = edge;
      g.lineWidth = 0.8 * k;
    }
    for (const d of this.dots) {
      if (d.left <= 0) continue;
      const a = d.left / LIFE,
        r = d.size * k * (0.6 + 0.4 * a);
      g.globalAlpha = prev * a * 0.35;
      g.beginPath();
      g.arc(d.x, d.y, r * 2.2, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = prev * a * 0.95;
      g.beginPath();
      g.arc(d.x, d.y, r, 0, Math.PI * 2);
      g.fill();
      if (edge) g.stroke();
    }
    g.globalAlpha = prev;
  }
  /** None left (a teleport, a new place). */
  clear() {
    for (const d of this.dots) d.left = 0;
    this.wait = 0;
  }
}
