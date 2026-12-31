import type { RedesignView } from "../../../../champion-redesign/registry";
import { line } from "../../../../champion-redesign/kit";
import { seatOf, trousersOf } from "../../trousers";
import type { TailoredCostume, TailoredLayers } from "../../types";
import { browBand } from "../brow-band";
import { arms } from "./arms";
import { GILT, INK, RED, WHITE } from "./cloth";
import { tunic } from "./tunic";

/** Red trousers, the shins wound in white cloth. */
const trousers = (dir: RedesignView): TailoredLayers => {
  const { legL, legR } = trousersOf(dir, RED),
    [left, right] = dir === "left" ? [88, 112] : [83, 117];
  const wound = (x: number) =>
    `<path d="M${x - 14.6} 164Q${x} 168 ${x + 14.6} 164V170.6Q${x} 174 ${x - 14.6} 170.6Z" fill="${WHITE.base}"/>` +
    line(`M${x - 14} 167.4Q${x} 171 ${x + 14} 166.6`, WHITE.deep, 1.1, 0.8);
  return {
    legL: { over: (k) => legL!.over!(k) + wound(left) },
    legR: { over: (k) => legR!.over!(k) + wound(right) },
  };
};
/**
 * Cindrake "Wu Long": a dragon dancer in gold scales and a red sash, a red band
 * round the brow under its fire, leading with the dragon's pearl on a pole.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: { hem: [157.8, 164.2], longer: 2, from: 153, rides: 3 },
  bareWrists: true,
  dress: (view) => ({
    ...arms(view),
    ...trousers(view.dir),
    body: { over: (k) => seatOf(k, view.dir, RED) + tunic(k, view.dir) },
    // On the hat's layer, which stays with the head: the flame's own sways.
    hat: {
      over: (k) => browBand(k, view.dir, { cloth: RED, ink: INK, woven: GILT }),
    },
  }),
};
