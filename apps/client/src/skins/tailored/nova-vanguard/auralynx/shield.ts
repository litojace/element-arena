import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { lit } from "../../glow";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { hexagon } from "../kit/crystal";
import { corpsStar } from "../kit/light";
import { INDIGO, PRISM, SILVER } from "./cloth";

/** A pane of light in a silver frame, cut in facets round the corps star. */
const pane = (k: Kit, r: number, wide: number) =>
  path(hexagon(r + 3, wide), SILVER.mid, ' stroke-linejoin="round"') +
  line(hexagon(r + 1.6, wide), "#ffffff", 1.3, 0.85) +
  lit(
    flat(
      hexagon(r, wide),
      k.linear(
        "pane",
        [-r, -r, r, r],
        [
          [0, "#f2feff"],
          [0.4, "#a5f0ff"],
          [0.75, "#a9a2ff"],
          [1, "#f3b8f0"],
        ],
      ),
    ) +
      line(
        `${hexagon(r * 0.6, wide)}${[0, 1, 2, 3, 4, 5]
          .map((i) => {
            const a = (Math.PI * (i * 2 - 3)) / 6,
              at = (s: number) =>
                `${(Math.cos(a) * r * s * wide).toFixed(1)} ${(Math.sin(a) * r * s).toFixed(1)}`;
            return `M${at(0.6)}L${at(1)}`;
          })
          .join("")}`,
        "#ffffff",
        1.3,
        0.9,
      ),
    PRISM,
  ) +
  group(corpsStar(6, "#ffe9a8", INDIGO.base), `scale(${wide} 1)`);
/** Its back, as its keeper sees it: a dark plate, and the strap it is worn by. */
const back = (r: number) =>
  path(hexagon(r + 3), SILVER.deep, "") +
  flat(hexagon(r), INDIGO.base) +
  line(hexagon(r), PRISM, 1.6, 0.9);
const WORN: Record<
  RedesignView,
  readonly [x: number, y: number, wide: number]
> = {
  down: [52, 141, 0.92],
  left: [61, 141, 0.7],
  up: [148, 141, 0.92],
};
/** On an arm that hangs before the rig turns it out. */
const RAISED: typeof WORN = {
  down: [63, 146, 0.92],
  left: WORN.left,
  up: [137, 146, 0.92],
};
/** Strapped round the forearm of the paw that does not strike. */
export const armShield = ({
  dir,
  armsDir,
  arms,
}: TailorView): TailoredLayers => {
  // In profile the arm it is on, the far one, stays where it is.
  const [x, y, wide] = (arms === "raised" ? RAISED : WORN)[dir],
    drawn = (art: string) =>
      slungProp("shield", group(art, `translate(${x} ${y})`));
  if (armsDir === "up") return { armR: { under: () => drawn(back(16)) } };
  return {
    armL: { over: (k) => drawn(pane(k, 16, wide)) },
  };
};
