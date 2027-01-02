import { bandFrontEnd, onEdge } from "../../props/edge-on";
import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import { headBand } from "../../nova-vanguard/kit/head-band";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { INDIGO, INK, PRISM, STRAP } from "./cloth";

const BAND: TiltedRing = {
  head: "auralynx",
  brow: 69,
  nape: 77,
  tall: 8,
  thick: 1.3,
};
/** A ray from the middle at an angle from straight up, between two reaches. */
const ray = (degrees: number, from: number, to: number) => {
  const a = ((degrees - 90) * Math.PI) / 180,
    at = (r: number) =>
      `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  return `M${at(from)}L${at(to)}`;
};
/**
 * A star sight: a quarter-circle's arc marked in degrees, one arm across it,
 * and the prism at its foot that parts a star's light in colors.
 */
const ARC = "M-17.4 -8A19 19 0 0 1 17.4 -8";
const sight = (k: Kit) => {
  const arc = ARC;
  return (
    line("M-17.4 -8L0 0L17.4 -8", INK, 6) +
    line("M-17.4 -8L0 0L17.4 -8", GOLD.deep, 3) +
    line(arc, INK, 9.4) +
    line(arc, GOLD.mid, 6) +
    line("M-16.6 -10.6A19 19 0 0 1 4 -20.6", GOLD.lit, 1.4) +
    line(
      [-50, -34, -18, 0, 18, 34, 50].map((a) => ray(a, 17, 19.6)).join(""),
      GOLD.deep,
      1.2,
    ) +
    line(ray(26, 0, 25), INK, 5.6) +
    line(ray(26, 0, 25), GOLD.lit, 2.6) +
    group(
      dot(0, 0, 3.4, 3.4, INK) + dot(0, 0, 2, 2, "#f59ae0"),
      "translate(11 -22.6)",
    ) +
    path("M0 -11.6L9.6 4.6Q0 8.4 -9.6 4.6Z", GOLD.mid, ' stroke-width="1.9"') +
    lit(
      flat(
        "M0 -8L6.8 3.6Q0 6 -6.8 3.6Z",
        k.linear(
          "prism",
          [-6, 0, 6, 0],
          [
            [0, "#ffffff"],
            [0.35, "#9cf0ff"],
            [0.7, "#a58cff"],
            [1, "#ffa9e6"],
          ],
        ),
      ) + line("M0 -8L-.8 4.6", "#ffffff", 1.2, 0.9),
      PRISM,
    )
  );
};
/** From the side: its plate narrow, the far rim of its arc behind the near one. */
const sightEdgeOn = (k: Kit) =>
  group(
    line(ARC, INK, 9.4) + line(ARC, GOLD.deep, 6),
    "translate(2.4 0) scale(.42 1)",
  ) + group(sight(k), "scale(.42 1)");
export const starSight = (k: Kit, dir: RedesignView) => {
  const [x, y] = ringEdges(BAND, dir)(0.5)[4];
  return (
    headBand(
      k,
      dir,
      BAND,
      STRAP,
      (run) =>
        line(run(0.1), GOLD.mid, 1.8) +
        line(run(0.9), GOLD.deep, 2.6) +
        line(run(0.9), GOLD.mid, 1.6),
    ) +
    (dir === "up"
      ? group(
          path("M-7 -5H7V5H-7Z", GOLD.mid, ' stroke-width="1.8"') +
            line("M-4.6 -2.8H4.6", GOLD.lit, 1.2) +
            dot(0, 0.6, 2, 2, INDIGO.deep),
          `translate(${x} ${y})`,
        )
      : dir === "left"
        ? onEdge({ ...bandFrontEnd(BAND), turn: 10 }, sightEdgeOn(k))
        : group(sight(k), `translate(${x} ${y - 1})`))
  );
};
