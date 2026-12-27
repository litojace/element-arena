import { dot, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sideOf, type Side } from "../../alma-mexicana/garment";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { loafShoulders } from "../../bag-sleeves";
import { openShoulders } from "../../bodice";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade, seam } from "../../folds";
import { belt } from "../../stars-stripes/props/belt";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { stripe } from "../props/suit";
import { GOLD, INK, ORANGE, SHADE, TERRA } from "./cloth";

/** Round the loaf of its body, as CUT is. */
const ROUND: Record<Side, Drape> = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.4, 146.6, 5],
    [164, 47.6, 152.4, 6],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 150, 5],
    [164, 62, 155.8, 6],
  ]),
};
/** Both ends of the cape, shut at the neck by one round button. */
const COLLAR: Record<Side, string> = {
  front: "M66 112Q82 122 100 124Q118 122 134 112",
  side: "M74 114Q88 122.6 104 122.6Q120 120 128 113",
};
const CLASP: Record<Side, readonly [number, number]> = {
  front: [100, 124],
  side: [85, 121.4],
};
export const suit = (k: Kit, dir: RedesignView) => {
  const side = sideOf(dir),
    cut = CUT[side],
    on = ROUND[side],
    [x, y] = CLASP[side];
  const { outline, ends } =
    side === "front"
      ? openShoulders(cut, INK)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  return (
    k.form(
      cut,
      clothFill(k, "suit", TERRA, [48, 128, 152, 152]),
      (side === "front" ? [-0.7, 0.7] : [0.2, 0.7])
        .map((u, i) =>
          fold(k, `d${i}`, on.down(u, 140, 172), 8, TERRA, { depth: 0.6 }),
        )
        .join("") +
        (dir === "down" ? loafShoulders(k, TERRA) : "") +
        fading(k, "far", on.down(0.99, 120, 170), 14, TERRA.deep, 0.6, true) +
        (dir === "up"
          ? ""
          : seam(on.down(frontOf(dir), 128, 166), TERRA, 1.3)) +
        stripe(on.level(163), GOLD, 2.6) +
        belt(on, dir, { v: 154, wide: 6, leather: ORANGE, ink: INK }) +
        headShade(k, TERRA, SHADE),
      { outline },
    ) +
    ends +
    line(COLLAR[side], INK, 12.4) +
    line(COLLAR[side], ORANGE.base, 9) +
    line(COLLAR[side], ORANGE.light, 1.6, 0.8) +
    (dir === "up"
      ? ""
      : dot(x, y, 6.2, 6.2, INK) +
        dot(x, y, 4.7, 4.7, GOLD.base) +
        dot(x - 1.4, y - 1.5, 1.4, 1.4, "#ffffff"))
  );
};
