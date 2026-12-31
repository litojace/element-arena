import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { pyrandaSweat } from "../../../pyranda-sweat";
import { foldedSleeves } from "../../folded-sleeves";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { strawStand } from "../props/straw-stand";
import { tanghulu } from "../props/tanghulu";
import { tiedOn } from "../tied-on";
import { DARK, INK, PLUM, THREAD } from "./cloth";
import { feltHat } from "./felt-hat";
import { jacket } from "./jacket";

/** Padded sleeves down to the wrists, for paws folded round the skewer. */
const sleeves = foldedSleeves({
  cut: {
    fabric: PLUM,
    ink: INK,
    ease: [2.6, 3.6, 3.8],
    cuff: { fabric: PLUM, share: 0.16, line: THREAD },
  },
  wrist: 0.66,
  span: [70, 120, 131, 148],
  shade: [112, 134],
});
const SKEWER = {
  down: { foot: [111, 158], tip: [51, 116], berries: 4, r: 6.2 },
  left: { foot: [92, 160], tip: [50, 114], berries: 4, r: 6 },
} as const;
const skewer = (dir: "down" | "left") => (k: Kit) =>
  heldUp(
    slungProp("tanghulu", tanghulu(k, "hug", { ...SKEWER[dir], ink: INK })),
  );
/** On its back, the pole under the scarf: past the head, over it from behind. */
const STAND: Record<RedesignView, { foot: Pt; lean: number; pole: number }> = {
  down: { foot: [100, 150], lean: -42, pole: 74 },
  left: { foot: [112, 148], lean: 30, pole: 82 },
  up: { foot: [98, 152], lean: 42, pole: 68 },
};
const stand = (dir: RedesignView) => (k: Kit) =>
  slungProp("straw-stand", strawStand(k, { ...STAND[dir], ink: INK })) +
  (dir === "up" ? STRAP : "");
const STRAP = tiedOn(
  "straw-stand",
  [
    [101, 129],
    [111, 137],
    [120, 145],
  ],
  { cloth: DARK, ink: INK },
);
/** Its bead of worry (pyranda-sweat.ts) once more, over
 * the brim that would cut it. */
const WORRY_AT: Record<"down" | "left", Pt> = {
  down: [142, 82],
  left: [110, 84],
};
const worry = (dir: "down" | "left") =>
  pyrandaSweat(
    ...WORRY_AT[dir],
    // Its glow is left out: on the felt it would show as a disc.
    {
      light: "#e2c985",
      mid: "#dd2527",
      dark: INK,
      glow: "none",
      accent: "#ffffff",
    },
    "pyranda-hua-yun",
  );
/**
 * Pyranda "Tanghulu": the seller of sugared hawthorns on a winter street, in
 * a padded jacket, a scarf and a felt hat, the straw stand on its back.
 */
export const PYRANDA: TailoredCostume = {
  overTail: { hem: [158, 163], longer: 5 },
  heldOff: true,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...worn,
      ...(dir !== "up" && {
        armR: {
          ...worn.armR,
          under: (k: Kit) => skewer(dir)(k) + (worn.armR?.under?.(k) ?? ""),
        },
      }),
      ...trousersOf(dir, DARK),
      body: {
        ...(dir !== "up" && { under: stand(dir) }),
        over: (k) => jacket(dir)(k) + (dir === "up" ? stand(dir)(k) : ""),
      },
      head: {
        over: feltHat(dir),
        leftSide: () => (dir === "up" ? "" : worry(dir)),
      },
    };
  },
};
