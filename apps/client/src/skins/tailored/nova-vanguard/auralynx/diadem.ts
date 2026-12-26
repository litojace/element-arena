import {
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { hexagon, shard } from "../kit/crystal";
import { headBand } from "../kit/head-band";
import { GLASS, INDIGO, PRISM, ROSE, SILVER } from "./cloth";

/** A guard's circlet: a silver band, and prisms standing up over the brow. */
const RING: TiltedRing = {
  head: "auralynx",
  brow: 68,
  nape: 76,
  tall: 7,
  thick: 1.2,
};
interface Stone {
  /** Where on the band, as a share from its middle. */
  u: number;
  wide: number;
  tall: number;
  rose?: boolean;
}
const FRONT_STONES: readonly Stone[] = [
  { u: -0.46, wide: 4.2, tall: 13, rose: true },
  { u: 0.46, wide: 4.2, tall: 13, rose: true },
  { u: -0.24, wide: 5.2, tall: 20 },
  { u: 0.24, wide: 5.2, tall: 20 },
  { u: 0, wide: 6.8, tall: 28 },
];
/** In profile the tallest is at the brow's end. */
const SIDE_STONES: readonly Stone[] = [
  { u: -0.16, wide: 4, tall: 12, rose: true },
  { u: -0.44, wide: 5, tall: 19 },
  { u: -0.74, wide: 5.4, tall: 27 },
];
export const diadem = (k: Kit, dir: RedesignView) => {
  const at = ringEdges(RING, dir),
    top = at(0.25);
  const onBand = (u: number): Pt => {
    const i = ((u + 1) / 2) * (top.length - 1),
      j = Math.min(top.length - 2, Math.floor(i)),
      s = i - j;
    return [
      top[j][0] + (top[j + 1][0] - top[j][0]) * s,
      top[j][1] + (top[j + 1][1] - top[j][1]) * s,
    ];
  };
  const stones =
    dir === "up" ? [] : dir === "left" ? SIDE_STONES : FRONT_STONES;
  const lean = (u: number) => (dir === "left" ? -14 + (u + 0.74) * 26 : u * 34);
  const middle = at(0.5)[dir === "left" ? 1 : 4];
  return `<g data-hat="worn">${
    lit(
      stones
        .map(({ u, wide, tall, rose }) => {
          const [x, y] = onBand(u);
          return group(
            shard(k, wide, tall, rose ? ROSE : GLASS),
            `translate(${x.toFixed(1)} ${(y + 2).toFixed(1)}) rotate(${lean(u).toFixed(1)})`,
          );
        })
        .join(""),
      PRISM,
    ) +
    headBand(
      k,
      dir,
      RING,
      { weave: "silk", base: SILVER.mid, light: SILVER.lit, deep: SILVER.deep },
      (run) =>
        line(run(0.2), "#ffffff", 1.2, 0.9) +
        line(run(0.62), INDIGO.base, 1.8, 0.8),
    ) +
    (dir === "up"
      ? group(
          path(hexagon(5.4), SILVER.mid, ' stroke-width="1.7"') +
            flat(hexagon(3.2), INDIGO.base),
          `translate(${middle[0]} ${middle[1]})`,
        )
      : group(
          path(hexagon(6.4), INDIGO.base, ' stroke-width="1.8"') +
            flat(hexagon(4), PRISM) +
            flat("M-2.6 -1.6L0 -3.4L.6 0L-2 1.4Z", "#ffffff", 0.9),
          `translate(${middle[0]} ${middle[1]}) scale(${dir === "left" ? 0.7 : 1} 1)`,
        ))
  }</g>`;
};
