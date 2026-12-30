/** Cloth on somebody's back that something pulls at: drawn out to one small
 *  point where it sticks, with folds that run together there. In cm from their
 *  feet, on their own sheet. */
import type { DrawsOn } from "../cast/roof-actors";
import { penAt, type OnSheet } from "./on-sheet";

export interface PulledCloth {
  /** Where the coat's back begins to give, above and below, and the point. */
  from: readonly [OnSheet, OnSheet];
  to: OnSheet;
}
/** Voltkit's coat: its own light, its shade, and its line. */
const COLORS = { lit: "#f6c544", shade: "#b87d1c", line: "#5e3d12" } as const,
  LINE = 0.95,
  /** How blunt the point is, in cm; and how far its edges sag inward. */
  POINT = 1.3,
  SAGS = 0.34;
/** Folds, as shares of the way from the upper edge to the lower. */
const FOLDS = [0.3, 0.58, 0.8] as const;

const between = (a: OnSheet, b: OnSheet, k: number): OnSheet => ({
  x: a.x + (b.x - a.x) * k,
  up: a.up + (b.up - a.up) * k,
});
export const pulledCloth =
  ({ from: [above, below], to }: PulledCloth): DrawsOn =>
  ({ c, p }) => {
    const middle = between(above, below, 0.5),
      sagging = (edge: OnSheet) =>
        between(between(edge, to, 0.55), between(middle, to, 0.55), SAGS),
      down = Math.sign(above.up - below.up),
      edge = (path: Path2D, a: OnSheet, side: number) => {
        const by = sagging(a);
        path.moveTo(a.x, -a.up);
        path.quadraticCurveTo(by.x, -by.up, to.x, -to.up + side * POINT);
      },
      whole = new Path2D(),
      edges = new Path2D(),
      folds = new Path2D(),
      sagAbove = sagging(above),
      sagBelow = sagging(below);
    whole.moveTo(above.x, -above.up);
    whole.quadraticCurveTo(
      sagAbove.x,
      -sagAbove.up,
      to.x,
      -to.up - down * POINT,
    );
    whole.lineTo(to.x, -to.up + down * POINT);
    whole.quadraticCurveTo(sagBelow.x, -sagBelow.up, below.x, -below.up);
    whole.closePath();
    edge(edges, above, -down);
    edge(edges, below, down);
    edges.moveTo(to.x, -to.up - POINT);
    edges.lineTo(to.x, -to.up + POINT);
    for (const k of FOLDS) {
      const start = between(above, below, k),
        near = between(start, to, 0.16);
      folds.moveTo(near.x, -near.up);
      const end = between(start, to, 0.86);
      folds.lineTo(end.x, -end.up);
    }
    c.save();
    penAt(c, p, { x: 0, up: 0 });
    c.lineCap = c.lineJoin = "round";
    const light = c.createLinearGradient(
      ...([above.x, -above.up] as const),
      ...([below.x, -below.up] as const),
    );
    light.addColorStop(0, COLORS.lit);
    light.addColorStop(1, COLORS.shade);
    c.fillStyle = light;
    c.fill(whole);
    c.strokeStyle = COLORS.shade;
    c.lineWidth = LINE * 0.8;
    c.stroke(folds);
    c.strokeStyle = COLORS.line;
    c.lineWidth = LINE;
    c.stroke(edges);
    c.restore();
  };
