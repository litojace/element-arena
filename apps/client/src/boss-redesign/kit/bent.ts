// A flat drawing laid round a turned head: every point of its outline goes
// where the head takes it, so the half near us stays wide and the far half
// closes up, while the pen keeps its weight. Not bent, it is the plain path, to
// the pixel: the front view is drawn with the same lines.
import type { Pt } from "./view";

/** Where a place of the flat drawing shows once it is round the head. */
export type Bend = (p: Pt) => Pt;
/** Straight pieces to a bent curve. */
const STEPS = 14;

export class BentPath {
  readonly path = new Path2D();
  private last: Pt = { x: 0, y: 0 };
  constructor(private readonly bend?: Bend) {}

  moveTo(x: number, y: number) {
    this.last = { x, y };
    const p = this.at(x, y);
    this.path.moveTo(p.x, p.y);
  }
  lineTo(x: number, y: number) {
    const from = this.last;
    this.along(
      (t) => ({ x: from.x + (x - from.x) * t, y: from.y + (y - from.y) * t }),
      () => this.path.lineTo(x, y),
    );
  }
  quadraticCurveTo(cx: number, cy: number, x: number, y: number) {
    const a = this.last,
      mix = (from: number, over: number, to: number, t: number) =>
        (1 - t) ** 2 * from + 2 * t * (1 - t) * over + t * t * to;
    this.along(
      (t) => ({ x: mix(a.x, cx, x, t), y: mix(a.y, cy, y, t) }),
      () => this.path.quadraticCurveTo(cx, cy, x, y),
    );
  }
  bezierCurveTo(
    ax: number,
    ay: number,
    bx: number,
    by: number,
    x: number,
    y: number,
  ) {
    const s = this.last,
      mix = (p: number, q: number, r: number, e: number, t: number) =>
        (1 - t) ** 3 * p +
        3 * t * (1 - t) ** 2 * q +
        3 * t * t * (1 - t) * r +
        t ** 3 * e;
    this.along(
      (t) => ({ x: mix(s.x, ax, bx, x, t), y: mix(s.y, ay, by, y, t) }),
      () => this.path.bezierCurveTo(ax, ay, bx, by, x, y),
    );
  }
  /** A whole round, as its own closed piece. */
  round(x: number, y: number, rx: number, ry: number) {
    if (!this.bend) {
      this.path.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      return;
    }
    for (let i = 0; i <= 4 * STEPS; i++) {
      const a = (i / (4 * STEPS)) * Math.PI * 2,
        p = this.at(x + Math.cos(a) * rx, y + Math.sin(a) * ry);
      if (i) this.path.lineTo(p.x, p.y);
      else this.path.moveTo(p.x, p.y);
    }
  }
  closePath() {
    this.path.closePath();
  }

  private at(x: number, y: number): Pt {
    return this.bend ? this.bend({ x, y }) : { x, y };
  }
  private along(curve: (t: number) => Pt, plain: () => void) {
    if (!this.bend) plain();
    else
      for (let i = 1; i <= STEPS; i++) {
        const p = this.bend(curve(i / STEPS));
        this.path.lineTo(p.x, p.y);
      }
    this.last = curve(1);
  }
}
/** Draw a path of the flat drawing, bent if need be. */
export function bentPath(
  bend: Bend | undefined,
  draw: (p: BentPath) => void,
): Path2D {
  const p = new BentPath(bend);
  draw(p);
  return p.path;
}
/** How much of its width something small shows at a place. */
export const shownAt = (bend: Bend | undefined, { x, y }: Pt) =>
  bend ? Math.abs(bend({ x: x + 1, y }).x - bend({ x: x - 1, y }).x) / 2 : 1;
