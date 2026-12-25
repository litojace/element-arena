import { trousers } from "./trousers";
import { type TailoredCostume, type TailoredLayers } from "../../types";
import { behindFlap, shirtFront, shirtBack } from "./shirt";
import { scarf, scarfEnds } from "./scarf";
import { sleeves } from "./sleeves";
import { mask } from "./headgear";
import { OPEN, openPanel } from "./open-shirt";
import { sash } from "./sash";
import {
  heldCandle,
  lanternArm,
  rodTie,
  slung,
  slungCandle,
  slungOn,
  tuckedLantern,
} from "./lantern";
import { fanAt } from "./palm-fan";

/**
 * Voltkit "Đèn Ông Sao": a Mekong child on Mid-Autumn night, in an áo bà ba of
 * blue lãnh silk (round neck, no collar, five buttons, two low pockets, slit
 * at both hips), a checked khăn rằn round the neck, a star lantern on a
 * bamboo rod and ông Địa's laughing mask pushed up on its head.
 */

/** Closer to today's: buttoned shirt, checked scarf, the lantern slung behind. */
export const VOLTKIT_A: TailoredCostume = {
  candle: slungCandle,
  dress(view) {
    const { dir } = view;
    return {
      ...sleeves(view),
      ...trousers(dir === "left"),
      ...(dir === "down" && { [slungOn(dir)]: { under: slung(view) } }),
      body:
        dir === "up"
          ? { over: (k) => shirtBack(k) + slung(view)(k) + rodTie(dir) }
          : {
              ...(dir === "left" && { under: slung(view) }),
              over: (k) =>
                shirtFront(k, dir === "left") +
                (dir === "left" ? scarfEnds(k, dir) : ""),
            },
      scarf: {
        under: () => (dir === "up" ? "" : rodTie(dir)),
        over: (k) => (dir === "down" ? scarfEnds(k, dir) : "") + scarf(k, dir),
      },
      head: { over: mask(view) },
    };
  },
};

/** Two sets of pieces on the same parts, the first behind. */
const together = (a: TailoredLayers, b: TailoredLayers): TailoredLayers => {
  const both = { ...a };
  for (const [name, layer] of Object.entries(b)) {
    const part = name as keyof TailoredLayers;
    both[part] = { ...a[part], ...layer };
  }
  return both;
};
/** Bolder: ông Địa himself, shirt open, sash flying, the lantern held high. */
export const VOLTKIT_B: TailoredCostume = {
  candle: heldCandle,
  dress(view) {
    const { dir } = view,
      side = dir === "left";
    return {
      ...together(sleeves(view), lanternArm(view)),
      ...trousers(side),
      body:
        dir === "up"
          ? {
              under: tuckedLantern(view),
              over: (k) =>
                shirtBack(k, false) + fanAt(107, 146, 14)(k) + sash(k, dir),
            }
          : {
              under: (k) =>
                (side ? fanAt(128, 140, 46)(k) + tuckedLantern(view)(k) : "") +
                behindFlap(k, side),
              over: (k) =>
                sash(k, dir) +
                (side ? OPEN.side : OPEN.front)
                  .map(openPanel(k, side))
                  .join(""),
            },
      head: { over: mask(view) },
    };
  },
};
