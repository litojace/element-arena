import { flat, group, line } from "../../../../champion-redesign/kit";
import { livingLight } from "../../glow";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import {
  beads,
  gloss,
  goldLine,
  goldRod,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { wraithCrook } from "../../wraith";
import { INK, stars, WARE } from "./ware";

/**
 * The ferry's lantern, as hung from a boat at night: a glazed cap and foot, a
 * barrel of glass in a gold cage, and a small moon for a flame.
 */
const CAP = "M-5 7H5Q7 13 14.6 16.6V19.6H-14.6V16.6Q-7 13 -5 7Z",
  GLASS = "M-11.6 18.6Q-16 28 -11.6 37H11.6Q16 28 11.6 18.6Z",
  FOOT = "M-13 36.6H13L10.6 43H-10.6Z",
  MOON =
    "M3.6 21.6Q-7.4 21.4 -7.4 28.4Q-6.6 35.6 2 35Q6.4 34.4 8 31Q1.6 32.6 -0.4 28.4Q-0.8 24.4 3.6 21.6Z";
const lantern = (k: Kit) =>
  goldRod("M-3.6 6.4A3.8 3.8 0 1 1 3.6 6.4", INK, 3) +
  livingLight(
    line(GLASS, INK, 3) +
      flat(
        GLASS,
        k.radial(
          "glass",
          [0, 28, 15],
          [
            [0, "#ffffff"],
            [0.55, WARE.light],
            [1, WARE.glaze],
          ],
        ),
      ) +
      flat(MOON, "#ffd86f") +
      line(MOON, "#b0741c", 1.1),
    WARE.light,
  ) +
  goldLine("M-11.6 19Q-16 28 -11.6 37M11.6 19Q16 28 11.6 37", 1.6) +
  tile(k, "foot", FOOT, WARE, {
    span: [-10, 37, 10, 43],
    rim: 1.1,
    colored: true,
  }) +
  tile(k, "cap", CAP, WARE, {
    span: [-10, 8, 12, 19],
    rim: 1.1,
    colored: true,
    inner: stars([[0, 14, 3.4]]) + gloss("M-9.6 16Q-6 13.4 -4.4 10", 1.2),
  }) +
  goldwork(k, "drip", "M-3 42.6H3L0 47.6Z", [-3, 42, 3, 47]);
const SIZE = [0.9, 1, 1.1] as const;
export const crook = (k: Kit, { dir, stage }: TailorView) =>
  goldRod(wraithCrook(dir), INK, 4.6) +
  beads([[155.4, 131]], 3) +
  group(lantern(k), `translate(179 98) scale(${SIZE[stage - 1]})`);
/** Beside its robe; at Stage III in front of the great boat (boat.ts). */
export const lanternCrook = (view: TailorView): TailoredLayer => ({
  keep: "",
  ...((view.stage < 3 || view.dir === "up") && {
    over: (k) => crook(k, view),
  }),
});
