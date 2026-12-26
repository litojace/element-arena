import { group, line } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { onOpenPalm, type OnPalm } from "../../open-palm";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { BOOT, INK, PAW, RAIN, SUN } from "./cloth";
import { jar } from "./cloud";
import { rainHat } from "./rain-hat";
import { cloudCollar, raincoat } from "./raincoat";

const { front, side } = ARM_POSES.mossloth;
const sleeves = sleevesPawOut(
  {
    fabric: RAIN,
    ink: INK,
    ease: [2.8, 4, 5.4],
    cuff: { fabric: RAIN, share: 0.16, line: SUN },
    crush: 0.6,
  },
  { front, side, long: 0.68 },
);
const PALM: Record<"down" | "left", OnPalm> = {
  down: { palm: [59.4, 145.6], wrist: [68.5, 132.9] },
  left: { palm: [59.5, 147.1], wrist: [70.8, 133] },
};
const kept = (view: TailorView) =>
  onOpenPalm(view, PALM, { fur: PAW.fur }, (k, [x, y]) =>
    slungProp("cloud-jar", group(jar(k), `translate(${x} ${y - 0.6})`)),
  );
/** Rubber boots, a light line round the top. */
const rainBoots = (dir: RedesignView): TailoredLayers => {
  const legs = trousersOf(dir, BOOT),
    [left, right] = dir === "left" ? [88, 112] : [83, 117];
  const boot = (name: "legL" | "legR", x: number) => ({
    over: (k: Kit) =>
      legs[name]!.over!(k) +
      line(`M${x - 9} 163Q${x - 8.6} 167 ${x - 6} 168`, BOOT.light, 2.2, 0.9),
  });
  return { legL: boot("legL", left), legR: boot("legR", right) };
};

/**
 * Mossloth "Cloud Keeper": it looks after the crew's weather, slowly, in a big
 * raincoat with a cloud for a collar and the smallest cloud of all in a jar.
 */
export const MOSSLOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...rainBoots(dir),
      ...holding(sleeves(view), kept(view)),
      body: { over: (k) => raincoat(k, dir) + cloudCollar(k, dir) },
      head: { over: (k) => rainHat(k, dir) },
      flame: { keep: "" },
    };
  },
};
