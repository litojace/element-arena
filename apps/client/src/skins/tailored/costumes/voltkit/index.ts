import { trousers } from "./trousers";
import { type TailoredCostume } from "../../types";
import { shirtFront, shirtBack } from "./shirt";
import { scarf, scarfEnds } from "./scarf";
import { sleeves } from "./sleeves";
import { mask } from "./headgear";
import { rodTie, slung, slungCandle, slungOn } from "./lantern";

/**
 * Voltkit "Đèn Ông Sao": a Mekong child on Mid-Autumn night, in an áo bà ba of
 * blue lãnh silk (round neck, no collar, five buttons, two low pockets, slit
 * at both hips), a checked khăn rằn round the neck, a star lantern on a
 * bamboo rod and ông Địa's laughing mask pushed up on its head.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: { hem: [163, 169] },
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
