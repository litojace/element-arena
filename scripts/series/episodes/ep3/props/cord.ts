/** A short brown cord that sags between two spots at one depth: what a bag is
 *  dragged by. */
import { newCanvas } from "../../../engine/paint";
import type { Place } from "../../ep2/kitchen/lens";
import { CM } from "../../ep2/kitchen/surfaces";
import { upright, type Thing } from "../roof/placed-art";

const DENSE = 9,
  /** Round it, in cm. */
  ROOM = 8;
const STROKES = [
  ["#4a2a12", 2.7],
  ["#d9a866", 1.5],
] as const;
/** The knot at its far end, in cm. */
const KNOT = 2.1;
/** So long is it, in cm: closer together, it hangs down the more. */
const LONG = 30;

export function cord(
  from: Place,
  to: Place,
  { taut }: { taut?: number } = {},
): Thing {
  const right = (to.x - from.x) * CM,
    down = (from.up - to.up) * CM,
    apart = Math.hypot(right, down),
    // (`taut`: so much longer than the way, however long that is.)
    long = taut ? apart * taut : LONG,
    sags = Math.sqrt(Math.max(0, long ** 2 - apart ** 2)) / 2,
    x = Math.min(0, right) - ROOM,
    y = Math.min(0, down) - ROOM,
    w = Math.abs(right) + 2 * ROOM,
    h = Math.abs(down) + sags + 2 * ROOM,
    { canvas, c } = newCanvas(w * DENSE, h * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(-x, -y);
  c.lineCap = "round";
  for (const [color, wide] of STROKES) {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(right / 2, down / 2 + sags, right, down);
    c.stroke();
  }
  // Tied on: a knot with two short ends.
  c.lineWidth = 1.1;
  c.fillStyle = STROKES[1][0];
  c.strokeStyle = STROKES[0][0];
  for (const [dx, dy, r] of [
    [1.6, 2.2, KNOT * 0.55],
    [-0.8, 2.6, KNOT * 0.5],
    [0, 0, KNOT],
  ] as const) {
    c.beginPath();
    c.arc(right + dx, down + dy, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  return (lens) => [
    upright(lens, { canvas, x, y, w, h }, { at: from, moves: true }),
  ];
}
