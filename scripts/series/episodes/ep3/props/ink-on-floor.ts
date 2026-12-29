/** The ink that creeps over the wet floor: black, with a cool wet edge, and
 *  a few fingers ahead of it. */
import { mixHex } from "../../../../../apps/client/src/champion-markings";
import { INK_COLORS } from "../../../props/ink-colors";
import { shoreOf } from "../../../props/shore";
import { newCanvas } from "../../../engine/paint";
import { CM, lying } from "../../ep2/kitchen/surfaces";
import { nearOf } from "../roof/pieces";
import type { Thing } from "../roof/placed-art";

const DENSE = 6,
  WET = "#cfe0ff";
export interface Spill {
  /** Its middle on the roof, and half as wide each way, in units. */
  x: number;
  y: number;
  rx: number;
  ry: number;
  turned?: number;
}
/** Painted from above: the picture's right is the roof's x. */
export function inkOnFloor(spills: readonly Spill[]): Thing {
  const from = (side: "x" | "y", way: 1 | -1) =>
    way *
    Math.max(
      ...spills.map(
        (it) => way * it[side] + it[side === "x" ? "rx" : "ry"] * 1.3,
      ),
    );
  const [x0, x1, back, front] = [
      from("x", -1),
      from("x", 1),
      from("y", -1),
      from("y", 1),
    ],
    { canvas, c } = newCanvas(
      (x1 - x0) * CM * DENSE,
      (front - back) * CM * DENSE,
    );
  c.scale(CM * DENSE, CM * DENSE);
  c.translate(-x0, -back);
  const all = new Path2D();
  for (const { turned, ...it } of spills) all.addPath(shoreOf(it, 0, turned));
  c.lineJoin = "round";
  c.lineWidth = 0.022;
  c.strokeStyle = INK_COLORS.mid;
  c.stroke(all);
  // The sky along the edge that is toward it; all the rest is black.
  c.fillStyle = mixHex(INK_COLORS.accent, WET, 0.45);
  c.fill(all);
  c.save();
  c.clip(all);
  c.filter = `blur(${0.008 * CM * DENSE}px)`;
  c.translate(0.018, -0.018);
  c.fillStyle = INK_COLORS.accent;
  c.fill(all);
  c.restore();
  return (lens) => [
    {
      art: canvas,
      corners: lying([x0, x1], [back, front], 0.006),
      near: nearOf(lens, x0, back) - 0.4,
    },
  ];
}
