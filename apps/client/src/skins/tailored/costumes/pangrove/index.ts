import { holding } from "../../holding";
import { checkedScarf } from "../../props/checked-scarf";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { CHECK, TROUSER, WHITE } from "./cloth";
import { flower, leaf } from "./lotus";
import { shirt } from "./shirt";
import { sleeves } from "./sleeves";

const { scarf, scarfEnds } = checkedScarf({ cloth: WHITE, check: CHECK });
/**
 * Pangrove "Bé Sen Đồng Tháp": a child of the lotus fields in a pink áo bà ba
 * and black trousers, a checked scarf round the neck, a lotus leaf for the sun
 * and a flower to take home.
 */
export const PANGROVE: TailoredCostume = {
  dress(view) {
    const { dir } = view;
    return {
      ...leaf(view),
      ...holding(sleeves(view), flower(view)),
      ...trousersOf(dir, TROUSER),
      body: {
        over: (k) => shirt(k, dir) + (dir === "left" ? scarfEnds(k, dir) : ""),
      },
      scarf: {
        over: (k) => (dir === "down" ? scarfEnds(k, dir) : "") + scarf(k, dir),
      },
    };
  },
};
