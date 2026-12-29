import { mixHex } from "../../../../champion-markings";
import { ribbon } from "../../../../champion-redesign/kit";
import {
  CINDRAKE_TAIL,
  flamesIn,
} from "../../../../champion-redesign/plush/cindrake";
import { armoredRoot } from "../../../../champion-redesign/plush/cindrake-tail-behind";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { lames, type Lame } from "../../armor/limbs";
import type { TailoredLayer, TailorView } from "../../types";
import { INK, IRON, MOLTEN } from "./iron";

/** Stage I: three lames on its own tail, the flame left free. */
const GUARD: readonly Lame[] = [
  { from: 0.52, to: 0.68, ease: [1.6, 2.2], rivet: true },
  { from: 0.64, to: 0.8, ease: [1.6, 2] },
  { from: 0.76, to: 0.94, ease: [1.4, 1.8] },
];
/**
 * From Stage II the forge stands on its back, before its own tail's flame: so
 * the tail grows a coat of iron from end to end and runs along the floor, out
 * past the chimneys and the wheel, and its flame burns beside them.
 */
export const FORGE_TAIL: Spine = [
  [108, 156, 9],
  [134, 163, 11.5],
  [160, 165, 10],
  [181, 166.5, 7.4],
  [190, 161, 5],
];
const COAT: readonly Lame[] = [
  { from: 0, to: 0.15, ease: [0.6, 1.6] },
  { from: 0.1, to: 0.3, ease: [0.8, 1.6] },
  { from: 0.25, to: 0.46, ease: [0.8, 1.6], rivet: true },
  { from: 0.41, to: 0.6, ease: [0.8, 1.6] },
  { from: 0.55, to: 0.73, ease: [0.8, 1.6], rivet: true },
  { from: 0.68, to: 0.84, ease: [0.8, 1.6] },
  { from: 0.79, to: 0.96, ease: [0.8, 1.4] },
];
/** From behind, the first two make way for the root on the middle of its back. */
const COAT_BEHIND = COAT.slice(2);
const { wick } = flamesIn(MOLTEN, mixHex(IRON.rune, "#b3160f", 0.35));

/** The lamp of the costume: the flame on its tail is seen from every side. */
export const tail = ({ stage, dir }: TailorView): TailoredLayer =>
  stage < 2
    ? { over: (k) => lames(k, "tg", CINDRAKE_TAIL, GUARD, IRON) }
    : {
        keep: "",
        over: (k) =>
          k.form(ribbon(FORGE_TAIL), IRON.deep, "") +
          (dir === "up"
            ? armoredRoot(k, {
                fill: mixHex(IRON.deep, IRON.base, 0.6),
                dark: INK,
                ink: INK,
                trim: IRON.rune,
              }) + lames(k, "tg", FORGE_TAIL, COAT_BEHIND, IRON)
            : lames(k, "tg", FORGE_TAIL, COAT, IRON)) +
          wick(k, FORGE_TAIL),
      };
