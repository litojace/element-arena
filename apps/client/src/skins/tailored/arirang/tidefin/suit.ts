import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";

import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, stitches } from "../../folds";
import { seatOf } from "../../trousers";
import type { Kit, TailorView } from "../../types";
import { jeogori } from "../jeogori";
import { INK, SHADE, SUIT, WHITE } from "./cloth";

/**
 * What the divers of Jeju wore before rubber suits: a narrow white jacket
 * (muljeoksam), and over it a dark cotton suit (mulsojungi) with one strap,
 * open down the other side, where knots of cloth close it.
 */
const FOOT = 157;
/** Its upper edge, from the strap down under the bare arm. */
const EDGE: Record<TailorView["facing"], readonly Pt[]> = {
  down: [
    [106, 104],
    [101, 119],
    [90, 128],
    [70, 131],
  ],
  left: [
    [93, 104],
    [91, 119],
    [84, 127],
    [70, 130],
  ],
  // The wearer's right: no strap on this side.
  right: [
    [70, 125],
    [86, 131],
    [106, 131.6],
    [132, 127],
  ],
  up: [
    [94, 104],
    [99, 119],
    [110, 128],
    [130, 131],
  ],
};
/** On which side of that edge the suit goes on up over the shoulder. */
const STRAPPED: Record<TailorView["facing"], string> = {
  down: "L60 190H150V96H106Z",
  left: "L60 190H150V96H93Z",
  right: "L150 190H50Z",
  up: "L140 190H50V96H94Z",
};
/** The other side of the strap, where the arm comes out. */
const ARMHOLE: Partial<Record<TailorView["facing"], readonly Pt[]>> = {
  down: [
    [117, 104],
    [119, 114],
    [127, 122],
  ],
  up: [
    [83, 104],
    [81, 114],
    [73, 122],
  ],
};
const suitOver = (k: Kit, on: Drape, { facing, dir }: TailorView) => {
  const edge = EDGE[facing],
    d = smooth(edge, false),
    hole = ARMHOLE[facing];
  const sleeveSide = hole
    ? `${smooth(hole, false)}V96H${facing === "down" ? 117 : 83}Z`
    : "";
  return (
    fading(
      k,
      "suitshade",
      edge,
      facing === "down" || facing === "left" ? 5 : -5,
      WHITE.deep,
      0.7,
      true,
    ) +
    flat(
      d + STRAPPED[facing],
      clothFill(k, "suit", SUIT, [70, 120, 130, 146]),
    ) +
    fold(k, "s0", on.down(0.5, 136, FOOT + 6), 6, SUIT, { depth: 0.6 }) +
    fold(k, "s1", on.down(-0.44, 138, FOOT + 6), -5, SUIT, { depth: 0.5 }) +
    line(d, INK, 1.8) +
    stitches(
      smooth(
        edge.map(([x, y]): Pt => [x + (facing === "up" ? -2.4 : 2.4), y + 2.6]),
        false,
      ),
      "#f3efe2",
      1.1,
      2.4,
    ) +
    (hole && dir !== "left"
      ? flat(sleeveSide, WHITE.base) + line(smooth(hole, false), INK, 1.6)
      : "")
  );
};
/** The knots of cloth down its open side, where that side is seen. */
const KNOTS: Partial<Record<TailorView["facing"], number>> = {
  down: -0.8,
  right: 0.1,
};
const knots = (on: Drape, facing: TailorView["facing"]) => {
  const u = KNOTS[facing];
  if (u === undefined) return "";
  return [136, 142.6, 149.2]
    .map((v) => {
      const { x, y } = on.spot(u, v);
      return (
        line(`M${x - 4} ${y}H${x + 4}`, "#f3efe2", 1.6) +
        dot(x, y, 2.3, 2.1, INK) +
        dot(x, y, 1.5, 1.3, "#ffffff")
      );
    })
    .join("");
};
const jacket = jeogori({
  cloth: WHITE,
  collar: WHITE,
  ink: INK,
  shade: SHADE,
  foot: FOOT,
  overOf: SUIT,
  over: (k, on, view) => suitOver(k, on, view) + knots(on, view.facing),
});
export const clothes = (view: TailorView) => (k: Kit) =>
  seatOf(k, view.dir, SUIT) + jacket(view)(k);
