import { line } from "../../../../champion-redesign/kit";
import { hem } from "../../folds";
import { carpScales } from "../../wa-no-kokoro/patterns";
import { middleJacket } from "../middle-jacket";
import { sash } from "../sash";
import { GILT, GOLD, INK, RED, SCALE, WHITE } from "./cloth";

/** A dragon dancer's tunic: the dragon's scales in gold silk, bound and girt in red. */
export const tunic = middleJacket({
  cloth: GOLD,
  collar: RED,
  under: WHITE,
  ink: INK,
  cord: RED.base,
  buttonsAt: [126, 134.4],
  worn: (_, on) =>
    line(carpScales([62, 113, 140, 168], 9.4), SCALE, 1.3, 0.8) +
    hem(on.level(157.4), GOLD, RED.base, GILT, 2.6),
  over: (k, on, dir) =>
    sash(k, on, dir, { cloth: RED, from: 140.6, to: 149, tip: GILT }),
});
