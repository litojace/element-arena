import { hem } from "../../folds";
import { middleJacket } from "../middle-jacket";
import { BLACK, INK, SILK } from "./cloth";

/** The practice jacket: white silk, black knotted buttons down the middle. */
export const jacket = middleJacket({
  cloth: SILK,
  collar: BLACK,
  under: SILK,
  ink: INK,
  cord: BLACK.base,
  buttonsAt: [125, 133, 141, 149],
  worn: (_, on) => hem(on.level(158.4), SILK, BLACK.base, BLACK.light, 1.5),
});
