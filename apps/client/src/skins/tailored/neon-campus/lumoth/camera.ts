import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { CASE, INK, SILVER } from "./cloth";
import { softLight } from "../props/soft-light";

/** An old film camera, its middle at (0, 0): silver above, black hide below. */
const camera = (k: Kit) =>
  path("M-6 -8.4L-4.4 -13H4.4L6 -8.4Z", SILVER.mid) +
  flat("M-3 -11.4H3V-9.4H-3Z", "#7fd4ea") +
  path("M8.4 -9V-11.6H13V-9Z", "#e8503f", ' stroke-width="1.7"') +
  k.form(
    "M-15.4 -8.6H15.4Q17 -8.6 17 -7V8Q17 10 15 10H-15Q-17 10 -17 8V-7Q-17 -8.6 -15.4 -8.6Z",
    k.linear(
      "hide",
      [-14, -4, 14, 10],
      [
        [0, CASE.lit],
        [0.35, CASE.mid],
        [1, CASE.deep],
      ],
    ),
    flat("M-20 -10H20V-3.6H-20Z", SILVER.mid) +
      line("M-16 -7H16", SILVER.lit, 1.5) +
      line("M-18 -3.6H18", SILVER.deep, 1.3) +
      dot(-12.4, -6, 1.8, 1.8, "#7fd4ea"),
  ) +
  softLight(k, [0, 1.4, 17], "#8fe9ff") +
  dot(0, 1.4, 9.6, 9.6, INK) +
  dot(0, 1.4, 8, 8, SILVER.mid) +
  dot(0, 1.4, 6.4, 6.4, CASE.deep) +
  dot(
    0,
    1.4,
    4.9,
    4.9,
    k.radial(
      "lens",
      [-1.4, -0.4, 6],
      [
        [0, "#b9f3ff"],
        [0.5, "#4fc0ee"],
        [1, "#1d2f63"],
      ],
    ),
  ) +
  dot(-1.8, -0.8, 1.6, 1.4, "#ffffff");
const HANGS: Record<"down" | "left", { strap: string; at: string }> = {
  down: {
    strap: "M83 110Q80 126 85.4 139M117 110Q120 126 114.6 139",
    at: "translate(100 146) scale(1.16)",
  },
  left: {
    strap: "M77 112Q70 128 71.6 139M98 116Q97 128 93 139",
    at: "translate(81 146) scale(.93 1.16)",
  },
};
/** Hung round its neck, ready for the shot. */
export const slungCamera = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const { strap, at } = HANGS[dir];
  return (
    line(strap, INK, 5) + line(strap, "#a35a32", 2.8) + group(camera(k), at)
  );
};
