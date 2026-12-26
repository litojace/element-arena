import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { holding } from "../holding";
import { MALLET, malletInPaw } from "../own-mallet";
import type { TailoredLayers, TailorView } from "../types";
import { endingAt, pairOfSleeves } from "../pair-of-sleeves";
import { button } from "./props/closures";
import { coatSleeve } from "./props/coat-sleeves";
import { OWN_FURS } from "./props/own-furs";
import { coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { rainHood } from "./props/rain-hood";

const INK = "#5a2450";
const PINK = rubber("#ff8fbe", "#b8447c"),
  WHITE = rubber("#ffffff", "#c79ab8");
const COAT = coatCut({ hem: 161, flare: 39 });
const { front, hold, holdSide } = ARM_POSES.astrabun;
const sleeves = pairOfSleeves(
  coatSleeve({ cloth: PINK, ink: INK, turned: WHITE }),
  {
    front: endingAt(hold!, 0.55),
    left: endingAt(front, 0.66),
    near: endingAt(holdSide!, 0.66),
  },
);
/** One paw keeps the mallet, as it is without the coat; the other is free. */
const arms = (view: TailorView): TailoredLayers => {
  const worn = sleeves(view);
  if (view.armsDir === "left" || view.arms === "raised") return worn;
  if (view.dir === "up")
    return {
      ...worn,
      armR: { ...worn.armR, keep: `${worn.armR?.keep ?? ""}${MALLET}` },
    };
  return holding(worn, {
    armR: malletInPaw({
      fur: OWN_FURS.astrabun,
      ink: "#472868",
      wood: { base: "#b2763f", ink: "#5e3418" },
      at: [139, 147.8],
      lean: 22.3,
      wrist: [137, 137.4],
      handle: [
        [147, 132],
        [133.7, 164.6],
      ],
    }),
  });
};
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: PINK,
    ink: INK,
    edge: WHITE,
    closed: { drawn: button(WHITE), at: [134, 146] },
  }) + roundCollar(k, dir, WHITE);

/**
 * Astrabun "Cloud Hopper": a pink coat that swings out at the hem and its
 * hood, up, between the ears; the mallet is in its paw as ever.
 */
export const ASTRABUN: TailoredCostume = {
  dress: (view) => ({
    ...arms(view),
    body: { over: (k) => coat(k, view.dir) },
    flame: {
      keep: "",
      over: (k) =>
        rainHood(k, view.dir, {
          head: "astrabun",
          cloth: PINK,
          hem: WHITE,
          brow: 66,
          nape: 98,
          top: 38,
        }),
    },
  }),
};
