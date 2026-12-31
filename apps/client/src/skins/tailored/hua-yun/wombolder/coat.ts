import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade } from "../../folds";
import type { Kit } from "../../types";
import { CUT, ROUND } from "../../wa-no-kokoro/wombolder/coat";
import { sideOf } from "../middle-jacket";
import { BLACK, GOLD, INK, MAGENTA, SHADE, WHITE } from "./cloth";

/**
 * A round-collar coat with a leather belt, one front caught up and tucked into
 * it to leave the leg free for the ball; white trousers under it.
 */
/** Caught up at the belt, its edge falls away to both sides of there. */
const TUCKED: Record<"down" | "left", { edge: readonly Pt[]; gone: string }> = {
  down: {
    edge: [
      [94, 176],
      [98, 164],
      [110, 152],
      [124, 157],
      [133, 165],
      [140, 175],
    ],
    gone: "V182H94Z",
  },
  left: {
    edge: [
      [104, 176],
      [100, 164],
      [87, 152],
      [75, 157],
      [67, 165],
      [60, 175],
    ],
    gone: "V182H104Z",
  },
};
/** The folds pulled up to where it is tucked in, and the trousers' own. */
const PULLED = {
  down: "M106 151Q98 155 92 163M114 151Q124 153 133 159",
  left: "M91 151Q100 155 105 163M83 151Q74 153 66 159",
  crease: { down: "M116 160Q118 166 117 174", left: "M82 160Q80 166 81 174" },
};
const lowered = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const { edge, gone } = TUCKED[dir],
    d = smooth(edge, false);
  return (
    path(
      d + gone,
      clothFill(k, "trousers", WHITE, [70, 154, 132, 170]),
      ' stroke="none"',
    ) +
    line(d, WHITE.deep, 11, 0.6) +
    line(PULLED.crease[dir], WHITE.deep, 1.5) +
    line(d, INK, 3.4) +
    line(d, GOLD.base, 1.5) +
    line(PULLED[dir], MAGENTA.deep, 1.6, 0.9)
  );
};
/** A plaque of gilt on the leather. */
const plaque =
  flat("M-3.6 -3H3.6V3H-3.6Z", INK) +
  flat("M-2.6 -2H2.6V2H-2.6Z", GOLD.base) +
  line("M-1.8 -1.2H1.4", GOLD.lit, 0.9);
const belt = (k: Kit, on: Drape, dir: RedesignView) =>
  k.form(
    on.band(142.6, 150.6),
    clothFill(k, "belt", BLACK, [62, 143, 138, 151]),
    line(on.level(144), BLACK.light, 1, 0.7),
    { outline: on.level(142.6) + on.level(150.6) },
  ) +
  (dir === "left" ? [-0.6, -0.1, 0.4] : [-0.6, -0.2, 0.2, 0.6])
    .map((u) => sewn(plaque, on.spot(u, 146.6)))
    .join("");
/** A round of cloth close to the neck, a white shirt's edge inside it. */
const collar = (dir: RedesignView) => {
  if (dir === "up") return "";
  const d =
    dir === "left"
      ? "M80 108Q88 121.6 98 122Q110 121 118 109"
      : "M78 108Q86 122 100 122.6Q114 122 122 108";
  return (
    flat(`${d}Z`, WHITE.base) +
    line(d, INK, 7) +
    line(d, MAGENTA.base, 4.4) +
    line(d, MAGENTA.light, 1.2, 0.8)
  );
};
export const coat = (dir: RedesignView) => (k: Kit) => {
  const side = dir === "left" ? "side" : "front",
    on = ROUND[side];
  return (
    k.form(
      CUT[sideOf(dir)],
      clothFill(k, "coat", MAGENTA, [66, 116, 134, 156]),
      (dir === "left" ? [0.5, 0.16] : [-0.62, 0.6, -0.24])
        .map((u, i) =>
          fold(k, `c${i}`, on.down(u, 128, 172), u < 0 ? -7 : 7, MAGENTA, {
            depth: 0.6,
          }),
        )
        .join("") +
        line(on.level(167), GOLD.base, 2) +
        lowered(k, dir) +
        fading(
          k,
          "coatfar",
          on.down(1, 108, 170),
          14,
          MAGENTA.deep,
          0.5,
          true,
        ) +
        collar(dir) +
        headShade(k, MAGENTA, SHADE),
    ) + belt(k, on, dir)
  );
};
