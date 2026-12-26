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
 * Its lantern is a censer now: two bowls of ware shut on a small moon, light
 * for smoke, hanging from a gold crook on three chains.
 */
const LOWER = "M-12.6 24Q-12 37 0 38Q12 37 12.6 24Q0 28 -12.6 24Z",
  UPPER = "M-12 19Q-10 8 0 7Q10 8 12 19Q0 23 -12 19Z";
const censer = (k: Kit) =>
  line("M0 -2L-11 20M0 -2L11 20M0 -2V8", INK, 3.2) +
  goldLine("M0 -2L-11 20M0 -2L11 20", 1.1) +
  livingLight(
    flat("M-13 17H13V27Q0 31 -13 27Z", WARE.light) +
      flat("M-13 20H13V24H-13Z", "#ffffff"),
    WARE.light,
  ) +
  tile(k, "low", LOWER, WARE, {
    span: [-10, 24, 10, 37],
    rim: 1.1,
    colored: true,
    inner:
      stars([
        [-6, 30.6, 3],
        [6, 30.6, 3],
        [0, 33, 3.4],
      ]) + gloss("M-9.6 28Q-9 32 -6 34.4", 1.3),
  }) +
  tile(k, "top", UPPER, WARE, {
    span: [-10, 8, 10, 20],
    rim: 1.1,
    inner: stars(
      [
        [-5, 15.6, 2.8],
        [5, 15.6, 2.8],
        [0, 12, 2.8],
      ],
      WARE.glaze,
    ),
  }) +
  goldwork(k, "foot", "M-5 37.6H5L3 42H-3Z", [-5, 37, 5, 42]) +
  beads(
    [
      [0, 6],
      [0, 45],
    ],
    2,
  );
const SIZE = [0.9, 1, 1.1] as const;
export const crook = (k: Kit, { dir, stage }: TailorView) =>
  goldRod(wraithCrook(dir), INK, 4.6) +
  beads([[155.4, 131]], 3) +
  group(censer(k), `translate(179 100) scale(${SIZE[stage - 1]})`);
/** Beside its robe; at Stage III in front of the great boat (boat.ts). */
export const censerCrook = (view: TailorView): TailoredLayer => ({
  keep: "",
  ...((view.stage < 3 || view.dir === "up") && {
    over: (k) => crook(k, view),
  }),
});
