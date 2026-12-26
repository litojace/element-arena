import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { softBow } from "../../bow";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, hem } from "../../folds";
import type { Kit, TailorView } from "../../types";
import { middleJacket } from "../middle-jacket";
import { sideClosing } from "../side-closing";
import { AMBER, INK, SHADE, TEA, WHITE } from "./cloth";

/**
 * A picker's jacket that closes over to its right side, and a green apron over
 * it, tied in the small of the back.
 */
/** Two leaves and a bud, worked in white on the apron. */
const sprig =
  line("M0 7Q-0.6 0 0 -6", WHITE.base, 1.5) +
  flat(
    "M0 3Q-7 2 -8 -5Q-1 -4 0 3ZM0 1Q7 -1 7.4 -8Q0.6 -6 0 1ZM0 -5Q-2.4 -9 0.4 -13Q2.6 -8.6 0 -5Z",
    WHITE.base,
  );
const APRON: Record<RedesignView, readonly [from: number, to: number]> = {
  down: [-0.58, 0.58],
  left: [-1, 0.2],
  up: [0, 0],
};
const apron = (k: Kit, on: Drape, dir: RedesignView) => {
  const waist = k.form(
    on.band(139, 145),
    clothFill(k, "waistband", TEA, [68, 138, 132, 146]),
    line(on.level(140.4), TEA.light, 1, 0.7),
    { outline: on.level(139) + on.level(145) },
  );
  if (dir === "up")
    return (
      waist +
      softBow(k, {
        at: [100, 143],
        size: 0.8,
        cloth: TEA,
        edge: TEA.light,
      })
    );
  const [a, b] = APRON[dir];
  return (
    k.form(
      on.band(142, 165, a, b),
      clothFill(k, "apron", TEA, [76, 142, 124, 164]),
      fold(k, "ap0", on.down(b - 0.22, 144, 168), 5, TEA, { depth: 0.6 }) +
        fold(k, "ap1", on.down(a + 0.26, 144, 168), -5, TEA, { depth: 0.6 }) +
        line(on.level(161.6, a, b), WHITE.base, 1.6) +
        line(on.level(163.8, a, b), AMBER.base, 1.1) +
        fading(k, "apfar", on.down(b, 142, 168), 7, TEA.deep, 0.6, true),
    ) +
    sewn(sprig, on.spot((a + b) / 2, 154), 0.72) +
    waist
  );
};
export const jacket = (view: TailorView) => (k: Kit) =>
  middleJacket({
    cloth: AMBER,
    under: WHITE,
    ink: INK,
    shade: SHADE,
    cord: TEA.base,
    buttonsAt: [],
    closing: (on) =>
      sideClosing(on, view.facing, {
        cloth: AMBER,
        binding: TEA.base,
        cord: WHITE.base,
        foot: 164,
      }),
    worn: (_, on) => hem(on.level(156.6), AMBER, TEA.base, TEA.light, 2.4),
    over: apron,
  })(k, view.dir);
