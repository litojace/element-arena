import { COMMAND } from "./commands";
import { ownList } from "./stills";
import type { G } from "../fx-kits";

/**
 * Fill the four-cornered shape round these points, in the layer's fill style.
 * It must be convex: it is cut across from its first corner to its third.
 */
export function fillQuad(
  g: G,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
) {
  const list = ownList(g);
  if (list) list.push(COMMAND.FILL_BAND, 2, x0, y0, x1, y1, x3, y3, x2, y2);
  else
    g.fillTriangle(x0, y0, x1, y1, x2, y2).fillTriangle(x0, y0, x2, y2, x3, y3);
}

/** One edge of a strip: its points along it. */
export type Edge = readonly { x: number; y: number }[];
/**
 * Fill the strip between two edges of as many points each, in the layer's
 * fill style, moved down by `drop`: what a path out along the one and back
 * along the other fills, without having to be cut into triangles first.
 */
export function fillBetween(g: G, one: Edge, other: Edge, drop = 0) {
  const n = one.length;
  if (other.length !== n)
    throw new Error(
      `fillBetween: edges of ${n} and ${other.length} points don't pair up`,
    );
  if (n < 2) return;
  const list = ownList(g);
  if (!list) {
    const points = [...one, ...[...other].reverse()];
    g.fillPoints(
      drop ? points.map(({ x, y }) => ({ x, y: y + drop })) : points,
      true,
    );
    return;
  }
  list.push(COMMAND.FILL_BAND, n);
  for (let i = 0; i < n; i++)
    list.push(one[i].x, one[i].y + drop, other[i].x, other[i].y + drop);
}

/**
 * A long shape between two edges (a ribbon, a drift of snow, a tongue of
 * fire), as stations along it: a point on the one edge and a point on the
 * other. It is filled station by station, where a path round the same points
 * has to be cut into triangles anew each frame. Keep one and write over it.
 */
export class BandShape {
  /** x, y on the one edge and x, y on the other, of each station. */
  private at = new Float64Array(4 * 32);
  private size = 0;

  /** Start over, with no station. */
  begin() {
    this.size = 0;
    return this;
  }
  get stations() {
    return this.size / 4;
  }

  /** The next station: (x, y) on its one edge and (x2, y2) on its other. */
  add(x: number, y: number, x2: number, y2: number) {
    if (this.size === this.at.length) {
      const more = new Float64Array(this.at.length * 2);
      more.set(this.at);
      this.at = more;
    }
    const { at, size } = this;
    at[size] = x;
    at[size + 1] = y;
    at[size + 2] = x2;
    at[size + 3] = y2;
    this.size += 4;
  }

  /** Fill it in the layer's fill style, moved by (dx, dy). */
  fill(g: G, dx = 0, dy = 0) {
    const { at, size, stations } = this;
    if (stations < 2) return;
    const list = ownList(g);
    if (list) {
      list.push(COMMAND.FILL_BAND, stations);
      for (let i = 0; i < size; i += 2) list.push(at[i] + dx, at[i + 1] + dy);
      return;
    }
    g.fillPoints(this.outline(dx, dy), true);
  }

  /** Its outline, moved by (dx, dy): out along the one edge, back the other. */
  outline(dx = 0, dy = 0) {
    const edge = (side: number) =>
      Array.from({ length: this.stations }, (_, i) => ({
        x: this.at[i * 4 + side] + dx,
        y: this.at[i * 4 + side + 1] + dy,
      }));
    return [...edge(0), ...edge(2).reverse()];
  }
}
