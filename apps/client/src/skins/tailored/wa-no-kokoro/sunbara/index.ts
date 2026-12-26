import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { bathPail } from "../../props/bath-pail";
import type {
  Piece,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { INK } from "./cloth";
import { sleeves } from "./sleeves";
import { towel } from "./towel";
import { bow, CUT, yukata } from "./yukata";

/**
 * Its pail, from the front in the paw that does not strike; in profile that
 * paw is behind the robe, and the pail rests against it.
 */
const pail = ({ dir, arms }: TailorView): TailoredLayers =>
  dir === "down" && arms === "rest"
    ? {
        armL: {
          under: (k) =>
            slungProp("pail", bathPail(k, { at: [100, 137], ink: INK })),
        },
      }
    : {};
const pailInProfile: Piece = (k) =>
  slungProp("pail", bathPail(k, { at: [70, 137], size: 0.94, ink: INK }));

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
      over: (k) =>
        yukata(view)(k) +
        (view.dir === "left"
          ? pailInProfile(k)
          : view.dir === "up"
            ? bow("up")(k)
            : ""),
    },
    head: { over: towel(view.dir) },
  }),
};
