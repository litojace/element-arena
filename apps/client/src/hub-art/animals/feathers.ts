import { dice, type Brushes, type Ctx } from "./kit";

/** One feather lying from (x, y) along `a`: its vane, a pale edge and the
 *  shade it throws on the next. */
export function feather(
  g: Ctx,
  x: number,
  y: number,
  a: number,
  long: number,
  wide: number,
  c: string,
  edge: string,
) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(0, -wide * 0.4);
  g.quadraticCurveTo(long * 0.7, -wide * 0.62, long, 0);
  g.quadraticCurveTo(long * 0.7, wide * 0.62, 0, wide * 0.4);
  g.closePath();
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = 0.38;
  g.beginPath();
  g.moveTo(long * 0.2, wide * 0.5);
  g.quadraticCurveTo(long * 0.75, wide * 0.6, long, 0);
  g.stroke();
  g.restore();
}

/** Rows of small rounded feathers over a patch, like tiles. */
export function plumage(
  g: Ctx,
  o: {
    box: [x0: number, y0: number, x1: number, y1: number];
    step: number;
    seed: number;
    lie: (x: number, y: number) => number;
    c: (x: number, y: number, r: number) => string | null;
    edge: string;
    long?: number;
  },
) {
  const r = dice(o.seed),
    [x0, y0, x1, y1] = o.box,
    long = o.long ?? o.step * 1.5;
  // From the tail forward, so each lies over the one behind it.
  for (let x = x0; x <= x1; x += o.step)
    for (let y = y0, k = 0; y <= y1; y += o.step * 0.8, k++) {
      const px = x + (k % 2) * o.step * 0.5,
        c = o.c(px, y, r());
      if (c) feather(g, px, y, o.lie(px, y), long, o.step * 0.95, c, o.edge);
    }
}

/** Down: short soft strokes. */
export const down = (
  B: Brushes,
  g: Ctx,
  n: number,
  seed: number,
  box: [number, number, number, number],
  lie: (x: number, y: number) => number,
  ink: (x: number, y: number, r: number) => string | null,
) => B.fur(g, { n, seed, box, lie, ink, len: [0.9, 1.8], w: 0.38 });
