/** The top of the Treehouse's table: what stands on it, and its shade there. */
import type { Point } from "../engine/arms";
import { asLayer } from "../engine/watched-layers";
import { TABLE } from "./furniture";

/** Whether what has its middle there stands on the table's top. */
export const isOnTable = ({ x, y }: Point) =>
  Math.abs(x - TABLE.x) < TABLE.rx && y < TABLE.top;
/** Whether those feet are on its top. */
export const standsOnTop = ({ x, y }: Point) =>
  Math.hypot((x - TABLE.x) / TABLE.rx, (y - TABLE.top) / TABLE.ry) < 1;

/** The shade of what is `isOn` the table falls on its top, not past it. */
export function shadeOnTable(
  c: CanvasRenderingContext2D,
  isOn: boolean,
  shade: () => void,
) {
  c.save();
  if (isOn) {
    c.beginPath();
    c.ellipse(TABLE.x, TABLE.top, TABLE.rx, TABLE.ry, 0, 0, 7);
    c.clip();
  }
  if (isOn)
    asLayer(
      c,
      { name: "a shade on the table", shade: true, fallsOn: "the table" },
      shade,
    );
  else shade();
  c.restore();
}
