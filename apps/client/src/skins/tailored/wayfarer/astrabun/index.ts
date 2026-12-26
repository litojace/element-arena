import type { Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { MALLET, malletInPaw } from "../../own-mallet";
import type {
  TailoredLayer,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { jacket, turnedUpSleeves, type Jacket } from "../kit/jacket";
import { neckerchief } from "../kit/neckerchief";
import { satchel, strap } from "../kit/satchel";
import { clover } from "./clover";

const INK = "#64331c";
const { front, hold, holdSide } = ARM_POSES.astrabun;
const sleeves = turnedUpSleeves(
  INK,
  { front: hold!, left: front, near: holdSide! },
  0.46,
);
const JACKET: Jacket = {
  ink: INK,
  hem: 143,
  wide: [32, 31],
  buttons: [136, 143],
};

/** Its own mallet stands up past the sleeve, and stays whole. */
const WHOLE_MALLET: Record<RedesignView, string> = {
  down: MALLET,
  left: "M10 90V160H92V90Z",
  up: MALLET,
};
/** From the front its paw closes on the handle, at the end of its own bare arm. */
const PAW: TailoredLayer = {
  ...malletInPaw({
    fur: { lit: "#fffdff", mid: "#f6ded3", deep: "#f2d0c1", ink: INK },
    ink: INK,
    wood: { base: "#b37a45", ink: "#4f2a12" },
    at: [139, 147.8],
    lean: 22,
    wrist: [138.6, 143],
    handle: [
      [143, 142],
      [133.7, 164.6],
    ],
  }),
  keep: "M60 40H220V146H60Z",
};
/** Its own arms and mallet, whichever way it is seen. */
const arms = (view: TailorView): TailoredLayers => {
  const worn = sleeves(view),
    { armR } = worn;
  if (view.dir === "down" && view.arms !== "raised")
    return {
      ...worn,
      armR: {
        ...PAW,
        over: (k) => (armR?.over?.(k) ?? "") + (PAW.over?.(k) ?? ""),
      },
    };
  return {
    ...worn,
    armR: { ...armR, keep: `${armR?.keep ?? ""}${WHOLE_MALLET[view.dir]}` },
  };
};
/** Its satchel, on its right hip, and the strap from the same shoulder, clear of the pin. */
const SLUNG: Record<
  RedesignView,
  { at: Pt; lean: number; wide?: number; run: string }
> = {
  down: { at: [82, 146], lean: 4, run: "M75 118Q80 132 82 146" },
  left: { at: [114, 146], lean: -3, run: "M108 118Q113 132 114 146" },
  up: { at: [118, 146], lean: -4, wide: 0.86, run: "M125 118Q121 132 118 146" },
};

/**
 * Astrabun "Clover Courier": every letter arrives with a bit of luck, for there
 * is always a clover under the flap of its satchel.
 */
export const ASTRABUN: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...arms(view),
      body: {
        over: (k) =>
          jacket(k, dir, JACKET) +
          strap(SLUNG[dir].run, INK, 3.6) +
          satchel(k, {
            ...SLUNG[dir],
            size: 0.98,
            inside: clover(INK, dir === "left" ? 7.6 : -6),
          }) +
          neckerchief(k, dir, INK),
      },
    };
  },
};
