import { dot, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { TiltedRing } from "../../props/tilted-ring";
import { headband } from "../../starlight-idol/props/headband";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit } from "../../types";
import { BRASS, INK, LEATHER } from "./cloth";

const STRAP: TiltedRing = {
  head: "pyranda",
  brow: 66,
  nape: 73,
  tall: 5.4,
  thick: 0.6,
};
/** One round lens in a brass cup, on (0, 0), its light close round it. */
const lens = (k: Kit, name: string) =>
  softGlow(
    k,
    { name: `${name}-glow`, r: 20, color: "#ffc85a" },
    dot(0, 0, 12.4, 12.4, INK) +
      dot(0, 0, 10.6, 10.6, BRASS.base) +
      line("M-8.4 -4Q-6 -9 0 -9.2", BRASS.light, 1.6) +
      dot(0, 0, 8.4, 8.4, INK) +
      dot(
        0,
        0,
        7.2,
        7.2,
        k.radial(
          name,
          [-1, -2, 10],
          [
            [0, "#fff8c8"],
            [0.45, "#ffc23c"],
            [1, "#f07a1e"],
          ],
        ),
      ) +
      line("M-4.4 0L0.4 -5M-1.6 2.6L3 -2.4", "#ffffff", 1.7, 0.9),
  );
const PLACES = {
  down: {
    bridge: "M91 61.4H109",
    at: [
      [85, 61, 1],
      [115, 61, 1],
    ],
  },
  left: {
    bridge: "M66 63L74 62",
    at: [
      [64, 63.4, 0.5],
      [79, 61, 0.86],
    ],
  },
} as const;
/** Two round lenses pushed up on the brow, on a leather strap. */
export const aviatorGoggles = (k: Kit, dir: RedesignView) => {
  const strap = headband(k, dir, STRAP, LEATHER);
  if (dir === "up") return strap;
  const { bridge, at } = PLACES[dir];
  return (
    strap +
    line(bridge, INK, 6) +
    line(bridge, BRASS.deep, 3) +
    at
      .map(([x, y, wide], i) =>
        group(lens(k, `lens${i}`), `translate(${x} ${y}) scale(${wide} 1)`),
      )
      .join("")
  );
};
