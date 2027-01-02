import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lensesAside, type LensAside } from "../../props/lenses-aside";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { headBand } from "../kit/head-band";
import { corpsStar } from "../kit/light";
import { CARBON, CHANNEL, FLAME, INK, LANE, SILVER } from "./cloth";

const STRAP: TiltedRing = {
  head: "coilemur",
  brow: 67,
  nape: 74,
  tall: 8,
  thick: 1.2,
};
/** One swept lens, on the viewer's right of the bridge. */
const FRAME = "M2 -6Q5 -12 14 -11.6Q26 -11 32 -3Q29 7 17 7.6Q6 8 2.6 2Z";
const lens = (k: Kit, name: string) =>
  k.form(
    FRAME,
    CARBON.base,
    line("M5 -7.4Q8 -10 15 -9.4Q24 -9 28.6 -3.6", CARBON.light, 1.3),
  ) +
  k.form(
    "M5.4 -4.4Q8 -8.4 14.6 -8.2Q23.6 -7.8 28 -2.4Q25 4 16.6 4.4Q8.4 4.6 6 .6Z",
    k.linear(
      name,
      [6, -8, 26, 5],
      [
        [0, "#fff3c4"],
        [0.35, FLAME.base],
        [0.7, "#e2509a"],
        [1, "#5a4fd0"],
      ],
    ),
    flat("M9 5L13 -9H16.6L12.6 5ZM16 5L20 -9H21.6L17.6 5Z", "#ffffff", 0.55),
    { extra: ' stroke-width="1.7"' },
  );
/** From the side each starts at the bridge: the far one goes off round the brow. */
const ASIDE = {
  far: { at: [71, 61.6], turn: 14, wide: -0.34, size: 1.1 },
  near: { at: [69, 61.4], turn: 6, wide: 0.66, size: 1.1 },
} satisfies Record<string, LensAside>;
/** Racing goggles, pushed up off its eyes. */
export const goggles = (k: Kit, dir: RedesignView) => {
  const strap = headBand(
    k,
    dir,
    STRAP,
    CARBON,
    (run) => line(run(0.32), LANE, 1.5) + line(run(0.7), FLAME.base, 1.7),
  );
  const [x, y] = ringEdges(STRAP, dir)(0.5)[dir === "left" ? 2 : 4];
  if (dir === "up")
    return (
      strap +
      group(
        dot(0, 0, 6.6, 6.6, INK) +
          dot(0, 0, 5.2, 5.2, SILVER.mid) +
          corpsStar(4.2, LANE, CHANNEL),
        `translate(${x} ${y})`,
      )
    );
  return (
    strap +
    (dir === "left"
      ? lensesAside(ASIDE, {
          shape: FRAME,
          wall: CARBON.deep,
          face: lens(k, "l"),
          deep: 2.6,
        })
      : group(
          line("M-4 -3Q0 -6 4 -3", INK, 6) +
            line("M-4 -3Q0 -6 4 -3", SILVER.mid, 3) +
            lens(k, "r") +
            group(lens(k, "l"), "scale(-1 1)"),
          "translate(100 62) scale(1 1.12)",
        ))
  );
};
