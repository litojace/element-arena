import { COMMAND } from "./graphics-list/commands";
import { ownList } from "./graphics-list/stills";
import type { G } from "./fx-kits";

/**
 * A long shape between two edges (a ribbon, a drift of snow, a band of
 * light), as stations along it: a point on the one edge and a point on the
 * other. It is filled station by station, where a path round the same points
 * has to be cut into triangles anew each frame. Keep one and write over it.
 */
export class BandShape {
  private readonly at: Float64Array;
  constructor(private readonly stations: number) {
    this.at = new Float64Array(stations * 4);
  }

  /** Station `i`: (x, y) on its one edge and (x2, y2) on its other. */
  set(i: number, x: number, y: number, x2: number, y2: number) {
    const { at } = this,
      n = i * 4;
    at[n] = x;
    at[n + 1] = y;
    at[n + 2] = x2;
    at[n + 3] = y2;
  }

  /** Fill it in the layer's fill style, moved by (dx, dy). */
  fill(g: G, dx = 0, dy = 0) {
    const { at, stations } = this,
      list = ownList(g);
    if (list) {
      list.push(COMMAND.FILL_BAND, stations);
      for (let i = 0; i < at.length; i += 2)
        list.push(at[i] + dx, at[i + 1] + dy);
      return;
    }
    const edge = (side: number) =>
      Array.from({ length: stations }, (_, i) => ({
        x: at[i * 4 + side] + dx,
        y: at[i * 4 + side + 1] + dy,
      }));
    g.fillPoints([...edge(0), ...edge(2).reverse()], true);
  }
}
