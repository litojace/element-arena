import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { GOLD } from "../metal";
import { ostrichPlume, type OstrichPlume } from "./ostrich-plume";

/**
 * The fan of one tall feather that those nearest the king carried: a gilt
 * handle, a palm-shaped socket, the feather standing in it.
 */
export const featherFan = (
  k: Kit,
  {
    foot: [fx, fy],
    neck: [nx, ny],
    tip,
    tones,
    ink,
    half = [5, 10.4, 8],
  }: {
    foot: Pt;
    /** Where the handle ends and the feather begins. */
    neck: Pt;
    /** The quill on from there. */
    tip: readonly Pt[];
    tones: OstrichPlume["tones"];
    ink: string;
    half?: OstrichPlume["half"];
  },
) => {
  const lean = (Math.atan2(nx - fx, fy - ny) * 180) / Math.PI,
    d = `M${fx} ${fy}L${nx} ${ny}`;
  return (
    ostrichPlume(k, "fanfeather", {
      run: [[nx, ny], ...tip],
      half,
      tones,
    }) +
    line(d, ink, 5.6) +
    line(d, GOLD.base, 3.2) +
    `<g transform="translate(-.7 -.2)">${line(d, GOLD.lit, 1, 0.95)}</g>` +
    `<g transform="translate(${nx} ${ny}) rotate(${lean.toFixed(1)})">${k.form(
      "M-2.4 5H2.4Q3 0 9 -4.6Q5 -8.4 0 -5.4Q-5 -8.4 -9 -4.6Q-3 0 -2.4 5Z",
      k.linear(
        "socket",
        [-8, -6, 8, 4],
        [
          [0, GOLD.lit],
          [0.45, GOLD.base],
          [1, GOLD.deep],
        ],
      ),
      flat("M-1.6 3H1.6L0.8 -4H-0.8Z", GOLD.deep, 0.6),
      { kind: "seam" },
    )}</g>`
  );
};
