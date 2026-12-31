import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { INK, IRON } from "./cloth";

/** A strap of iron along `d`, cut square at its ends, its rivets where given. */
const strap = (d: string, rivets: readonly (readonly [number, number])[]) => {
  const run = (color: string, wide: number, more = "") =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}"${more}/>`;
  return (
    run(INK, 9.6) +
    run(IRON.mid, 6) +
    run(IRON.lit, 1.4, ' opacity=".85" transform="translate(-1.6 0)"') +
    rivets
      .map(
        ([x, y]) =>
          dot(x, y, 2, 2, IRON.deep) +
          dot(x - 0.4, y - 0.5, 1.1, 1.1, IRON.lit),
      )
      .join("")
  );
};
/** A round window in brass, lamplight and a cloud behind the glass. */
const porthole = (k: Kit, r: number) =>
  dot(0, 0, r + 5.6, r + 5.6, INK) +
  dot(
    0,
    0,
    r + 3.8,
    r + 3.8,
    k.linear(
      "rim",
      [-r, -r, r, r],
      [
        [0, GOLD.lit],
        [0.5, GOLD.mid],
        [1, GOLD.deep],
      ],
    ),
  ) +
  [0, 60, 120, 180, 240, 300]
    .map((a) => {
      const t = ((a + 30) * Math.PI) / 180;
      return dot(
        Math.cos(t) * (r + 2),
        Math.sin(t) * (r + 2),
        1.2,
        1.2,
        GOLD.deep,
      );
    })
    .join("") +
  dot(0, 0, r, r, INK) +
  lit(
    dot(
      0,
      0,
      r - 1.6,
      r - 1.6,
      k.radial(
        "glass",
        [-r * 0.3, -r * 0.3, r * 1.4],
        [
          [0, "#fff7cf"],
          [0.5, "#ffd772"],
          [1, "#f39b3a"],
        ],
      ),
    ) +
      flat(
        `M${-r * 0.7} ${r * 0.4}Q${-r * 0.7} 0 ${-r * 0.25} ${r * 0.06}Q0 ${-r * 0.4} ${r * 0.34} 0Q${r * 0.8} 0 ${r * 0.7} ${r * 0.4}Z`,
        "#ffffff",
        0.8,
      ),
    "#ffd772",
  ) +
  line(
    `M${-r * 0.6} ${-r * 0.2}Q${-r * 0.44} ${-r * 0.62} 0 ${-r * 0.7}`,
    "#ffffff",
    2.2,
  );
/** Its shell as a ship's hull: iron straps from moss to rim, a window between. */
const HULL: Record<RedesignView, (k: Kit) => string> = {
  down: () => "",
  left: (k) =>
    strap("M134 124Q143 142 139 160", [
      [138, 131],
      [140.6, 143],
      [139.8, 155],
    ]) + group(porthole(k, 9), "translate(149.4 143) rotate(6) scale(.5 1)"),
  up: (k) =>
    strap("M77 117Q66 142 76 164", [
      [73.6, 126],
      [71.4, 143],
      [74, 160],
    ]) +
    strap("M123 117Q134 142 124 164", [
      [126.4, 126],
      [128.6, 143],
      [126, 160],
    ]) +
    group(porthole(k, 12.6), "translate(100 146)"),
};
export const hull = (k: Kit, dir: RedesignView) => {
  const drawn = HULL[dir](k);
  return drawn && slungProp("hull", drawn);
};
