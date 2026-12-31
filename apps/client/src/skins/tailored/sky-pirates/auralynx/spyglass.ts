import { dot, flat, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { INK, PRISM, STRAP } from "./cloth";

/** A spyglass drawn out, its eyepiece at (0, 0): three tubes, each wider. */
export const spyglass = (k: Kit, long: number) => {
  const brass = k.linear(
      "brass",
      [-8, 0, 8, 0],
      [
        [0, GOLD.lit],
        [0.45, GOLD.mid],
        [1, GOLD.deep],
      ],
    ),
    leather = k.linear(
      "hide",
      [-7, 0, 7, 0],
      [
        [0, STRAP.light],
        [0.4, STRAP.base],
        [1, STRAP.deep],
      ],
    );
  const tube = (from: number, to: number, wide: number, fill: string) =>
    k.form(
      `M${-wide} ${-from}V${-to}Q0 ${-to - 1.6} ${wide} ${-to}V${-from}Q0 ${-from + 1.6} ${-wide} ${-from}Z`,
      fill,
      line(`M${-wide * 0.42} ${-from}V${-to}`, "#ffffff", 1.3, 0.5),
    );
  const joint = (at: number, wide: number) =>
    tube(at - 2.6, at + 2.6, wide, brass);
  const wide = long * 0.42;
  return (
    tube(0, wide, 3.8, brass) +
    joint(1.6, 5) +
    tube(wide, long - 16, 5.2, leather) +
    joint(wide, 6) +
    tube(long - 16, long, 6.8, brass) +
    joint(long - 16, 7.6) +
    joint(long - 1, 8.4) +
    dot(0, -long - 1.4, 6.8, 2.6, INK) +
    dot(0, -long - 1.4, 5.4, 1.7, PRISM) +
    flat(
      `M-4 ${-long - 1.6}Q-2 ${-long - 3} 0 ${-long - 2.8}L-1.4 ${-long - 1}Z`,
      "#ffffff",
    )
  );
};
