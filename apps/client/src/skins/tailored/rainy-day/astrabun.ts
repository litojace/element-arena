import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { holding } from "../holding";
import { MALLET, malletInPaw } from "../own-mallet";
import type { TailoredLayers, TailorView } from "../types";
import { button } from "./props/closures";
import { coatSleeve } from "./props/coat-sleeves";
import { armsOverhead } from "./props/overhead";
import { OWN_FURS } from "./props/own-furs";
import { coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { umbrella } from "./props/umbrella";

const INK = "#5a2450";
const PINK = rubber("#ff8fbe", "#b8447c"),
  WHITE = rubber("#ffffff", "#c79ab8");
const COAT = coatCut({ hem: 161, flare: 39 });
const { hold, holdSide } = ARM_POSES.astrabun;
const umbrellaArms = (long: number) =>
  armsOverhead(
    coatSleeve({ cloth: PINK, ink: INK, turned: WHITE }),
    { front: hold, side: holdSide, long },
    { name: "umbrella", fur: OWN_FURS.astrabun },
    (k, tall) =>
      umbrella(k, tall, {
        panels: [PINK, WHITE],
        handle: WHITE,
        ink: INK,
        radius: 34,
      }),
  );
/** In profile its near sleeve ends further down, at the paw on the mallet. */
const IN_FRONT = umbrellaArms(0.55),
  IN_PROFILE = umbrellaArms(0.66);
/** The other paw keeps the mallet, as it is without the coat. */
const arms = (view: TailorView): TailoredLayers => {
  const worn = (view.armsDir === "left" ? IN_PROFILE : IN_FRONT)(view);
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
 * Astrabun "Cloud Hopper": a pink coat that swings out at the hem, a pink and
 * white umbrella in one paw and its mallet in the other.
 */
export const ASTRABUN: TailoredCostume = {
  ownCrest: true,
  dress: (view) => ({
    ...arms(view),
    body: { over: (k) => coat(k, view.dir) },
  }),
};
