import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { hugged } from "../../hugged";
import { bathPail } from "../../props/bath-pail";
import type { TailoredCostume, TailorView } from "../../types";
import { INK } from "./cloth";
import { sleeves } from "./sleeves";
import { towel } from "./towel";
import { bow, CUT, yukata } from "./yukata";

/** Its pail, between its paws. */
const pail = (view: TailorView) =>
  hugged(
    view,
    {
      down: (k) => slungProp("pail", bathPail(k, { at: [100, 137], ink: INK })),
      left: (k) =>
        slungProp("pail", bathPail(k, { at: [70, 137], size: 0.94, ink: INK })),
    },
    17,
  );

/**
 * Sunbara "Yuzu Onsen": a guest of a hot-spring inn on the shortest day of the
 * year, in a striped bathing robe, a folded towel and a yuzu on its head.
 */
export const SUNBARA: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...holding(sleeves(view), pail(view)),
    body: {
      // The tufts of fur at its hips stay under the robe.
      keep: CUT[view.dir === "left" ? "side" : "front"],
      ...(view.dir === "left" && { under: bow("left") }),
      over: (k) => yukata(view)(k) + (view.dir === "up" ? bow("up")(k) : ""),
    },
    head: { over: towel(view.dir) },
  }),
};
